import { graphql } from '../__generated__/content'

export const category = graphql(`
  fragment category on Category {
    id
    name
    slug
    state
  }
`)

export const categoryWithSection = graphql(`
  fragment categoryWithSection on Category {
    id
    name
    slug
    state
    isMemberOnly
    sections(where: { state: { equals: "active" } }) {
      ...section
    }
  }
`)
