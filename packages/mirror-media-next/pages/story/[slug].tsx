//TODO: add component to add html head dynamically, not jus write head in every pag
import { useMemo } from 'react'
import type { GetServerSideProps } from 'next'
import dynamic from 'next/dynamic'
import NextImage from 'next/image'
import MirrorMedia from '@mirrormedia/lilith-draft-renderer/lib/website/mirrormedia'

import { PageShell } from '@/components/shell/page-shell'
import { ENV } from '@/config/index.mjs'
import { getSectionGPTPageKey } from '@/modules/ads/ad'
import FullScreenAds from '@/modules/ads/full-screen-ads'
import GptAd from '@/modules/ads/gpt/gpt-ad'
import GPTFloatingAd from '@/modules/ads/gpt/gpt-floating-ad'
import GPTMbStAd from '@/modules/ads/gpt/gpt-mb-st-ad'
import {
  GPT_Placeholder,
  GPT_Placeholder_Aside,
} from '@/modules/ads/gpt/gpt-placeholder'
import { useDisplayAd } from '@/modules/ads/use-display-ad'
import JsonLdsScript from '@/modules/article/components/json-lds-script'
import { NextUpPosts } from '@/modules/article/components/next-up-posts'
import { FbPagePlugin } from '@/modules/aside/components/fb-page-plugin'
import { GoogleNewsFollow } from '@/modules/aside/components/google-news-follow'
import { LatestArticles } from '@/modules/aside/components/latest-articles'
import { PopularArticles } from '@/modules/aside/components/popular-articles'
import ArticleQuestions from '@/modules/story/components/article-questions'
import { ArticleSummary } from '@/modules/story/components/post-summary'
import StoryHead from '@/modules/story/components/story-head'
import { fetchStoryPost } from '@/modules/story/data/story-data'
import type { ClientStoryPost } from '@/modules/story/data/story-page-props'
import {
  getInitialRelatedStories,
  serializeStoryPostDataForClient,
} from '@/modules/story/data/story-page-props'
import { generateJsonLdsData } from '@/modules/story/seo/json-lds-data'
import {
  convertDraftToText,
  getActiveOrderSection,
  getResizedUrl,
} from '@/modules/story/seo/story-metadata'
import type { RelatedStory } from '@/modules/story/story-types'
import { useLoadMoreRelatedStories } from '@/modules/story/use-load-more-related-stories'
import UserBehaviorLogger from '@/modules/tracking/user-behavior-logger'
import { getCategoryOfWineSlug } from '@/modules/wine-warning/wine-category'
import WineWarning from '@/modules/wine-warning/wine-warning'
import Skeleton from '@/public/images-next/skeleton.png'
import type { ShellHeaderData } from '@/utils/api'
import { fetchShellHeaderData } from '@/utils/api'
import { setPageCache } from '@/utils/cache-setting'
import { buildStoryDataLayer } from '@/utils/gtm/build-data-layer'
import type { StoryDataLayer } from '@/utils/gtm/data-layer'
import { logGqlError } from '@/utils/log/shared'
import { getLogTraceObject } from '@/utils/log/trace'

const { hasContentInRawContentBlock } = MirrorMedia

const classNameForGTM = 'GTM-story-page-view'

const AdultOnlyWarning = dynamic(
  () => import('@/modules/story/components/adult-only-warning')
)
const PostLayout = dynamic(
  () => import('@/modules/story/components/post-layout'),
  {
    loading: () => (
      <div className="fixed mx-auto my-0 h-full w-full">
        <NextImage
          src={Skeleton}
          alt="loading..."
          width={20}
          height={20}
          className="mx-auto my-0"
        />
      </div>
    ),
  }
)
const MisoPageView = dynamic(() => import('@/modules/miso/miso-pageview'), {
  ssr: false,
})

const DableAd = dynamic(() => import('@/modules/ads/dable-ad'), {
  ssr: false,
})

type StoryPageProps = {
  postData: ClientStoryPost
  initialRelatedStories: RelatedStory[]
  headerData: ShellHeaderData
  jsonLdData: ReturnType<typeof generateJsonLdsData>
  dataLayer: StoryDataLayer
}

export default function Story({
  postData,
  initialRelatedStories = [],
  headerData,
  jsonLdData,
}: StoryPageProps) {
  const { title, slug, isAdult, categories, hiddenAdvertised, writers } =
    postData
  const { shouldShowAd, isLogInProcessFinished } = useDisplayAd(
    hiddenAdvertised ?? false
  )

  const allRelatedStories = useLoadMoreRelatedStories(
    slug ?? '',
    initialRelatedStories
  )
  const [firstRelativeStory, ...restOfRelativeStories] = allRelatedStories

  const writersInString = useMemo(() => {
    return (writers ?? [])
      .map((writer) => {
        return writer?.name ?? ''
      })
      .join(',')
  }, [writers])

  const nonNullCategories = (categories ?? []).filter(
    (category): category is NonNullable<typeof category> => category != null
  )
  //If no wine category, then should show gpt ST ad, otherwise, then should not show gpt ST ad.
  const noCategoryOfWineSlug =
    getCategoryOfWineSlug(nonNullCategories).length === 0

  // Ads are keyed by the story's own section (matching StoryNormalStyle),
  // not by any partner concept — Post has no `partner` field.
  const sectionsWithOrdered = getActiveOrderSection(
    postData.sections,
    postData.sectionsInInputOrder
  )
  const [section] = sectionsWithOrdered
  const pageKeyForGptAd = getSectionGPTPageKey(section?.slug ?? '')

  return (
    <>
      <StoryHead postData={postData} />
      <PageShell
        head={{
          // StoryHead owns robots. utm/fbclid still noindex there.
          robotsMetaContent: null,
          title: `${title ?? ''}`,
          ogTitle: postData.og_title ?? undefined,
          description:
            convertDraftToText(postData.brief) ||
            convertDraftToText(postData.content),
          ogDescription: postData.og_description ?? undefined,
          imageUrl:
            getResizedUrl(postData.heroImage?.resized) ||
            getResizedUrl(postData.og_image?.resized),
          ogImageUrl:
            getResizedUrl(postData.og_image?.resized) ||
            getResizedUrl(postData.heroImage?.resized),
          skipCanonical: true,
          pageType: 'story',
          pageSlug: slug ?? '',
        }}
        headerData={headerData}
      >
        <MisoPageView productIds={`story_${slug ?? ''}`} />
        <UserBehaviorLogger writers={writersInString} />
        <GPT_Placeholder
          shouldShowAd={shouldShowAd}
          isLogInProcessFinished={isLogInProcessFinished}
        >
          {shouldShowAd && (
            <GptAd
              pageKey={pageKeyForGptAd}
              adKey="HD"
              className="h-auto w-full"
            />
          )}
        </GPT_Placeholder>
        <div className={classNameForGTM}>
          <PostLayout
            {...postData}
            relativeStory={firstRelativeStory}
            renderAdInContent={() => (
              <GPT_Placeholder
                displayAt="desktop"
                rwd={{
                  mobile: { width: '100%', height: 'auto', margin: '0' },
                  tablet: { width: '100%', height: 'auto', margin: '0' },
                  // 內文欄比預設 970px 窄，用滿寬才能把 640px 素材置中
                  desktop: {
                    width: '100%',
                    height: 'auto',
                    margin: '32px auto',
                  },
                }}
                shouldShowAd={shouldShowAd}
                isLogInProcessFinished={isLogInProcessFinished}
              >
                {shouldShowAd && (
                  <GptAd
                    pageKey={pageKeyForGptAd}
                    adKey="PC_AT1"
                    className="mx-auto block h-auto w-fit"
                  />
                )}
              </GPT_Placeholder>
            )}
            renderMbAdInContent={(adKey) =>
              shouldShowAd ? (
                <GptAd
                  pageKey={pageKeyForGptAd}
                  adKey={adKey}
                  className="mt-8 h-auto w-full"
                />
              ) : null
            }
            renderAdBelowRelated={() =>
              shouldShowAd ? (
                <GptAd
                  pageKey={pageKeyForGptAd}
                  adKey="MB_AT3"
                  className="order-10 col-span-full mx-[-20px] block h-auto w-full min-[336px]:mx-auto xl:hidden"
                />
              ) : null
            }
            renderAside={(summary) => (
              <>
                <GPT_Placeholder_Aside
                  shouldShowAd={shouldShowAd}
                  isLogInProcessFinished={isLogInProcessFinished}
                >
                  {shouldShowAd && (
                    <GptAd
                      pageKey={pageKeyForGptAd}
                      adKey="PC_R1"
                      className="hidden xl:mx-auto xl:block xl:h-auto xl:w-full"
                    />
                  )}
                </GPT_Placeholder_Aside>
                {summary && Array.isArray(summary) && summary.length > 0 && (
                  <ArticleSummary items={summary} />
                )}
                <LatestArticles sectionSlug={section?.slug ?? 'news'} />
                <div className="sticky top-12 space-y-6">
                  <GPT_Placeholder_Aside
                    shouldShowAd={shouldShowAd}
                    isLogInProcessFinished={isLogInProcessFinished}
                  >
                    {shouldShowAd && (
                      <GptAd
                        pageKey={pageKeyForGptAd}
                        adKey="PC_R2"
                        className="hidden xl:mx-auto xl:my-5 xl:block xl:h-auto xl:w-full"
                      />
                    )}
                  </GPT_Placeholder_Aside>
                  <PopularArticles placement="article" />
                  <ArticleQuestions
                    auto_faq={postData.auto_faq}
                    faqs_algo={postData.faqs_algo}
                  />
                  <GoogleNewsFollow />
                  <FbPagePlugin width={424} />
                </div>
              </>
            )}
            renderNextUp={() => (
              <NextUpPosts
                hiddenAdvertised={hiddenAdvertised ?? false}
                items={restOfRelativeStories}
              />
            )}
            renderDable={() => (
              <>
                {shouldShowAd && (
                  <>
                    <div className="hidden xl:flex xl:min-h-62.5 xl:w-full xl:items-center xl:justify-between xl:pb-4">
                      <GptAd
                        adKey="PC_E1"
                        pageKey={pageKeyForGptAd}
                        className="hidden h-auto w-full xl:m-0 xl:block"
                      />
                      <GptAd
                        adKey="PC_E2"
                        pageKey={pageKeyForGptAd}
                        className="hidden h-auto w-full xl:m-0 xl:block"
                      />
                    </div>
                    <DableAd
                      breakpoint="xl"
                      className="mx-2 md:mx-0 md:min-h-260"
                    />
                  </>
                )}
              </>
            )}
          />

          {shouldShowAd && (
            <GptAd
              pageKey={pageKeyForGptAd}
              adKey="MB_E1"
              className="mx-auto my-6 block h-auto w-full xl:hidden"
            />
          )}
          {shouldShowAd && section?.slug === 'carandwatch' && (
            <GPTFloatingAd pageKey={pageKeyForGptAd} />
          )}
        </div>
        <WineWarning categories={nonNullCategories} />
        {isAdult && <AdultOnlyWarning isAdult={true} />}
        {noCategoryOfWineSlug && (
          <FullScreenAds hiddenAdvertised={hiddenAdvertised ?? false} />
        )}
        {shouldShowAd && (
          <GptAd
            pageKey={pageKeyForGptAd}
            adKey="FT"
            className="mx-auto my-5"
          />
        )}
        {shouldShowAd && noCategoryOfWineSlug && (
          <GPTMbStAd
            pageKey={pageKeyForGptAd}
            className="fixed right-0 bottom-0 left-0 z-2000 mx-auto block h-auto w-full xl:hidden"
          />
        )}
      </PageShell>
      <JsonLdsScript jsonLdData={jsonLdData} />
    </>
  )
}

const handleStoryPageRedirect = (redirect: string) => {
  if (redirect && redirect.trim()) {
    const redirectHref = redirect.trim()
    if (
      redirectHref.startsWith('https://') ||
      redirectHref.startsWith('http://')
    ) {
      return {
        redirect: {
          destination: `${redirectHref} `,
          permanent: false,
        },
      }
    } else if (redirectHref.startsWith('www.')) {
      return {
        redirect: {
          destination: `https://${redirectHref}`,
          permanent: false,
        },
      }
    } else {
      return {
        redirect: {
          destination: `/story/${redirectHref} `,
          permanent: false,
        },
      }
    }
  }
}

export const getServerSideProps: GetServerSideProps<
  StoryPageProps,
  { slug: string }
> = async ({ params, req, res }) => {
  if (ENV === 'prod') {
    setPageCache(
      res,
      {
        cachePolicy: 'max-age',
        cacheTime: 300,
        sharedCacheTime: 300,
      },
      req.url
    )
  } else {
    setPageCache(res, { cachePolicy: 'no-store' }, req.url)
  }

  if (!params?.slug) {
    return { notFound: true }
  }
  const { slug } = params
  const globalLogFields: Record<string, unknown> = { ...getLogTraceObject(req) }

  try {
    const postData = await fetchStoryPost(slug)

    if (!postData) {
      return { notFound: true }
    }
    const { style } = postData
    /**
     * If post style is 'projects' or 'campaign', redirect to certain route.
     *
     * There is no `/projects` or `/campaign` pages in mirror-media-next, when user enter path `/projects/_slug` or `/campaign`,
     * Load balancer hosted by Google Cloud Platform will help us to get page content of project or campaign page.
     * The content of certain page is placed at Google Cloud Storage.
     */
    if (style === 'projects' || style === 'campaign') {
      return {
        redirect: {
          destination: `/${style}/${slug} `,
          permanent: false,
        },
      }
    }

    if (postData.redirect) {
      const redirectResult = handleStoryPageRedirect(postData.redirect)
      if (redirectResult) {
        return redirectResult
      }
    }

    // Check all posts that stay on this route, regardless of their style.
    const hasBrief = hasContentInRawContentBlock(postData.brief)
    const hasFullContent = hasContentInRawContentBlock(postData.content)

    // If none of the fields have content, return notFound as true
    if (!hasBrief && !hasFullContent) {
      return { notFound: true }
    }

    const headerData = await fetchShellHeaderData({
      logFields: globalLogFields,
    })

    const jsonLdData = generateJsonLdsData(postData, '/story/')
    const initialRelatedStories = getInitialRelatedStories(postData)
    const clientStoryPost = serializeStoryPostDataForClient(postData)

    return {
      props: {
        postData: clientStoryPost,
        initialRelatedStories,
        headerData,
        jsonLdData,
        dataLayer: buildStoryDataLayer(postData),
      },
    }
  } catch (err) {
    logGqlError(
      err,
      `Error occurs while getting data in story page (slug: ${slug})`,
      globalLogFields
    )
    throw new Error(
      `Error occurs while getting data in story page (slug: ${slug})`
    )
  }
}
