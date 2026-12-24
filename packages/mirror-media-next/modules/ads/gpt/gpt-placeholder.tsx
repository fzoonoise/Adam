import type { ReactNode } from 'react'
import styled, { css, type DefaultTheme } from 'styled-components'

// Note: 'mobile+tablet' and 'desktop' were kept for compatibility with
// commonly used setups and the original pre-refactor configuration.
// 'mobile' and 'tablet' currently unused, reserved for potential future use

type DisplayAt = 'all' | 'mobile' | 'tablet' | 'mobile+tablet' | 'desktop'
type PlaceholderStyleProps = {
  $rwd: typeof DEFAULT_SIZES
  $displayAt: DisplayAt
  $visible: boolean
}
type VisibilityProps = {
  children: ReactNode
  shouldShowAd?: boolean
  isLogInProcessFinished?: boolean
}
const DEFAULT_SIZES = {
  mobile: {
    width: '300px',
    height: '250px',
    margin: '20px auto 0px',
  },
  tablet: {
    width: '300px',
    height: '250px',
    margin: '20px auto 0px',
  },
  desktop: {
    width: '970px',
    height: '250px',
    margin: '20px auto 0px',
  },
}

/**
 * Build display CSS by displayAt.
 */
const displayByBreakpoint = (
  styleProps: PlaceholderStyleProps & { theme: DefaultTheme }
) => {
  const { $displayAt, $visible, theme } = styleProps
  if (!$visible) {
    return css`
      display: none;
    `
  }

  switch ($displayAt) {
    case 'mobile': // currently unused, reserved for future use
      return css`
        display: block;
        ${theme.breakpoint.md} {
          display: none;
        }
        ${theme.breakpoint.xl} {
          display: none;
        }
      `
    case 'tablet': // currently unused, reserved for future use
      return css`
        display: none;
        ${theme.breakpoint.md} {
          display: block;
        }
        ${theme.breakpoint.xl} {
          display: none;
        }
      `
    case 'mobile+tablet': // common usage & legacy settings
      return css`
        display: block;
        ${theme.breakpoint.xl} {
          display: none;
        }
      `
    case 'desktop': // common usage & legacy settings
      return css`
        display: none;
        ${theme.breakpoint.xl} {
          display: block;
        }
      `
    default: // covers 'all' and unexpected values
      return css`
        display: block;
      `
  }
}

const Container = styled.div<PlaceholderStyleProps>(
  (styleProps) => css`
    position: relative;
    min-width: ${styleProps.$rwd.mobile.width};
    min-height: ${styleProps.$rwd.mobile.height};
    margin: ${styleProps.$rwd.mobile.margin};

    ${styleProps.theme.breakpoint.md} {
      min-width: ${styleProps.$rwd.tablet.width};
      min-height: ${styleProps.$rwd.tablet.height};
      margin: ${styleProps.$rwd.tablet.margin};
    }

    ${styleProps.theme.breakpoint.xl} {
      min-width: ${styleProps.$rwd.desktop.width};
      min-height: ${styleProps.$rwd.desktop.height};
      margin: ${styleProps.$rwd.desktop.margin};
    }

    ${displayByBreakpoint(styleProps)}
  `
)

const ContainerAside = styled.div<{ $visible: boolean }>(
  (styleProps) => css`
    display: none;
    position: relative;
    ${styleProps.theme.breakpoint.xl} {
      min-height: 600px;
      display: ${styleProps.$visible ? 'block' : 'none'};
    }
  `
)

function GPT_Placeholder({
  rwd = DEFAULT_SIZES,
  children,
  displayAt = 'all',
  shouldShowAd = true,
  isLogInProcessFinished = false,
}: VisibilityProps & { rwd?: typeof DEFAULT_SIZES; displayAt?: DisplayAt }) {
  const isSlotVisible = shouldShowAd || !isLogInProcessFinished
  return (
    // Using $ as a prefix makes this prop transient (available since styled-components v5.1)
    // $rwd will be used in styled-components but not passed to DOM
    // https://styled-components.com/docs/api#transient-props
    <Container $rwd={rwd} $displayAt={displayAt} $visible={isSlotVisible}>
      {children}
    </Container>
  )
}

/**
 * Aside Placeholder
 */
function GPT_Placeholder_Aside({
  children,
  shouldShowAd = true,
  isLogInProcessFinished = false,
}: VisibilityProps) {
  const isSlotVisible = shouldShowAd || !isLogInProcessFinished
  return <ContainerAside $visible={isSlotVisible}>{children}</ContainerAside>
}

export { GPT_Placeholder, GPT_Placeholder_Aside }
