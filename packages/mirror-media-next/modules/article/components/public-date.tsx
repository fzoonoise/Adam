import type { HTMLAttributes } from 'react'

import { Typography } from '@/components/ui'
import { transformTimeDataIntoSlashFormat } from '@/utils/time'

import type { ArticleDates } from '../article-types'

type Props = ArticleDates & HTMLAttributes<HTMLDivElement>

export function PublicDate({ publishedDate, updatedAt, ...props }: Props) {
  if (publishedDate) {
    const publishedDateStr = transformTimeDataIntoSlashFormat(publishedDate)

    if (updatedAt) {
      const updatedAtStr = transformTimeDataIntoSlashFormat(updatedAt)

      return (
        <div {...props}>
          <Typography
            as="time"
            variant="caption-l"
            className="text-[#a1a1a1]"
            dateTime={publishedDate}
          >
            {publishedDateStr}
          </Typography>
          <span className="ml-2">
            <Typography className="text-[#a1a1a1]" variant="caption-l">
              最後更新{' '}
            </Typography>
            <Typography
              as="time"
              className="text-[#a1a1a1]"
              variant="caption-l"
              dateTime={updatedAt}
            >
              {updatedAtStr}
            </Typography>
          </span>
        </div>
      )
    }

    return (
      <div {...props}>
        <time dateTime={publishedDate}>{publishedDateStr}</time>
      </div>
    )
  }

  return null
}
