import 'swiper/css'
import 'swiper/css/pagination'

import { useState } from 'react'
import { useRouter } from 'next/router'
import type { Swiper as SwiperInstance } from 'swiper'
import { Pagination } from 'swiper'
import { Swiper, SwiperSlide } from 'swiper/react'

import {
  CAROUSEL_TRANSITION_MS,
  useCarouselTicker,
} from '@/components/common/carousel-ticker'
import { Z_INDEX } from '@/constants/index'
import CloseIcon from '@/public/images-next/close.svg'

import type { PromoteTopicData } from '../fetch-promote-topics'

import PromoteTopicItem from './promote-topic-item'
import styles from './promote-topic-swiper.module.css'

type PromoteTopicSwiperProps = {
  list: PromoteTopicData[]
}

export default function PromoteTopicSwiper({ list }: PromoteTopicSwiperProps) {
  const [shouldShow, setShouldShow] = useState(true)
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null)
  const shouldLoop = list.length > 1
  const { pathname } = useRouter()
  const isHidden = !shouldShow || pathname === '/magazine/[book]/[issue]'
  const { carouselRef, interactionProps } = useCarouselTicker({
    isActive: !isHidden && shouldLoop,
    onTick: () => swiper?.slideNext(),
  })

  if (isHidden || !list.length) return null

  return (
    <div
      className={`${styles.carousel} fixed top-1/2 right-5 w-[124px] -translate-y-1/2`}
      style={{ zIndex: Z_INDEX.promoteTopic }}
      ref={carouselRef}
      {...interactionProps}
    >
      <button
        className="absolute top-0 right-0 flex size-8 translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-[#61b8c6] p-0 text-white shadow-[0_4px_4px_rgb(0_0_0/0.25)] [&_svg]:size-6"
        style={{ zIndex: Z_INDEX.promoteTopic + 1 }}
        type="button"
        aria-label="關閉推薦專題"
        onClick={() => setShouldShow(false)}
      >
        <CloseIcon />
      </button>
      <Swiper
        allowTouchMove={shouldLoop}
        className="[--swiper-wrapper-transition-timing-function:ease-in-out]"
        modules={[Pagination]}
        onSwiper={setSwiper}
        pagination={
          shouldLoop
            ? {
                clickable: true,
              }
            : false
        }
        slidesPerView={1}
        resistanceRatio={0}
        rewind={shouldLoop}
        speed={CAROUSEL_TRANSITION_MS}
      >
        {list.map((topic) => (
          <SwiperSlide key={topic.id}>
            <PromoteTopicItem topic={topic} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  )
}
