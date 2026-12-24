const WINE_TOPIC_SLUGS = [
  '5c25f9e3315ec51000903a82',
  '5d22bb9fe311f3925c49396c',
  '5a4d8e60160ac91000294611',
  '5ff7d152127ff40f00d7125c',
  '61d6ade96fef6b0f00f8407e',
  '63b7907e7d893f1a00f1ddb1',
  'thebalvenie2023',
  'wine2024',
  'rsroyalsalute2024',
] as const

export function isWineTopic(slug: string) {
  return WINE_TOPIC_SLUGS.some((wineSlug) => wineSlug === slug)
}
