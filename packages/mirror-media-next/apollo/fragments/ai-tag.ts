import { graphql } from '../__generated__/content'

export const aiTag = graphql(`
  fragment aiTag on Tag {
    id
    name
    slug
  }
`)
