import type { ParsedUrlQuery } from 'node:querystring'

export const getSearchParamFromApiKeyUrl = (
  query: ParsedUrlQuery,
  key: string
) => {
  if (key in query) {
    return query[key]
  }

  const apiKeyUrl = Object.keys(query).find((key) => key.includes('apiKey'))
  return new URLSearchParams(apiKeyUrl).get(key)
}

/**
 * Verify email input
 */
export const isValidEmail = (email: string) => {
  const regex =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
  return regex.test(email)
}

/**
 * Verify if the email is a company email
 */
export const isCompanyEmail = (email: string) => {
  const validSuffixes = [
    '@mnews.com.tw',
    '@mnews.tw',
    '@mirrormedia.mg',
    '@mirrorfiction.com',
    '@mirrordaily.news',
  ]
  return validSuffixes.some((suffix) => email.endsWith(suffix))
}
