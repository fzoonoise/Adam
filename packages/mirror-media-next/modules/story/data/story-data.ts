import client, { getStoryClient } from '@/apollo/apollo-client'
import {
  fetchContentStoryPostBySlug,
  fetchStoryPostBySlug,
} from '@/apollo/query/posts'
import { IS_PREVIEW_MODE, STORY_GQL_ENDPOINT } from '@/config/index.mjs'

import type { StoryPost } from '../story-types'

import { toDraftContentState, toFaqsAlgo } from './story-content'

export async function getStoryPostBySlug(
  slug: string,
  options?: { preview?: boolean }
) {
  if (options?.preview) {
    return client.query({
      query: fetchContentStoryPostBySlug,
      variables: { slug },
    })
  }

  const storyClient = getStoryClient(STORY_GQL_ENDPOINT)
  if (!storyClient) {
    return client.query({
      query: fetchContentStoryPostBySlug,
      variables: { slug },
    })
  }

  return storyClient.query({
    query: fetchStoryPostBySlug,
    variables: { slug },
  })
}

export async function fetchStoryPost(slug: string): Promise<StoryPost | null> {
  const result = await getStoryPostBySlug(slug, { preview: IS_PREVIEW_MODE })
  const postData = result.data?.post

  if (!postData) {
    return null
  }

  return {
    ...postData,
    brief: toDraftContentState(postData.brief, 'brief'),
    content: toDraftContentState(postData.content, 'content'),
    faqs_algo: toFaqsAlgo(postData.faqs_algo),
  }
}
