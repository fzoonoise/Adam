import { SITE_URL } from '@/config/index.mjs'
import { DEFAULT_OG_IMAGE_URL, SITE_DESCRIPTION, SITE_TITLE } from '@/constants'
import { toTaipeiISOString } from '@/utils/time'

import type { ExternalPost } from './external-types'

export function generateJsonLdsData(
  external: ExternalPost,
  currentPage: '/external/'
) {
  const {
    title,
    slug,
    publishedDate,
    updatedAt,
    brief,
    thumb,
    extend_byline,
    partner,
  } = external

  const pageUrl = `https://${SITE_URL}${currentPage}${slug}`
  const imageUrl = thumb || `https://${SITE_URL}${DEFAULT_OG_IMAGE_URL}`
  const logoUrl = `https://${SITE_URL}/images-next/logo.png`

  const authorName = partner?.name ? partner.name : extend_byline || ''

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
    author: {
      '@type': 'Organization',
      name: authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: logoUrl,
      },
    },
    description: brief || '',
    url: pageUrl,
    thumbnailUrl: thumb,
    isAccessibleForFree: 'True',
  }

  const jsonLdPerson = partner?.slug
    ? {
        '@context': 'http://schema.org/',
        '@type': 'Person',
        name: authorName,
        url: `https://${SITE_URL}/externals/${partner.slug}`,
        brand: {
          '@type': 'Brand',
          name: SITE_TITLE,
          url: `https://${SITE_URL}`,
          image: logoUrl,
          logo: logoUrl,
          description: SITE_DESCRIPTION,
        },
      }
    : undefined

  const jsonLdBreadcrumbList = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: SITE_TITLE,
        item: `https://${SITE_URL}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: title,
        item: pageUrl,
      },
    ],
  }

  return [jsonLdNewsArticle, jsonLdPerson, jsonLdBreadcrumbList].filter(
    (item) => item !== undefined
  )
}
