import { graphql } from '../__generated__/content'

export const magazine = graphql(`
  fragment magazine on Magazine {
    id
    slug
    title
    urlOriginal
    coverPhoto {
      resized {
        original
        w480
        w800
        w1200
        w1600
        w2400
      }
      resizedWebp {
        original
        w480
        w800
        w1200
        w1600
        w2400
      }
    }
    type
    state
    publishedDate
    createdAt
    updatedAt
  }
`)
