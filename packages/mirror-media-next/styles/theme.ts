const mediaSize = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1440,
}

const breakpoint = {
  xs: `@media (min-width: ${mediaSize.xs}px)`,
  sm: `@media (min-width: ${mediaSize.sm}px)`,
  md: `@media (min-width: ${mediaSize.md}px)`,
  lg: `@media (min-width: ${mediaSize.lg}px)`,
  xl: `@media (min-width: ${mediaSize.xl}px)`,
  xxl: `@media (min-width: ${mediaSize.xxl}px)`,
}

// Read by @mirrormedia/lilith-draft-renderer, not by code in this repo.
// Without `breakpoint.md`, stories with audio or a slideshow return a 500, and
// opening an annotation breaks the page. Type checks and builds do not catch it.
export const theme = { breakpoint }
