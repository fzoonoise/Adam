/**
 * array of categories with the slug 'wine' or 'wine1'.
 */
export const getCategoryOfWineSlug = <T extends { slug?: string | null }>(
  categories?: T[] | null
) => {
  if (Array.isArray(categories)) {
    return categories.filter(
      (category) => category.slug === 'wine' || category.slug === 'wine1'
    )
  }
  return []
}
