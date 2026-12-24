import type { FetchPostsQuery } from '@/apollo/__generated__/content/graphql'
import { toImageSet } from '@/utils/image'

import type { ArticleListItemData } from './list-article-types'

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
  return {
    /*
      Codegen types a JSON scalar as `unknown`,
      so this one field still needs an assertion.
    */
    brief: post.brief as ArticleListItemData['brief'],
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
