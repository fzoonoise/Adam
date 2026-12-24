import Head from 'next/head'
import { useRouter } from 'next/router'

import { SITE_URL } from '../../config/index.mjs'
import {
  DEFAULT_OG_IMAGE_URL,
  DEFAULT_ROBOTS_META_CONTENT,
  FB_APP_ID,
  FB_PAGE_ID,
  SITE_TITLE,
  TWITTER_SITE_HANDLE,
} from '../../constants'

const createCleanUrl = (routerAsPath: string) => {
  const url = new URL(routerAsPath, 'https://' + SITE_URL)
  url.search = '' //remove query params in url

  return url.toString()
}

export type HeadProps = {
  title?: string
  ogTitle?: string
  description?: string
  ogDescription?: string
  imageUrl?: string
  ogImageUrl?: string
  skipCanonical?: boolean
  pageType?: 'story' | 'external'
  pageSlug?: string
  // Pass null when another Head instance owns the robots tag.
  robotsMetaContent?: string | null
}

export default function CustomHead({
  skipCanonical = false,
  title,
  ogTitle,
  description,
  ogDescription,
  ogImageUrl,
  imageUrl,
  pageType,
  pageSlug,
  robotsMetaContent = DEFAULT_ROBOTS_META_CONTENT,
}: HeadProps) {
  const router = useRouter()
  const cleanUrl = createCleanUrl(router.asPath)
  const canonicalLink = skipCanonical ? null : (
    <link rel="canonical" href={cleanUrl} key="canonical" />
  )

  const siteInformation = {
    title: title ? `${title} - ${SITE_TITLE}` : SITE_TITLE,
    ogTitle: ogTitle,
    description:
      description ??
      '鏡傳媒以台灣為基地，是一跨平台綜合媒體，包含《鏡週刊》以及下設五大分眾內容的《鏡傳媒》網站，刊載時事、財經、人物、國際、文化、娛樂、美食旅遊、精品鐘錶等深入報導及影音內容。我們以「鏡」為名，務求反映事實、時代與人性。',
    ogDescription,
    site_name: SITE_TITLE,
    url: cleanUrl,
    type: 'website',
    image: {
      width: '1200',
      height: '630',
      type: 'image/jpeg',
      url: imageUrl ?? `https://${SITE_URL}${DEFAULT_OG_IMAGE_URL}`,
    },
    ogImage: {
      width: '1200',
      height: '630',
      type: 'image/jpeg',
      url:
        ogImageUrl || imageUrl || `https://${SITE_URL}${DEFAULT_OG_IMAGE_URL}`,
    },
    card: 'summary_large_image',
    fbAppId: FB_APP_ID,
    fbPageId: FB_PAGE_ID,
  }

  return (
    <Head>
      {pageType && imageUrl && (
        <link
          rel="preload"
          as="image"
          href={imageUrl}
          key="image-preload"
          fetchPriority="high"
        />
      )}
      <title key="title">{siteInformation.title}</title>
      <meta
        name="description"
        content={siteInformation.description}
        key="description"
      />
      {robotsMetaContent && (
        <meta name="robots" content={robotsMetaContent} key="robots" />
      )}
      <meta name="article-description" content={siteInformation.description} />
      <meta name="application-name" content={siteInformation.title} />
      {canonicalLink}

      <meta property="og:locale" content="zh_TW" key="og:locale" />
      <meta
        property="og:title"
        content={siteInformation.ogTitle || siteInformation.title}
        key="og:title"
      />
      <meta property="og:url" content={siteInformation.url} key="og:url" />
      <meta property="og:type" content={siteInformation.type} key="og:type" />
      <meta
        property="og:description"
        content={
          siteInformation.ogDescription || siteInformation.description || ''
        }
        key="og:description"
      />
      <meta
        property="og:site_name"
        content={siteInformation.site_name}
        key="og:site_name"
      />

      {siteInformation.ogImage && (
        <>
          <meta
            property="og:image"
            content={siteInformation.ogImage.url}
            key="og:image"
          />
          <meta
            property="og:image:secure_url"
            content={siteInformation.ogImage.url.replace('http://', 'https://')}
            key="og:image:secure_url"
          />
          <meta
            property="og:image:width"
            content={siteInformation.ogImage.width}
            key="og:image:width"
          />
          <meta
            property="og:image:height"
            content={siteInformation.ogImage.height}
            key="og:image:height"
          />
          <meta
            property="og:image:type"
            content={siteInformation.ogImage.type}
            key="og:image:type"
          />
          <meta
            name="twitter:image"
            content={siteInformation.ogImage.url}
            key="twitter:image"
          />
        </>
      )}
      <meta property="fb:app_id" content={siteInformation.fbAppId} />
      <meta property="fb:pages" content={siteInformation.fbPageId} />
      <meta
        name="twitter:card"
        content={siteInformation.card}
        key="twitter:card"
      />
      <meta
        name="twitter:site"
        content={TWITTER_SITE_HANDLE}
        key="twitter:site"
      />
      <meta
        name="twitter:url"
        content={siteInformation.url}
        key="twitter:url"
      />
      <meta
        name="twitter:title"
        content={siteInformation.title}
        key="twitter:title"
      />
      <meta
        name="twitter:description"
        content={siteInformation.description || ''}
        key="twitter:description"
      />
      {pageType && (
        <>
          {/* These metatags are for search result usage */}
          <meta name="page-type" content={pageType} />
          <meta name="page-slug" content={pageSlug} />
        </>
      )}
      <meta name="image" content={siteInformation.image.url} key="image" />
    </Head>
  )
}
