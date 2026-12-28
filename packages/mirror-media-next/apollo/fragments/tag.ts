import { graphql } from '../__generated__/content'

export const tag = graphql(`
  fragment tag on Tag {
    id
    name
    slug
  }
`)
