import type { RelatedStory, StoryPost } from '../story-types'

const IMAGE_SIZE_KEYS = new Set([
  'original',
  'w480',
  'w800',
  'w1200',
  'w1600',
  'w2400',
])

function compactImageUrls(
  imageUrls: unknown
): Record<string, unknown> | undefined {
  if (!imageUrls || typeof imageUrls !== 'object') {
    return undefined
  }

  const compacted = Object.entries(imageUrls).reduce<Record<string, unknown>>(
    (acc, [key, value]) => {
      if (!IMAGE_SIZE_KEYS.has(key)) {
        acc[key] = compactClientPayload(value)
        return acc
      }
      if (value) {
        acc[key] = value
      }
      return acc
    },
    {}
  )

  return Object.keys(compacted).length ? compacted : undefined
}

/** Remove GraphQL metadata and empty generated image URLs from page data. */
function compactClientPayload(payload: unknown): unknown {
  if (Array.isArray(payload)) {
    return payload.map(compactClientPayload)
  }

  if (!payload || typeof payload !== 'object') {
    return payload
  }

  return Object.entries(payload).reduce<Record<string, unknown>>(
    (acc, [key, value]) => {
      if (key === '__typename') {
        return acc
      }

      if (value === undefined) {
        return acc
      }

      if (key === 'resized' || key === 'resizedWebp') {
        const compactedImageUrls = compactImageUrls(value)
        if (compactedImageUrls) {
          acc[key] = compactedImageUrls
        }
        return acc
      }

      acc[key] = compactClientPayload(value)
      return acc
    },
    {}
  )
}

type RelatedInput = {
  id: string | null
  slug: string | null
  title: string | null
  heroImage: RelatedStory['heroImage']
  __typename?: string
  url?: string
  isMesoRecommend?: boolean
}

function normalizeRelatedStory(
  related: RelatedInput | null
): RelatedStory | null {
  if (!related) {
    return null
  }

  const type = related.__typename === 'External' ? 'external' : 'story'
  const url =
    related.url ||
    `${type === 'story' ? '/story' : '/external'}/${related.slug}`

  return {
    id: related.id,
    slug: related.slug,
    title: related.title,
    url,
    type,
    heroImage: compactClientPayload(
      related.heroImage
    ) as RelatedStory['heroImage'],
    ...(related.isMesoRecommend !== undefined && {
      isMesoRecommend: related.isMesoRecommend,
    }),
  }
}

export function getInitialRelatedStories(postData: {
  relatedsOne?: RelatedInput | null
  relatedsTwo?: RelatedInput | null
  relatedsInInputOrder?: (RelatedInput | null)[] | null
  relateds?: (RelatedInput | null)[] | null
}): RelatedStory[] {
  const relatedsWithOrdered =
    postData.relatedsInInputOrder && postData.relatedsInInputOrder.length
      ? postData.relatedsInInputOrder
      : postData.relateds || []

  return [
    ...(postData.relatedsOne ? [postData.relatedsOne] : []),
    ...(postData.relatedsTwo ? [postData.relatedsTwo] : []),
    ...relatedsWithOrdered,
  ]
    .slice(0, 10)
    .map(normalizeRelatedStory)
    .filter((item) => item !== null)
}

type OmittedFields =
  | '__typename'
  | 'relatedsInInputOrder'
  | 'relatedsOne'
  | 'relatedsTwo'
  | 'trimmedContent'

export type ClientStoryPost = Omit<StoryPost, OmittedFields>

export function serializeStoryPostDataForClient<T extends object>(
  postData: T
): Omit<T, OmittedFields> {
  const clientPostData = compactClientPayload(postData) as Record<
    string,
    unknown
  >
  delete clientPostData.relatedsInInputOrder
  delete clientPostData.relatedsOne
  delete clientPostData.relatedsTwo
  delete clientPostData.trimmedContent
  return clientPostData as Omit<T, OmittedFields>
}
