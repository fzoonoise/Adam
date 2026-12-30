import { z } from 'zod'

import {
  URL_STATIC_LATEST_NEWS_IN_CERTAIN_SECTION,
  URL_STATIC_POPULAR_NEWS,
} from '@/config/index.mjs'
import { fetchStaticJsonByUrl } from '@/utils/api'
import { logZodMonitorFailure, monitorZodSafeParse } from '@/utils/zod-monitor'

import type { AsideArticle } from './aside-types'

const asideArticleSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().refine((value) => value.trim().length > 0),
  publishedDate: z
    .string()
    .nullish()
    .transform((value) => value ?? ''),
  style: z.string().nullish(),
  heroImage: z
    .object({
      resized: z.record(z.string(), z.string()).nullish(),
      resizedWebp: z.record(z.string(), z.string()).nullish(),
    })
    .nullish(),
})

const asideArticleListInputSchema = z.array(z.unknown())
const latestNewsSchema = z.object({ posts: asideArticleListInputSchema })

/**
 * A broken post drops that post rather than the whole block, since the two
 * files are the only source the aside has.
 */
function toAsideArticles(items: unknown[], boundary: string): AsideArticle[] {
  const articles: AsideArticle[] = []
  const invalidIssues: z.ZodIssue[] = []
  let invalidItemCount = 0

  items.forEach((item, index) => {
    const itemResult = asideArticleSchema.safeParse(item)

    if (itemResult.success) {
      articles.push(itemResult.data)
      return
    }

    invalidItemCount += 1
    invalidIssues.push(
      ...itemResult.error.issues.map((issue) => ({
        ...issue,
        path: [index, ...issue.path],
      }))
    )
  })

  if (invalidIssues.length > 0) {
    logZodMonitorFailure({
      boundary,
      schemaName: 'asideArticleSchema',
      error: new z.ZodError(invalidIssues),
      debugPayload: {
        invalidItemCount,
        totalItemCount: items.length,
      },
    })
  }

  return articles
}

async function fetchLatestArticlesInSection(
  sectionSlug: string
): Promise<AsideArticle[]> {
  try {
    const response = await fetchStaticJsonByUrl<unknown>(
      // A category with no section falls back to the news file, as the story page does.
      `${URL_STATIC_LATEST_NEWS_IN_CERTAIN_SECTION}/section_${sectionSlug || 'news'}.json`
    )

    // This file wraps its posts, the popular one does not.
    const boundary = 'gcs-static-json:latest_news_in_certain_section'
    const result = monitorZodSafeParse(latestNewsSchema, response.data, {
      boundary,
      schemaName: 'latestNewsSchema',
    })
    return result.success ? toAsideArticles(result.data.posts, boundary) : []
  } catch (error) {
    console.error(error)
    return []
  }
}

async function fetchPopularArticles(): Promise<AsideArticle[]> {
  try {
    const response = await fetchStaticJsonByUrl<unknown>(
      URL_STATIC_POPULAR_NEWS
    )

    const boundary = 'gcs-static-json:popular'
    const result = monitorZodSafeParse(
      asideArticleListInputSchema,
      response.data,
      {
        boundary,
        schemaName: 'asideArticleListInputSchema',
      }
    )
    return result.success ? toAsideArticles(result.data, boundary) : []
  } catch (error) {
    console.error(error)
    return []
  }
}

export { fetchLatestArticlesInSection, fetchPopularArticles }
