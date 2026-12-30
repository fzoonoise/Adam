import { useEffect, useState } from 'react'
import Image from '@readr-media/react-image'
import dayjs from 'dayjs'
import type { EmblaCarouselType } from 'embla-carousel'
import useEmblaCarousel from 'embla-carousel-react'

import { cn } from '@/components/cn'
import { Link, Typography } from '@/components/ui'
import { DEFAULT_OG_IMAGE_URL } from '@/constants'
import useMediaQuery from '@/hooks/use-media-query'

import type { PopularNewsItemData } from './popular-news'

type PopularNewsItemProps = {
  items: PopularNewsItemData[]
  isTablet: boolean
}

/**
 * Groups news into columns of two for the tablet carousel, which shows two
 * columns at a time. The first view reads across, like the desktop grid:
 * 1 2 | 5
 * 3 4 | 6
 */
function toTabletColumns(items: PopularNewsItemData[]) {
  const [first, second, third, fourth, ...rest] = items

  return [[first, third], [second, fourth], rest]
    .map((column) => column.filter((item) => item !== undefined))
    .filter((column) => column.length > 0)
}

export function PopularNewsItem({ items, isTablet }: PopularNewsItemProps) {
  const { matches: isDesktop } = useMediaQuery('(min-width: 1280px)')

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' })
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([])
  const [selectedSnap, setSelectedSnap] = useState(0)

  const goTo = (index: number) => emblaApi?.scrollTo(index)
  const setupSnaps = (emblaApi: EmblaCarouselType) =>
    setScrollSnaps(emblaApi.scrollSnapList())
  const setActiveSnap = (emblaApi: EmblaCarouselType) =>
    setSelectedSnap(emblaApi.selectedScrollSnap())

  useEffect(() => {
    if (!emblaApi) return

    setupSnaps(emblaApi)
    setActiveSnap(emblaApi)

    emblaApi.on('reInit', setupSnaps)
    emblaApi.on('reInit', setActiveSnap)
    emblaApi.on('select', setActiveSnap)
  }, [emblaApi])

  if (isDesktop) {
    return (
      <div className="grid grid-cols-3 gap-x-13 gap-y-7 py-6">
        {items.map((item, index) => (
          <div key={index}>
            <Link
              data-story-list="idlepage"
              href={`/story/${item.slug}`}
              className="GTM-idle-window-click-popular-list"
            >
              <div className="relative space-y-2">
                <div className="absolute top-0 z-1 bg-mm-base-600 px-2.5 py-1 text-mm-second-100">
                  {item.sectionName}
                </div>
                <picture className="relative block aspect-video w-full">
                  <Image
                    images={item.images}
                    alt={item.title}
                    loadingImage="/images-next/loading.gif"
                    defaultImage={DEFAULT_OG_IMAGE_URL}
                  />
                </picture>
                <Typography
                  variant="subtitle"
                  className="line-clamp-2 max-h-12 min-h-12 text-base text-mm-neutral-800"
                >
                  {item.title}
                </Typography>
              </div>
            </Link>
            <Typography
              variant="caption-l"
              className="pointer-events-none text-mm-neutral-400"
            >
              {item.publishedDate &&
                dayjs(item.publishedDate).format('YYYY.MM.DD HH:mm')}
            </Typography>
          </div>
        ))}
      </div>
    )
  }

  const slides = isTablet ? toTabletColumns(items) : items.map((item) => [item])
  // Two columns are visible at once on tablets, so six news items need two
  // dots. The last one stays on while the loop returns to the first column.
  const dots = isTablet ? scrollSnaps.slice(1) : scrollSnaps
  const activeDot = Math.min(selectedSnap, dots.length - 1)

  return (
    <div className="embla_viewport overflow-hidden" ref={emblaRef}>
      <div
        className={cn(
          'embla__container flex touch-pan-y touch-pinch-zoom',
          isTablet && '-ml-13 pt-2'
        )}
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            className={cn(
              'embla__slide min-w-0 shrink-0 grow-0 basis-full px-10.25',
              isTablet && 'basis-1/2 space-y-2 pr-0 pl-13'
            )}
          >
            {slide.map((item) => (
              <Link
                key={item.slug}
                data-story-list="idlepage"
                href={`/story/${item.slug}`}
                className={cn(
                  'GTM-idle-window-click-popular-list',
                  isTablet && 'block h-44'
                )}
              >
                <div className="relative space-y-2">
                  <div className="absolute top-0 z-1 bg-mm-base-600 px-2.5 py-1 text-mm-second-100">
                    {item.sectionName}
                  </div>
                  <picture
                    className={cn(
                      'relative block aspect-23/15 w-full',
                      isTablet && 'aspect-video'
                    )}
                  >
                    <Image
                      images={item.images}
                      alt={item.title}
                      loadingImage="/images-next/loading.gif"
                      defaultImage={DEFAULT_OG_IMAGE_URL}
                    />
                  </picture>
                  <Typography
                    as="h2"
                    variant="subtitle"
                    className="line-clamp-2 max-h-12 min-h-12 text-base text-mm-neutral-800"
                  >
                    {item.title}
                  </Typography>
                </div>
                <Typography
                  as="div"
                  variant="caption-l"
                  className="text-mm-neutral-400"
                >
                  {item.publishedDate &&
                    dayjs(item.publishedDate).format('YYYY.MM.DD HH:mm')}
                </Typography>
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div
        className={cn('flex justify-center gap-x-1 py-3', isTablet && 'py-2')}
      >
        {dots.map((_, index) => (
          <button
            className={cn('aspect-square w-2 rounded-full bg-mm-neutral-300', {
              'bg-mm-base-300': index === activeDot,
            })}
            key={index}
            onClick={() => goTo(index)}
          />
        ))}
      </div>
    </div>
  )
}
