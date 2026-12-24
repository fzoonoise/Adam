import 'styled-components'

declare module 'styled-components' {
  interface DefaultTheme {
    breakpoint: typeof import('@/styles/theme/media').breakpoint
  }
}
