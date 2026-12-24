import { SITE_URL } from '@/config/index.mjs'
import { DEFAULT_OG_IMAGE_URL, SITE_DESCRIPTION, SITE_TITLE } from '@/constants'
import { extractArticleBody } from '@/modules/story/article-body'
import { toTaipeiISOString } from '@/utils/time'

import type { StoryPost } from './story-types'

export function generateJsonLdsData(
  postData: StoryPost,
  currentPage: '/story/'
) {
  const {
    title = '',
    slug = '',
    publishedDate = '',
    sections = [],
    sectionsInInputOrder = [],
    writers = [],
    writersInInputOrder = [],
    updatedAt = '',
    og_description = '',
    brief = { blocks: [], entityMap: {} },
    tags = [],
    content = null,
  } = postData

  const orderedWriters =
    (writersInInputOrder?.length ? writersInInputOrder : writers)?.filter(
      (writer) => writer != null
    ) ?? []
  const firstWriter = orderedWriters[0]
  const section = (
    sectionsInInputOrder?.length ? sectionsInInputOrder : sections
  )?.find((item) => item != null)
  const description = og_description || brief?.blocks?.[0]?.text || ''
  const pageUrl = `https://${SITE_URL}${currentPage}${slug}`
  const logoUrl = `https://${SITE_URL}/images-next/logo.png`
  // The current query selects w1600 only. Preserve the original URL preference if supplied.
  const og = postData.og_image?.resized
  const imageUrl =
    (og &&
      'original' in og &&
      typeof og.original === 'string' &&
      og.original) ||
    postData.heroImage?.resized?.original ||
    `https://${SITE_URL}${DEFAULT_OG_IMAGE_URL}`
  const jsonLdNewsArticle = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
    headline: title,
    image: imageUrl,
    ...(publishedDate && { datePublished: toTaipeiISOString(publishedDate) }),
    ...(updatedAt && { dateModified: toTaipeiISOString(updatedAt) }),
    author: firstWriter
      ? orderedWriters.map((writer) => ({
          '@type': 'Person',
          name: writer.name,
          url: `${SITE_URL}/author/${writer.id}/`,
        }))
      : {
          '@type': 'Organization',
          name: SITE_TITLE,
          url: SITE_URL,
        },
    publisher: {
      '@type': 'Organization',
      name: SITE_TITLE,
      logo: {
        '@type': 'ImageObject',
        url: logoUrl,
      },
    },
    description,
    url: pageUrl,
    thumbnailUrl: imageUrl,
    articleSection: section?.name ?? null,
    isAccessibleForFree: 'True',
    keywords: tags?.filter((tag) => tag != null).map((tag) => tag.name) ?? [],
    articleBody: extractArticleBody(content),
  }

  const jsonLdPerson = firstWriter
    ? {
        '@context': 'http://schema.org/',
        '@type': 'Person',
        name: firstWriter.name,
        url: `${SITE_URL}/author/${writers?.[0]?.id ?? firstWriter.id}/`,
        brand: {
          '@type': 'Brand',
          name: SITE_TITLE,
          url: SITE_URL,
          image: logoUrl,
          logo: logoUrl,
          description: SITE_DESCRIPTION,
        },
      }
    : undefined

  const jsonLdBreadcrumbList = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: getBreadcrumbListElement(),
  }

  return [jsonLdNewsArticle, jsonLdPerson, jsonLdBreadcrumbList].filter(
    (item) => item !== undefined
  )

  function getBreadcrumbListElement() {
    const items: {
      '@type': string
      position: number
      name: string | null
      item: string
    }[] = [
      {
        '@type': 'ListItem',
        position: 1,
        name: SITE_TITLE,
        item: `https://${SITE_URL}`,
      },
    ]

    if (section) {
      items.push({
        '@type': 'ListItem',
        position: items.length + 1,
        name: section.name,
        item: `https://${SITE_URL}/section/${section.slug}`,
      })
    }

    items.push({
      '@type': 'ListItem',
      position: items.length + 1,
      name: title,
      item: pageUrl,
    })

    return items
  }
}
