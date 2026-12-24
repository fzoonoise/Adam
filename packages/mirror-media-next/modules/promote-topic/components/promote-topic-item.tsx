import CustomImage from '@readr-media/react-image'

import { DEFAULT_OG_IMAGE_URL } from '@/constants'

import type { PromoteTopicData } from '../fetch-promote-topics'

type PromoteTopicItemProps = {
  topic: PromoteTopicData
}

export default function PromoteTopicItem({ topic }: PromoteTopicItemProps) {
  const images = topic.heroImage.resized ?? {}
  const imagesWebP = topic.heroImage.resizedWebp ?? null

  return (
    <a className="block w-full bg-mm-base-500" href={`/topic/${topic.slug}`}>
      <div className="relative h-[120px] w-full bg-[#d8d8d8] [&_img]:size-full [&_img]:object-cover [&_picture]:size-full">
        <CustomImage
          images={images}
          imagesWebP={imagesWebP}
          loadingImage="/images-next/loading.gif"
          defaultImage={DEFAULT_OG_IMAGE_URL}
          rwd={{
            mobile: '124px',
            tablet: '124px',
            desktop: '124px',
            default: '124px',
          }}
          alt={`推廣專題-${topic.name}`}
        />
      </div>
      <div className="flex h-[76px] items-center justify-center px-2.5 pt-2.5 pb-5 text-center text-white">
        <p className="m-0 line-clamp-2 w-full text-center text-[16px] leading-[23px] font-medium">
          {topic.name}
        </p>
      </div>
    </a>
  )
}
