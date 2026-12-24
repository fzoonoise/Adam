import type { CSSProperties, ReactNode } from 'react'

// Note: 'mobile+tablet' and 'desktop' were kept for compatibility with
// commonly used setups and the original pre-refactor configuration.
// 'mobile' and 'tablet' currently unused, reserved for potential future use

type DisplayAt = 'all' | 'mobile' | 'tablet' | 'mobile+tablet' | 'desktop'
const visibility = {
  all: 'block',
  mobile: 'block legacy-md:hidden',
  tablet: 'hidden legacy-md:block legacy-xl:hidden',
  'mobile+tablet': 'block legacy-xl:hidden',
  desktop: 'hidden legacy-xl:block',
} satisfies Record<DisplayAt, string>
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

function GPT_Placeholder({
  rwd = DEFAULT_SIZES,
  children,
  displayAt = 'all',
  shouldShowAd = true,
  isLogInProcessFinished = false,
}: VisibilityProps & { rwd?: typeof DEFAULT_SIZES; displayAt?: DisplayAt }) {
  const isSlotVisible = shouldShowAd || !isLogInProcessFinished
  return (
    <div
      className={`relative m-(--mobile-margin) min-h-(--mobile-h) min-w-(--mobile-w) legacy-md:m-(--tablet-margin) legacy-md:min-h-(--tablet-h) legacy-md:min-w-(--tablet-w) legacy-xl:m-(--desktop-margin) legacy-xl:min-h-(--desktop-h) legacy-xl:min-w-(--desktop-w) ${isSlotVisible ? visibility[displayAt] : 'hidden'}`}
      style={
        {
          '--mobile-w': rwd.mobile.width,
          '--mobile-h': rwd.mobile.height,
          '--mobile-margin': rwd.mobile.margin,
          '--tablet-w': rwd.tablet.width,
          '--tablet-h': rwd.tablet.height,
          '--tablet-margin': rwd.tablet.margin,
          '--desktop-w': rwd.desktop.width,
          '--desktop-h': rwd.desktop.height,
          '--desktop-margin': rwd.desktop.margin,
        } as CSSProperties
      }
    >
      {children}
    </div>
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
  return (
    <div
      className={`relative hidden legacy-xl:min-h-[600px] ${isSlotVisible ? 'legacy-xl:block' : ''}`}
    >
      {children}
    </div>
  )
}

export { GPT_Placeholder, GPT_Placeholder_Aside }
