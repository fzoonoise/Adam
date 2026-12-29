import { z } from 'zod'

import type { FetchPostsQuery } from '@/apollo/__generated__/content/graphql'
import { toImageSet } from '@/utils/image'
import { monitorZodSafeParse } from '@/utils/zod-monitor'

import type { ArticleListItemData } from './list-article-types'

// Codegen types this JSON scalar as unknown. Older records use the DbNull sentinel.
const listBriefSchema = z
  .union([
    z.literal('DbNull'),
    z.object({
      blocks: z.array(z.object({ text: z.string().optional() })).optional(),
    }),
  ])
  .nullish()

type ArticleListItemSource = NonNullable<FetchPostsQuery['posts']>[number]

/**
 * 只有一筆就用那筆。多筆時用第一個 slug 不是 `marketing` 的；
 * 若每一筆都是 marketing，仍顯示第一筆。
 */
function pickDisplaySection(sections: ArticleListItemData['sections']) {
  if (sections.length <= 1) {
    return sections[0]
  }
  return sections.find((section) => section.slug !== 'marketing') ?? sections[0]
}

/**
 * `fetchPosts` returns every field as nullable, so the shape the rows render is
 * built here rather than asserted at the call site.
 */
function toArticleListItemData(
  post: ArticleListItemSource
): ArticleListItemData {
  const brief = monitorZodSafeParse(listBriefSchema, post.brief, {
    boundary: 'graphql:posts:brief',
    schemaName: 'listBriefSchema',
  })
  return {
    brief: brief.data ?? null,
    heroImage: post.heroImage
      ? {
          resized: toImageSet(post.heroImage.resized),
          resizedWebp: toImageSet(post.heroImage.resizedWebp),
        }
      : null,
    id: post.id,
    publishedDate: post.publishedDate ?? '',
    sections: (post.sections ?? []).map((section) => ({
      name: section.name ?? '',
      slug: section.slug ?? null,
    })),
    slug: post.slug ?? '',
    title: post.title ?? '',
  }
}

export { pickDisplaySection, toArticleListItemData }
export type { ArticleListItemSource }
