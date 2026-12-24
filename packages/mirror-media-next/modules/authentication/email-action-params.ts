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
