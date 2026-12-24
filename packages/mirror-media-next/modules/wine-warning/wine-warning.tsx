import Image from 'next/image'

import { Z_INDEX } from '@/constants'

import { getCategoryOfWineSlug } from './wine-category'

export default function WineWarning({
  categories = [],
}: {
  categories?: { slug?: string | null }[]
}) {
  const categoryOfWineSlug = getCategoryOfWineSlug(categories)

  const wineWarningJsx =
    categoryOfWineSlug.length > 0 ? (
      <div
        className="fixed bottom-0 left-0 flex h-[10vh] w-full items-center justify-between bg-black px-[6px] text-[20px] leading-[50px] font-light tracking-[-2px] text-white min-[320px]:px-[14px] min-[320px]:text-[25px] min-[576px]:px-5 min-[576px]:text-[40px] min-[768px]:px-10 min-[1200px]:px-[90px] min-[1200px]:text-[50px]"
        style={{ zIndex: Z_INDEX.coverContent }}
      >
        <span>禁</span>
        <span>止</span>
        <span>酒</span>
        <span>駕</span>
        <Image
          className="size-[27.78px] legacy-sm:size-[50px]"
          src={'/images-next/wine-warning-icon.png'}
          width={50}
          height={50}
          alt="wine-warning-icon"
        />
        <span>未</span>
        <span>滿</span>
        <span>十</span>
        <span>八</span>
        <span>歲</span>
        <span>禁</span>
        <span>止</span>
        <span>飲</span>
        <span>酒</span>
      </div>
    ) : null

  return <>{wineWarningJsx}</>
}
