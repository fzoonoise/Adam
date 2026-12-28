import { graphql } from '../__generated__/content'

export const heroVideo = graphql(`
  fragment heroVideo on Video {
    id
    videoSrc
    heroImage {
      id
      resized {
        original
      }
    }
  }
`)
