/**
 * These functions should be used on server-side only
 */

import axios from 'axios'
import Redis from 'ioredis'
import { z } from 'zod'

import { API_TIMEOUT } from '../../config/index.mjs'
import { SEARCH_NUM } from '../../constants/search'
import { getUpstreamErrorMetadata } from '../log/upstream-error'
import { monitorZodSafeParse } from '../zod-monitor'

const {
  URL_SEARCH = '',
  REDIS_EX,
  REDIS_AUTH,
  REDIS_HOST = '',
  REDIS_DB = '0',
  REDIS_CONNECTION_TIMEOUT,
} = process.env

const MAX_SEARCH_AMOUNT = 100
// Bound work even if every page is empty and every token is distinct.
const MAX_SEARCH_PAGES = 100

const redisInstance = new Redis({
  host: REDIS_HOST,
  password: REDIS_AUTH,
  db: Number(REDIS_DB),
  lazyConnect: true,
  connectTimeout: Number(REDIS_CONNECTION_TIMEOUT) || 10000,
})

const searchQuerySchema = z.object({
  query: z.string().min(1),
  skip: z.number().int().min(1).max(MAX_SEARCH_AMOUNT).optional().default(1),
  take: z.number().int().min(1).optional().default(SEARCH_NUM),
})

// Preserve additional provider fields returned by the public search endpoint.
const stringList = z.array(z.string()).optional()
const structDataSchema = z
  .object({
    author: stringList,
    datePublished: stringList,
    dateModified: stringList,
    'page-type': stringList,
    'page-slug': stringList,
    'page-image': stringList,
    'section-slug': stringList,
    'section-name': stringList,
    'article-description': stringList,
  })
  .passthrough()

const derivedStructDataSchema = z
  .object({
    title: z.string().optional(),
    link: z.string().optional(),
    displayLink: z.string().optional(),
    htmlTitle: z.string().optional(),
  })
  .passthrough()

const documentSchema = z
  .object({
    id: z.string().min(1),
    structData: structDataSchema.optional(),
    derivedStructData: derivedStructDataSchema.optional(),
  })
  .passthrough()

const searchItemSchema = z.object({ document: documentSchema })
const searchPageSchema = z
  .object({
    // An empty repeated field can be omitted from the JSON response.
    results: z.array(z.unknown()).default([]),
    nextPageToken: z.string().optional(),
  })
  .passthrough()
  .refine((page) => !('error' in page))
const cachedDocumentsSchema = z.array(documentSchema)
type Document = z.infer<typeof documentSchema>

type Result = {
  success: boolean
  code: number
  data: Document[] | string
}

type SearchQuery = z.input<typeof searchQuerySchema>

async function readCachedDocuments(key: string): Promise<Document[] | null> {
  try {
    const cached = await redisInstance.get(key)
    if (cached === null) return null

    const result = monitorZodSafeParse(
      cachedDocumentsSchema,
      JSON.parse(cached),
      {
        boundary: 'redis:search',
        schemaName: 'cachedDocumentsSchema',
      }
    )
    return result.data ?? null
  } catch (error) {
    console.warn(
      JSON.stringify({
        severity: 'WARNING',
        message: 'Unable to read search cache',
        ...getUpstreamErrorMetadata(error),
      })
    )
    return null
  }
}

async function fetchSearchDocuments(query: string) {
  let hasInvalidItems = false
  const documents: Document[] = []
  const seenTokens = new Set<string>()
  let pageToken: string | undefined
  do {
    /** @see https://cloud.google.com/generative-ai-app-builder/docs/reference/rest/v1/projects.locations.collections.engines.servingConfigs/searchLite */
    const response = await axios.post<unknown>(
      URL_SEARCH,
      {
        query,
        pageSize: 50,
        pageToken,
      },
      { timeout: API_TIMEOUT }
    )
    const page = monitorZodSafeParse(searchPageSchema, response.data, {
      boundary: 'search:searchLite',
      schemaName: 'searchPageSchema',
    })
    if (!page.success) return { failure: 'Invalid search response' } as const

    const { results, nextPageToken } = page.data
    for (const item of results) {
      const result = monitorZodSafeParse(searchItemSchema, item, {
        boundary: 'search:searchLite',
        schemaName: 'searchItemSchema',
      })
      if (result.success) documents.push(result.data.document)
      else hasInvalidItems = true
    }

    // AIP-158 allows empty intermediate pages. Only the token signals more data.
    if (!nextPageToken || documents.length > MAX_SEARCH_AMOUNT) break
    if (
      seenTokens.has(nextPageToken) ||
      seenTokens.size + 1 >= MAX_SEARCH_PAGES
    ) {
      return { failure: 'Invalid search pagination' } as const
    }
    seenTokens.add(nextPageToken)
    pageToken = nextPageToken
  } while (pageToken)

  // A later page may still contain valid rows. Only a genuinely empty
  // response should be reported as a successful search with no matches.
  if (hasInvalidItems && documents.length === 0) {
    return { failure: 'All search results failed validation' } as const
  }

  documents.sort((a, b) => {
    const dateA = new Date(a.structData?.datePublished?.[0] ?? 0)
    const dateB = new Date(b.structData?.datePublished?.[0] ?? 0)
    return dateB.valueOf() - dateA.valueOf()
  })
  return { documents, cacheable: !hasInvalidItems }
}

export async function getSearchResult(opts: SearchQuery): Promise<Result> {
  const { success, data, error } = searchQuerySchema.safeParse(opts)

  if (!success) {
    console.log(
      JSON.stringify({
        severity: 'NOTICE',
        message: 'Call `getSearchResult` with invalid arguments',
        debugPayload: {
          error: error.issues,
        },
      })
    )

    return {
      success: false,
      code: 400,
      data: 'call with invalid arguments',
    }
  }

  const { query, skip, take } = data
  const redisKey = `VERTEX_AI_SEARCH_${query}`
  let documents = await readCachedDocuments(redisKey)
  if (!documents) {
    let result
    try {
      result = await fetchSearchDocuments(query)
    } catch (error) {
      console.error(
        JSON.stringify({
          severity: 'ERROR',
          message: 'Unable to load search results',
          ...getUpstreamErrorMetadata(error),
        })
      )
      return { success: false, code: 500, data: 'encountered API error' }
    }

    if (result.failure) {
      console.error(
        JSON.stringify({ severity: 'ERROR', message: result.failure })
      )
      return { success: false, code: 500, data: 'encountered API error' }
    }
    documents = result.documents

    // Return valid rows immediately, but never replace the cache with partial data.
    if (result.cacheable) {
      void redisInstance
        .set(
          redisKey,
          JSON.stringify(documents),
          'EX',
          Number(REDIS_EX) || 3600
        )
        .catch((error: unknown) => {
          console.warn(
            JSON.stringify({
              severity: 'WARNING',
              message: 'Unable to update search cache',
              ...getUpstreamErrorMetadata(error),
            })
          )
        })
    }
  }

  const start = skip - 1
  return {
    success: true,
    code: 200,
    data: documents.slice(start, start + take),
  }
}
