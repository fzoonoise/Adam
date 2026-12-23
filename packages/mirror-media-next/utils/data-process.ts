import type {
  fetchHeaderDataInDefaultPageLayout,
  HeadersData,
  ShellFlashNews,
  Topics,
} from './api'

const getSectionAndTopicFromDefaultHeaderData = (
  headerData:
    | Awaited<ReturnType<typeof fetchHeaderDataInDefaultPageLayout>>
    | undefined
): [HeadersData, Topics, ShellFlashNews[]] => {
  let sectionData: HeadersData = []
  let topicsData: Topics = []
  let flashNewsData: ShellFlashNews[] = []

  if (headerData) {
    if (Array.isArray(headerData['sectionsData']))
      sectionData = headerData['sectionsData']
    if (Array.isArray(headerData['topicsData']))
      topicsData = headerData['topicsData']
    if (Array.isArray(headerData['flashNewsData']))
      flashNewsData = headerData['flashNewsData']
  }

  return [sectionData, topicsData, flashNewsData]
}

function getPostsAndPostscountFromGqlData<T>(gqlData?: {
  data?: { postsCount?: number | null; posts?: T[] | null } | null
}): [number, T[]] {
  return [gqlData?.data?.postsCount || 0, gqlData?.data?.posts || []]
}

export {
  getPostsAndPostscountFromGqlData,
  getSectionAndTopicFromDefaultHeaderData,
}
