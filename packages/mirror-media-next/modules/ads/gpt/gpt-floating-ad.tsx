import { useCallback, useState } from 'react'

import { Z_INDEX } from '@/constants/index'
import SvgCloseIcon from '@/public/images-next/close-black.svg'

import GPTAd from './gpt-ad'

export default function GPTFloatingAd({ pageKey }: { pageKey?: string }) {
  const [shouldShowAdPcFloating, setShouldShowAdPcFloating] = useState(true)
  const [showBtn, setShowBtn] = useState(false)

  const handleRenderEndedAdPcFloating = useCallback(
    (event: googletag.events.SlotRenderEndedEvent) => {
      const isEmpty = event?.isEmpty
      if (isEmpty) {
        setShouldShowAdPcFloating(false)
      } else {
        setShowBtn(true)
      }
    },
    []
  )

  return (
    <div
      className="hidden legacy-xl:fixed legacy-xl:top-[175px] legacy-xl:right-[15px] legacy-xl:block"
      style={{ zIndex: Z_INDEX.top }}
    >
      {shouldShowAdPcFloating && (
        <GPTAd
          pageKey={pageKey}
          adKey="PC_FLOATING"
          onSlotRenderEnded={handleRenderEndedAdPcFloating}
        />
      )}
      {showBtn && (
        <button
          className="close-button absolute -top-[12.5px] -right-[12.5px] h-auto w-[25px] cursor-pointer select-none"
          aria-label="關閉浮動廣告"
          onClick={() => setShouldShowAdPcFloating(false)}
        >
          <SvgCloseIcon />
        </button>
      )}
    </div>
  )
}
