import { graphql } from '../__generated__/content'

export const section = graphql(`
  fragment section on Section {
    id
    name
    slug
    state
  }
`)

export const sectionWithCategory = graphql(`
  fragment sectionWithCategory on Section {
    id
    name
    slug
    categories(where: { state: { equals: "active" } }) {
      name
      slug
    }
  }
`)
