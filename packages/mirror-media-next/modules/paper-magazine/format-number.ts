/**
 * Returns a string representation of a number with commas as thousand separators.
 */
export const getNumberWithCommas = (num: number | string) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}
