/**
 * 每個尺寸都可能是 null，但 `@readr-media/react-image` 的 `images` 只收 string，
 * 所以沒有 url 的尺寸在這裡濾掉。靜態 JSON 還會用空字串表示沒有那個尺寸。
 */
export function toImageSet(
  sizes?: Record<string, string | null | undefined> | null
): Record<string, string> | null {
  if (!sizes) {
    return null
  }
  return Object.fromEntries(
    Object.entries(sizes).filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === 'string' && entry[1] !== ''
    )
  )
}
