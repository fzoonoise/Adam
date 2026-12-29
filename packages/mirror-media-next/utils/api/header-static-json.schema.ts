import { z } from 'zod'

import { monitorZodSafeParse } from '../zod-monitor'

const navigationLinkSchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
})
const sectionSchema = navigationLinkSchema.extend({
  order: z.number(),
  type: z.literal('section'),
  categories: z.array(z.unknown()),
})
const topicSchema = navigationLinkSchema.extend({ id: z.string().min(1) })
const headersStaticJsonSchema = z.object({ headers: z.array(z.unknown()) })
const topicsStaticJsonSchema = z.object({ topics: z.array(z.unknown()) })

export function parseHeaderNavigation(input: unknown) {
  const boundary = 'gcs-static-json:header_headers'
  const { data } = monitorZodSafeParse(headersStaticJsonSchema, input, {
    boundary,
    schemaName: 'headersStaticJsonSchema',
  })

  return (data?.headers ?? []).flatMap((entry) => {
    // Top-level categories are valid feed entries but are not navigation sections.
    if (
      entry &&
      typeof entry === 'object' &&
      'type' in entry &&
      entry.type === 'category'
    ) {
      return []
    }

    const { data: section } = monitorZodSafeParse(sectionSchema, entry, {
      boundary,
      schemaName: 'sectionSchema',
    })
    if (!section) return []

    const categories = section.categories.flatMap((category) => {
      const result = monitorZodSafeParse(navigationLinkSchema, category, {
        boundary,
        schemaName: 'navigationLinkSchema',
      })
      return result.success ? [result.data] : []
    })
    return [{ ...section, categories }]
  })
}

export function parseHeaderTopics(input: unknown) {
  const boundary = 'gcs-static-json:header_topics'
  const { data } = monitorZodSafeParse(topicsStaticJsonSchema, input, {
    boundary,
    schemaName: 'topicsStaticJsonSchema',
  })
  return (data?.topics ?? []).flatMap((topic) => {
    const result = monitorZodSafeParse(topicSchema, topic, {
      boundary,
      schemaName: 'topicSchema',
    })
    return result.success ? [result.data] : []
  })
}

const postLinkSchema = z.object({
  id: z.string().min(1),
  slug: z.string().trim().nullable(),
  title: z.string().nullable(),
})

const flashNewsSchema = z.object({ posts: z.array(z.unknown()) })

export function parseFlashNews(input: unknown) {
  const boundary = 'gcs-static-json:header_posts'
  const result = monitorZodSafeParse(flashNewsSchema, input, {
    boundary,
    schemaName: 'flashNewsSchema',
  })
  if (!result.success) return []

  return result.data.posts.flatMap((post) => {
    const { data } = monitorZodSafeParse(postLinkSchema, post, {
      boundary,
      schemaName: 'postLinkSchema',
    })
    if (!data?.slug || !data.title?.trim()) return []
    return [{ id: data.id, slug: data.slug, title: data.title }]
  })
}

/**
 * A section's latest posts from the menu feed. The navigation flyout selects
 * two, while homepage categories use three.
 *
 * `heroImage` is null for posts that have no artwork, and `post_url` is an
 * absolute link into the environment that produced the file, so the shell
 * builds its own href from `slug` rather than following it across
 * environments.
 */
const menuPostSchema = postLinkSchema.extend({
  heroImage: z.string().nullish(),
  publishedDate: z.string().nullish(),
})
const menuSectionSchema = z.object({
  slug: z.string().min(1),
  posts: z.array(z.unknown()),
})
const menuSectionsSchema = z.object({ sections: z.array(z.unknown()) })

export function parseMenuSections(input: unknown) {
  const boundary = 'gcs-static-json:menu_sections_latest'
  const result = monitorZodSafeParse(menuSectionsSchema, input, {
    boundary,
    schemaName: 'menuSectionsSchema',
  })

  const entries = []
  for (const item of result.data?.sections ?? []) {
    const { data: section } = monitorZodSafeParse(menuSectionSchema, item, {
      boundary,
      schemaName: 'menuSectionSchema',
    })
    if (!section) continue

    const posts = section.posts.flatMap((post) => {
      const { data } = monitorZodSafeParse(menuPostSchema, post, {
        boundary,
        schemaName: 'menuPostSchema',
      })
      if (!data?.slug || !data.title?.trim()) return []
      return [
        {
          id: data.id,
          slug: data.slug,
          title: data.title,
          heroImage: data.heroImage || null,
          publishedDate: data.publishedDate ?? '',
        },
      ]
    })
    entries.push([section.slug, posts] as const)
  }

  return Object.fromEntries(entries)
}
