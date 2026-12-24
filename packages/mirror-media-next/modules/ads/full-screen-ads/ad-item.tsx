import { useState } from 'react'

import { Z_INDEX } from '@/constants'

export type FullScreenAdStyle = 'default' | 'bottom' | 'modified' | 'unset'
const wrappers = {
  default: 'inset-0 items-center justify-center overflow-hidden bg-black/70',
  bottom: 'inset-x-0 bottom-0 items-center justify-center overflow-hidden',
  modified: 'top-0 right-0 bottom-0',
  unset: 'top-0 invisible pointer-events-none',
} satisfies Record<FullScreenAdStyle, string>
const items = {
  default: 'relative h-[480px] w-[320px]',
  bottom: 'relative h-[180px]',
  modified: '',
  unset: '',
} satisfies Record<FullScreenAdStyle, string>
export default function FullScreenAdItem({
  fullScreenAdStyle = 'unset',
  isAdFirstClosedBtnVisible = false,
  children,
}: {
  children: React.ReactElement
  fullScreenAdStyle: FullScreenAdStyle
  isAdFirstClosedBtnVisible?: boolean
}) {
  const shouldShowCloseButton =
    isAdFirstClosedBtnVisible &&
    (fullScreenAdStyle === 'default' || fullScreenAdStyle === 'bottom')
  const [isEnabled, setIsEnabled] = useState(true)
  const closeFullAd = () => {
    setIsEnabled(false)
  }
  return (
    <>
      {isEnabled && (
        <div
          className={`fixed flex legacy-xl:hidden ${wrappers[fullScreenAdStyle]}`}
          style={{ zIndex: Z_INDEX.top }}
        >
          <div className={`ad-item ${items[fullScreenAdStyle]}`}>
            {children}
            {shouldShowCloseButton && (
              <button
                type="button"
                className="absolute top-[5px] right-[5px] size-8 border-2 border-solid border-white/90 bg-[#d3d3d3] p-[5px] shadow-[2px_2px_5px_#d3d3d3] before:absolute before:inset-x-0 before:top-[12.5px] before:h-0.5 before:rotate-45 before:rounded-[2px] before:bg-white after:absolute after:inset-x-0 after:top-[12.5px] after:h-0.5 after:-rotate-45 after:rounded-[2px] after:bg-white"
                aria-label="close-advertisement"
                onClick={closeFullAd}
              />
            )}
          </div>
        </div>
      )}
    </>
  )
}
