export type ArticleDates = {
  publishedDate?: string | null
  updatedAt?: string | null
}

export type NextUpPost = {
  id: string | null
  slug: string | null
  title: string | null
  type: 'story' | 'external'
  isMesoRecommend?: boolean
  heroImage: { resized?: { original?: string | null } | null } | null
}
