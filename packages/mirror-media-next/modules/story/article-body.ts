import type { RawDraftContentState } from 'draft-js'

/** Plain text for JSON-LD articleBody. */
export function extractArticleBody(
  draft: RawDraftContentState | null | undefined,
  maxLength = 5000
) {
  if (!draft || !Array.isArray(draft.blocks)) return undefined
  const text = draft.blocks?.map((block) => block.text).join('\n')
  return text.slice(0, maxLength)
}
