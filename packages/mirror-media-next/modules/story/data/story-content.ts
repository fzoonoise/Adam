import type { RawDraftContentState } from 'draft-js'
import { z } from 'zod'

import { monitorZodSafeParse } from '../../../utils/zod-monitor.ts'
import type { FaqsAlgo } from '../story-types'

// GraphQL's `Json` scalar maps to unknown in codegen.ts. Narrow brief and
// content to RawDraftContentState while preserving custom CMS fields.
const draftSchema = z
  .object({
    blocks: z.array(z.unknown()),
    // The old reader also accepted indexed arrays. Normalize both forms by key.
    entityMap: z.union([
      z.record(z.string(), z.unknown()),
      z.array(z.unknown()),
    ]),
  })
  .passthrough()

const rangeSchema = z.object({
  offset: z.number().int().nonnegative(),
  length: z.number().int().nonnegative(),
})

// Draft.js looks up entity references by property key, so '0' and 0 both work.
const entityKeySchema = z
  .union([
    z.number(),
    z
      .string()
      .regex(/^(0|[1-9]\d*)$/)
      .transform(Number),
  ])
  .pipe(z.number().int())

type InlineStyle =
  RawDraftContentState['blocks'][number]['inlineStyleRanges'][number]['style']
const blockSchema = z
  .object({
    key: z.string().nullish(),
    text: z.string(),
    type: z
      .string()
      .nullish()
      .transform((type) => type || 'unstyled'),
    // Broken formatting must not remove the paragraph or its valid ranges.
    depth: z.number().int().nonnegative().catch(0),
    entityRanges: z
      .array(
        rangeSchema.extend({ key: entityKeySchema }).nullable().catch(null)
      )
      .catch([])
      .transform((ranges) => ranges.filter((range) => range !== null)),
    inlineStyleRanges: z
      .array(
        rangeSchema
          .extend({
            // Draft's built-in union omits CMS-defined style names.
            style: z.custom<InlineStyle>((style) => typeof style === 'string'),
          })
          .nullable()
          .catch(null)
      )
      .catch([])
      .transform((ranges) => ranges.filter((range) => range !== null)),
    data: z.record(z.string(), z.unknown()).catch({}),
  })
  .passthrough()

const entitySchema = z
  .object({
    type: z.string(),
    mutability: z
      .string()
      .toUpperCase()
      .pipe(z.enum(['IMMUTABLE', 'MUTABLE', 'SEGMENTED'])),
    data: z
      .record(z.string(), z.unknown())
      .nullish()
      .transform((data) => data ?? {}),
  })
  .passthrough()

export function toDraftContentState(
  value: unknown,
  field: 'brief' | 'content'
): RawDraftContentState {
  const boundary = `graphql:story:${field}`
  if (value == null || value === 'DbNull') return { blocks: [], entityMap: {} }
  const result = monitorZodSafeParse(draftSchema, value, {
    boundary,
    schemaName: 'draftSchema',
  })
  if (!result.success) return { blocks: [], entityMap: {} }

  const entityMap: RawDraftContentState['entityMap'] = {}
  for (const [key, item] of Object.entries(result.data.entityMap)) {
    const entity = monitorZodSafeParse(entitySchema, item, {
      boundary,
      schemaName: 'entitySchema',
    })
    if (entity.success) entityMap[key] = entity.data
  }
  const keys = new Set<string>()
  const parsed = result.data.blocks.flatMap((item, index) => {
    const block = monitorZodSafeParse(blockSchema, item, {
      boundary,
      schemaName: 'blockSchema',
    })
    if (!block.success) return []
    // Dangling references must not invalidate the remaining text or media.
    block.data.entityRanges = block.data.entityRanges.filter(({ key }) =>
      Object.hasOwn(entityMap, key)
    )
    if (block.data.key) keys.add(block.data.key)
    return [{ data: block.data, index }]
  })

  // A fallback must not overwrite a later block with the same key in Draft.js.
  const blocks = parsed.map(({ data, index }) => {
    let key = data.key
    if (!key) {
      key = `legacy-${index}`
      while (keys.has(key)) key += '-'
    }
    return { ...data, key }
  })
  return { ...result.data, blocks, entityMap }
}

// `faqs_algo` is `null` whenever a post has no auto-generated FAQ (most
// posts), so unlike `brief`/`content` there's no meaningful empty default to
// fall back to — an unrecognized shape is treated the same as "no FAQ".
const faqListSchema = z.object({
  generated_at: z.string(),
  faqs: z.array(z.unknown()),
})
const faqSchema = z.object({
  question: z.string(),
  answer: z.string(),
  score: z.number().optional(),
})

export function toFaqsAlgo(value: unknown): FaqsAlgo | null {
  if (value == null || value === 'DbNull') return null
  const boundary = 'graphql:story:faqs_algo'
  const result = monitorZodSafeParse(faqListSchema, value, {
    boundary,
    schemaName: 'faqListSchema',
  })
  if (!result.success) return null
  const faqs = result.data.faqs.flatMap((item) => {
    const faq = monitorZodSafeParse(faqSchema, item, {
      boundary,
      schemaName: 'faqSchema',
    })
    return faq.success ? [faq.data] : []
  })
  return { generated_at: result.data.generated_at, faqs }
}
