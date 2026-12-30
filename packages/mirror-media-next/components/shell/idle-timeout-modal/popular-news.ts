import { z } from 'zod'

import { toImageSet } from '@/utils/image'
import { monitorZodSafeParse } from '@/utils/zod-monitor'

const sections = z
  .array(z.object({ name: z.string().nullish() }).nullable())
  .nullish()

/**
 * Raw shape returned by the popular-news static JSON feed
 * (config's `URL_STATIC_POPULAR_NEWS`), read by the idle-timeout modal.
 * This is a GCS static JSON endpoint with no server-enforced contract, so
 * validate only the fields used by the modal. Verified against
 * https://v3-statics-dev.mirrormedia.mg/files/json/popular.json: when
 * present, `heroImage` only carries `id`/`resized`/`resizedWebp` — unlike
 * the GraphQL `Photo` type, it has no `name` or `imageFile`.
 */
const popularNewsPostSchema = z.object({
  slug: z.string().trim().nullable(),
  title: z.string().nullable(),
  publishedDate: z.string().nullish(),
  sections,
  sectionsInInputOrder: sections,
  heroImage: z
    .object({
      resized: z.record(z.string(), z.string().nullable()).nullish(),
    })
    .nullish(),
})

const boundary = 'gcs-static-json:popular:idle-timeout'

export function parsePopularNews(input: unknown) {
  const list = monitorZodSafeParse(z.array(z.unknown()), input, {
    boundary,
    schemaName: 'popularNewsList',
  })
  if (!list.success) return []

  const items = []
  for (const entry of list.data) {
    const { data } = monitorZodSafeParse(popularNewsPostSchema, entry, {
      boundary,
      schemaName: 'popularNewsPostSchema',
    })
    if (!data?.slug || !data.title?.trim()) continue

    items.push({
      slug: data.slug,
      title: data.title,
      publishedDate:
        data.publishedDate && Number.isFinite(Date.parse(data.publishedDate))
          ? data.publishedDate
          : null,
      sectionName:
        data.sectionsInInputOrder?.[0]?.name || data.sections?.[0]?.name,
      images: toImageSet(data.heroImage?.resized),
    })
    if (items.length === 6) break
  }
  return items
}

export type PopularNewsItemData = ReturnType<typeof parsePopularNews>[number]
