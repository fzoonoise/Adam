export function getPostsAndPostscountFromGqlData<T>(gqlData?: {
  data?: { postsCount?: number | null; posts?: T[] | null } | null
}): [number, T[]] {
  return [gqlData?.data?.postsCount || 0, gqlData?.data?.posts || []]
}
