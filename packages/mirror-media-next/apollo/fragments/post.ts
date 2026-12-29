import { graphql } from '../__generated__/content'

import type { Photo } from './photo'

export type HeroImage = Photo
export type Related = {
  id: string // Unique ID
  slug: string // Post slug
  title: string // Post title
  heroImage: HeroImage
  isMesoRecommend?: boolean
}

export const listingPost = graphql(`
  fragment listingPost on Post {
    id
    slug
    title
    brief
    publishedDate
    state
    sections(where: { state: { equals: "active" } }) {
      ...section
    }
    categories(where: { state: { equals: "active" } }) {
      ...category
    }
    heroImage {
      ...heroImage
    }
    isFeatured
  }
`)

export const asideListingPost = graphql(`
  fragment asideListingPost on Post {
    id
    slug
    title
    sections(where: { state: { equals: "active" } }) {
      ...section
    }
    sectionsInInputOrder {
      ...section
    }
    heroImage {
      ...heroImage
    }
  }
`)

export const topicPost = graphql(`
  fragment topicPost on Post {
    id
    slug
    title
    updatedAt
    publishedDate
    brief
    categories(where: { state: { equals: "active" } }) {
      ...category
    }
    sections(where: { state: { equals: "active" } }) {
      ...section
    }
    writers {
      ...contact
    }
    writersInInputOrder {
      ...contact
    }
    heroImage {
      ...heroImage
    }
    tags {
      ...tag
    }
  }
`)

export const postFullContent = graphql(`
  fragment postFullContent on Post {
    content
  }
`)

export const relatedPost = graphql(`
  fragment relatedPost on Post {
    id
    slug
    title
    heroImage {
      ...relatedPostHeroImage
    }
  }
`)

export const post = graphql(`
  fragment post on Post {
    id
    slug
    title
    subtitle
    state
    style
    isMember
    isAdult
    publishedDate
    updatedAt
    sections(where: { state: { equals: "active" } }) {
      ...section
    }
    sectionsInInputOrder {
      ...section
    }
    categories(where: { state: { equals: "active" } }) {
      ...categoryWithSection
    }
    categoriesInInputOrder {
      ...categoryWithSection
    }

    writers {
      ...contact
    }
    writersInInputOrder {
      ...contact
    }
    photographers {
      ...contact
    }
    camera_man {
      ...contact
    }
    designers {
      ...contact
    }
    engineers {
      ...contact
    }
    vocals {
      ...contact
    }
    extend_byline
    tags {
      ...tag
    }
    tags_algo {
      ...aiTag
    }
    auto_faq
    faqs_algo
    heroVideo {
      ...heroVideo
    }
    heroImage {
      ...heroImage
    }
    heroCaption
    brief
    relateds {
      ...relatedPost
    }
    relatedsInInputOrder {
      ...relatedPost
    }
    redirect
    og_title
    og_image {
      resized {
        w1600
      }
    }
    og_description
    hiddenAdvertised
    isAdvertised
    topics {
      slug
    }
  }
`)
