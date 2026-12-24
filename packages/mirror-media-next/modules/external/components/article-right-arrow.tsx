import Image from 'next/image'
import Link from 'next/link'

import { Z_INDEX } from '@/constants'

const rightArrow = '/images-next/right-arrow.svg'

export default function ArticleRightArrow({
  relateds = [],
}: {
  relateds?: { url: string }[]
}) {
  const firstRelated = relateds[0]

  if (!firstRelated?.url) {
    return null
  }

  return (
    <Link href={firstRelated.url} className="block md:hidden">
      <div
        className="fixed right-0 bottom-1/4 p-4"
        style={{ zIndex: Z_INDEX.articleRightArrow }}
      >
        <Image
          src={rightArrow}
          width={24}
          height={24}
          alt="點按看下一則延伸閱讀文章"
        />
      </div>
    </Link>
  )
}
