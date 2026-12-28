import { graphql } from '../__generated__/content'

export const partner = graphql(`
  fragment partner on Partner {
    id
    slug
    name
    showOnIndex
  }
`)
