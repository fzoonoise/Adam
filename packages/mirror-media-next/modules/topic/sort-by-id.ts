/**
 * Sorts an array of objects based on the order of ids in another array of objects.
 */
export const sortArrayWithOtherArrayId = <T extends { id: unknown }>(
  arrayNeedToSort: T[],
  arraySortReference: { id: unknown }[]
) => {
  const sortedArray = arrayNeedToSort.slice().sort((a, b) => {
    const aIndex = arraySortReference.findIndex((x) => x.id === a.id)
    const bIndex = arraySortReference.findIndex((x) => x.id === b.id)
    return aIndex - bIndex
  })
  return sortedArray
}
