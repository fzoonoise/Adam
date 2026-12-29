import { SITE_URL } from '@/config/index.mjs'
import { SITE_TITLE } from '@/constants'

type TagBreadcrumbJsonLdProps = {
  tag: { name: string | null; slug: string | null }
}

export function TagBreadcrumbJsonLd({ tag }: TagBreadcrumbJsonLdProps) {
  // Both fields are nullable in the CMS, and a breadcrumb item without a name
  // or URL is invalid structured data.
  if (!tag.name || !tag.slug) {
    return null
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        item: {
          '@id': `https://${SITE_URL}`,
          name: SITE_TITLE,
        },
      },
      {
        '@type': 'ListItem',
        position: 2,
        item: {
          '@id': `https://${SITE_URL}/tag/${encodeURIComponent(tag.slug)}`,
          name: tag.name,
        },
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // Escape `<` so a CMS tag name cannot close the script element.
        __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
      }}
    />
  )
}
