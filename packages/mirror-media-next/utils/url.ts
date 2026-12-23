import { SITE_URL } from '@/config/index.mjs'

/**
 * Get path of article base on different article style, and whether is external article.
 */
export const getArticleHref = (
  slug: string,
  style: string | null | undefined,
  partner: object | '' | null | undefined
) => {
  if (partner) {
    return `/external/${slug}/`
  }
  if (style === 'campaign') {
    return `/campaigns/${slug}`
  } else if (style === 'projects') {
    return `/projects/${slug}/`
  }
  return `/story/${slug}/`
}

/**
 * Links from the CMS or from constants are hard-coded to the production
 * domain regardless of which environment is currently serving the page, so
 * this checks against the `mirrormedia.mg` domain family (not just the
 * env-varying `SITE_URL`, which would otherwise misclassify production links
 * as external when viewed on dev/staging). `SITE_URL` is also checked so
 * relative paths and same-origin absolute urls resolve correctly for the
 * current environment (e.g. a `localhost` link while running `pnpm dev`).
 */
export const isInternalUrl = (url: string) => {
  try {
    const { hostname } = new URL(url, `https://${SITE_URL}`)
    return (
      hostname === SITE_URL ||
      hostname === 'mirrormedia.mg' ||
      hostname.endsWith('.mirrormedia.mg')
    )
  } catch {
    return false
  }
}

/**
 * Whether a link points at the current site's host, for deciding `target`:
 * any other host, including other `mirrormedia.mg` subdomains, opens in a new
 * tab. `rel` still uses `isInternalUrl`, so subdomains keep the referrer.
 */
export const isSiteUrl = (url: string) => {
  try {
    return new URL(url, `https://${SITE_URL}`).hostname === SITE_URL
  } catch {
    return false
  }
}
