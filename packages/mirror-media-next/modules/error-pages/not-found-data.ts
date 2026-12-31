import axios from 'axios'
import { z } from 'zod'

import { API_TIMEOUT, URL_STATIC_404_POPULAR_NEWS } from '@/config/index.mjs'
import {
  articleImageSchema,
  articleLinkSchema,
} from '@/utils/api/static-article.schema'
import { monitorZodSafeParse } from '@/utils/zod-monitor'

const popularNewsPostSchema = articleLinkSchema.extend({
  id: z.string().trim().min(1),
  heroImage: articleImageSchema,
  brief: z
    .object({ blocks: z.array(z.object({ text: z.string().optional() })) })
    .nullish()
    .catch(undefined),
})

export type NotFoundPopularPost = z.infer<typeof popularNewsPostSchema>

export function normalizeNotFoundRecommendations(
  input: unknown
): NotFoundPopularPost[] {
  const list = monitorZodSafeParse(z.array(z.unknown()), input, {
    boundary: 'gcs-static-json:404_popular_news',
    schemaName: 'notFoundPopularNewsList',
  })
  if (!list.success) return []

  const posts: NotFoundPopularPost[] = []
  for (const item of list.data) {
    const post = monitorZodSafeParse(popularNewsPostSchema, item, {
      boundary: 'gcs-static-json:404_popular_news',
      schemaName: 'notFoundPopularPost',
    })
    if (post.success) posts.push(post.data)
    if (posts.length === 6) break
  }
  return posts
}

export async function fetchNotFoundRecommendations(): Promise<
  NotFoundPopularPost[]
> {
  const response = await axios.get<unknown>(URL_STATIC_404_POPULAR_NEWS, {
    timeout: API_TIMEOUT,
  })
  return normalizeNotFoundRecommendations(response.data)
}
