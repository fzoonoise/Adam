import type { RawDraftContentState } from 'draft-js'

import type { Resized } from '@/apollo/fragments/photo'

/**
 * Convert the `text` content in `rawContentBlock` data (h2, h3, unstyled)
 * and combine the first 160 characters as a plain text description for `og-description`.
 */
export const convertDraftToText = (
  rawContentBlock?: RawDraftContentState | null
) => {
  if (
    rawContentBlock &&
    rawContentBlock?.blocks &&
    rawContentBlock.blocks.length > 0
  ) {
    const text = rawContentBlock.blocks.map((block) => block.text).join('')

    const ogDescription =
      text && text.length > 160
        ? text.trim().slice(0, 160) + '...'
        : text.trim()

    return ogDescription
  } else {
    return undefined
  }
}

/**
 * To get the URL link for `og-image`, sorted in ascending order based on file size.
 * Skip w480 to prevent image size minimum 200 x 200.
 * It's recommended for using images which is at least 1200 * 630 pixels on high resolution devices, so we use w1600 at first.
 * @see https://developers.facebook.com/docs/sharing/webmasters/images
 */
export const getResizedUrl = (
  resized?: Partial<Record<keyof Resized, string | null>> | null
) => {
  if (resized) {
    return resized?.w1600 || resized?.w2400 || resized?.original || undefined
  } else {
    return undefined
  }
}

/**
 * Return sections that are in `active` state and sorted.
 */
export const getActiveOrderSection = <
  T extends { state?: string | null } | null,
>(
  sections?: T[] | null,
  sectionsInInputOrder?: T[] | null
) => {
  /**
   * Because `sections` can be filtered by `where` in GraphQL based on whether `state` is active,
   * but `sectionsInInputOrder` doesn't have `where`.
   *
   * Need to filter state of `sectionsInInputOrder` to match the results of sections.
   */
  const activeSectionsOrder = Array.isArray(sectionsInInputOrder)
    ? sectionsInInputOrder.filter((section) => section?.state === 'active')
    : []

  /**
   * Although `sections` already filter `state` at GraphQL ,
   * for the sake of maintaining same logic between `sectionsInInputOrder` and `sections`,
   * filter `state` status of `sections` again.
   * */
  const activeSections = Array.isArray(sections)
    ? sections.filter((section) => section?.state === 'active')
    : []

  if (activeSectionsOrder.length > 0) {
    return activeSectionsOrder
  } else if (activeSections.length > 0) {
    return activeSections
  } else {
    return []
  }
}

/**
 * Return categories that are in `active` state and sorted.
 */
export const getActiveOrderCategory = <T extends { state?: string | null }>(
  categories?: T[] | null,
  categoriesInInputOrder?: T[] | null
) => {
  /**
   * Because `categories` can be filtered by `where` in GraphQL based on whether `state` is active,
   * but `categoriesInInputOrder` doesn't have `where`.
   *
   * Need to filter state of `categoriesInInputOrder` to match the results of categories.
   */
  const activeCategoriesOrder = Array.isArray(categoriesInInputOrder)
    ? categoriesInInputOrder.filter((category) => category.state === 'active')
    : []

  /**
   * Although `categories` already filter `state` at GraphQL ,
   * for the sake of maintaining same logic between `categoriesInInputOrder` and `categories`,
   * filter `state` status of `categories` again.
   * */
  const activeCategories = Array.isArray(categories)
    ? categories.filter((category) => category.state === 'active')
    : []

  if (activeCategoriesOrder.length > 0) {
    return activeCategoriesOrder
  } else if (activeCategories.length > 0) {
    return activeCategories
  } else {
    return []
  }
}

/**
 * True when `asPath` has any `utm_*`, `fb_*` or `fbclid` query param.
 */
export const hasUtmOrFbParamsInAsPath = (asPath: string) => {
  if (!asPath || typeof asPath !== 'string') return false
  try {
    const urlObject = new URL(
      asPath,
      'https://www.google.com' /** sample base; same as getLoginHref */
    )

    for (const key of urlObject.searchParams.keys()) {
      const lowerKey = key.toLowerCase()
      if (
        lowerKey.startsWith('utm_') ||
        lowerKey.startsWith('fb_') ||
        lowerKey.startsWith('fbclid')
      )
        return true
    }
    return false
  } catch {
    return false
  }
}
