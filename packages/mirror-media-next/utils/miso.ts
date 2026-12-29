import { z } from 'zod'

import { MISO_API_KEY } from '../config/index.mjs'

// Both recommendation cards and search results use these URLs directly.
export const misoUrlSchema = z
  .string()
  .trim()
  .refine((value) => {
    if (!/^(https?:\/\/|\/(?![/\\]))/i.test(value)) return false
    try {
      const url = new URL(value, 'https://www.mirrormedia.mg')
      return url.protocol === 'https:' || url.protocol === 'http:'
    } catch {
      return false
    }
  })

const buildMisoUrl = (endpoint: string): URL => {
  const url = new URL(endpoint)
  url.searchParams.set('api_key', MISO_API_KEY)
  return url
}

const formatStoryId = (storySlug: string, storyType: string): string => {
  return storySlug.startsWith('mirrormedia')
    ? storySlug.replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, '\\$&')
    : `mirrormedia_${storyType}_${storySlug}`.replace(
        /[+\-&|!(){}[\]^"~*?:\\/]/g,
        '\\$&'
      )
}

const misoFetch = async (
  url: URL,
  body: Record<string, unknown>,
  signal?: AbortSignal
): Promise<Response> => {
  return fetch(url.toString(), {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    ...(body && { body: JSON.stringify(body) }),
    cache: 'no-cache',
    signal,
  })
}

export { buildMisoUrl, formatStoryId, misoFetch }
