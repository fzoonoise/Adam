import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Dialog } from '@base-ui/react'
import axios from 'axios'

import { cn } from '@/components/cn'
import { useCarouselTickerPause } from '@/components/common/carousel-ticker'
import { PopularNewsItem } from '@/components/shell/idle-timeout-modal/popular-news-item'
import { Button, DialogClose, Typography } from '@/components/ui'
import { API_TIMEOUT, URL_STATIC_POPULAR_NEWS } from '@/config/index.mjs'
import { IDLE_MODAL_LINK } from '@/constants'
import { CUSTOMER_SERVICE_INFOS } from '@/constants/footer'
import { useIdleTimeout } from '@/hooks/use-idle-timeout'
import useMediaQuery from '@/hooks/use-media-query'
import { isInternalUrl, isSiteUrl } from '@/utils/url'

import { parsePopularNews, type PopularNewsItemData } from './popular-news'

const IDLE_TIMEOUT = 60 * 2 * 1000 // 2 minutes in milliseconds

// Screens that show the tablet card: iPad portrait and an open iPhone Duo
// (669x867 in portrait, 951x585 in landscape). Wider screens use `xl:`.
const TABLET_MEDIA_QUERY =
  '(min-width: 656px) and (max-width: 1279.98px) and (min-height: 576px)'

type IdleTimeoutModalProps = {
  pauseCarouselTicker?: boolean
}

/**
 * IdleTimeoutModal Component
 * This modal appears after the user has been idle for a specified amount of time.
 */
function IdleTimeoutModal({
  pauseCarouselTicker = false,
}: IdleTimeoutModalProps) {
  const [isIdle, setIsIdle] = useIdleTimeout(IDLE_TIMEOUT)
  const [popularNews, setPopularNews] = useState<PopularNewsItemData[]>([])
  const { matches: isTablet } = useMediaQuery(TABLET_MEDIA_QUERY)
  useCarouselTickerPause(pauseCarouselTicker && isIdle)

  useEffect(() => {
    if (popularNews.length) return
    axios<unknown>({
      method: 'get',
      url: URL_STATIC_POPULAR_NEWS,
      timeout: API_TIMEOUT,
    })
      .then((res) => {
        setPopularNews(parsePopularNews(res.data))
      })
      .catch((error) => {
        console.error('Error fetching popular news:', error)
      })
  }, [popularNews.length])

  if (!isIdle) return null

  return (
    <Dialog.Root open={isIdle} onOpenChange={setIsIdle}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-(--mm-z-shell-top) bg-black/50" />
        {/* Viewport 只負責置中。pointer-events 留給 Backdrop，點白卡以外才會關閉。 */}
        <Dialog.Viewport className="pointer-events-none fixed inset-0 z-(--mm-z-shell-top) overflow-y-auto">
          <div className="flex min-h-full w-full items-center justify-center">
            <Dialog.Popup
              className={cn(
                'pointer-events-auto w-full max-w-90 bg-white px-4 py-6 xl:max-w-200 xl:scale-[clamp(70%,calc(100vh/768px*100%),100%)] xl:px-21.5 xl:pt-13',
                // 500x568 fits the 585px height that Safari leaves on an
                // open iPhone Duo in landscape, so it never needs scaling.
                isTablet && 'flex h-142 max-w-125 flex-col px-12 pt-3 pb-2'
              )}
            >
              <div className={cn('relative', isTablet && 'flex grow flex-col')}>
                <div
                  className={cn(
                    'flex flex-col gap-y-3 pb-3 xl:flex-row xl:justify-between xl:pb-0',
                    isTablet && 'h-14 flex-row items-center gap-x-4 pb-0'
                  )}
                >
                  <Image
                    src="/images-next/mirror-media-logo.svg"
                    alt="mirrormedia"
                    width={107}
                    height={45}
                    loading="lazy"
                  />

                  <Dialog.Title
                    className={cn(
                      'font-mm-sans text-mm-h5 text-mm-base-400 xl:self-end',
                      isTablet && 'grow text-justify'
                    )}
                  >
                    您已閒置2分鐘，請點擊關閉按鈕或空白處，即可回到鏡週刊網站
                  </Dialog.Title>
                </div>
                <DialogClose
                  render={
                    <Button
                      aria-label="關閉閒置視窗"
                      size="icon-sm"
                      variant="ghost"
                      className={cn(
                        'absolute -top-5 -right-3 rounded-mm-full border-0 hover:bg-transparent xl:-top-7 xl:-right-15.5',
                        isTablet && '-top-1 -right-10'
                      )}
                    />
                  }
                >
                  <Image
                    src="/images-next/close-modal.svg"
                    alt=""
                    width={32}
                    height={32}
                    loading="eager"
                  />
                </DialogClose>

                {popularNews.length ? (
                  <PopularNewsItem items={popularNews} isTablet={isTablet} />
                ) : null}

                {/* Keep the line and links at the bottom when there is little news. */}
                <hr
                  className={cn(
                    'border-4 border-mm-base-400',
                    isTablet && 'mt-auto'
                  )}
                />
              </div>
              <div
                className={cn('space-y-3.5 pt-3', isTablet && 'space-y-1 pt-2')}
              >
                <ul
                  className={cn(
                    'grid grid-cols-2 gap-x-7 gap-y-3 xl:flex xl:flex-wrap xl:gap-x-4',
                    isTablet &&
                      'grid-cols-[repeat(3,auto)] justify-between gap-x-4 gap-y-0'
                  )}
                >
                  {IDLE_MODAL_LINK.map((link, index) => {
                    return (
                      <a
                        key={index}
                        href={link.href}
                        target={isSiteUrl(link.href) ? undefined : '_blank'}
                        className="grow-1"
                        rel={
                          isInternalUrl(link.href)
                            ? undefined
                            : 'noopener noreferrer'
                        }
                      >
                        <Typography variant="h6" className="text-mm-base-500">
                          {link.title}
                        </Typography>
                      </a>
                    )
                  })}
                </ul>

                <div
                  className={cn(
                    'xl:flex xl:gap-x-2',
                    isTablet && 'flex flex-wrap gap-x-2 text-xs'
                  )}
                >
                  {CUSTOMER_SERVICE_INFOS.map((item, index) => {
                    return (
                      <div
                        key={index}
                        className={cn({
                          inline: item.name !== 'customer-service-email',
                          'ml-3 xl:ml-0':
                            item.name === 'customer-service-hour' && !isTablet,
                        })}
                      >
                        <Typography
                          as="span"
                          variant="caption-s"
                          className="text-xs text-mm-base-700"
                        >
                          {item.title} {item.description}
                        </Typography>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Dialog.Popup>
          </div>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { IdleTimeoutModal }
