import { z } from 'zod'

import { toImageSet } from '../image.ts'

// A CMS post may have null fields, but a clickable article needs both.
// Normalize the URL segment without rewriting the editor's title.
export const articleLinkSchema = z.object({
  slug: z.string().trim().min(1),
  title: z.string().refine((value) => value.trim().length > 0),
})

export const articleDateSchema = z
  .string()
  .trim()
  .nullish()
  .transform((date) =>
    date && Number.isFinite(Date.parse(date)) ? date : null
  )
  .catch(null)

const articleImageSizesSchema = z
  .record(z.string(), z.string().trim().nullish().catch(null))
  .nullish()
  .transform(toImageSet)
  .catch(null)

export const articleImageSchema = z
  .object({
    resized: articleImageSizesSchema,
    resizedWebp: articleImageSizesSchema,
  })
  .nullish()
  .catch(null)
