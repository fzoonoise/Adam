import { graphql } from '../__generated__/content'

export const listingExternal = graphql(`
  fragment listingExternal on External {
    id
    slug
    title
    thumb
    brief
    publishedDate
    partner {
      ...partner
    }
  }
`)

export const external = graphql(`
  fragment external on External {
    id
    slug
    title
    thumb
    brief
    content
    publishedDate
    extend_byline
    thumbCaption
    partner {
      ...partner
      showThumb
      showBrief
    }
    updatedAt
    relateds {
      ...relatedPost
    }
    tags {
      ...tag
    }
    tags_algo {
      ...aiTag
    }
    sections(where: { state: { equals: "active" } }) {
      ...section
    }
    categories(where: { state: { equals: "active" } }) {
      ...category
    }
  }
`)
