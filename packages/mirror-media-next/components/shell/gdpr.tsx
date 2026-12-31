import { useEffect, useState } from 'react'

import { Button } from '@/components/ui'
import { Z_INDEX } from '@/constants'
import useFirstScrollDetector from '@/hooks/use-first-scroll-detector'
import {
  getStorageItem,
  isStorageAvailable,
  setStorageItem,
} from '@/utils/safe-storage'

export default function GDPRNotification() {
  const [showNotification, setShowNotification] = useState(false)
  const hasScrolled = useFirstScrollDetector()

  useEffect(() => {
    /*
      Reading `window.localStorage` can throw a SecurityError on the property
      access itself. Without it the agreement can never be recorded, so hide the
      notification instead of showing a button that remembers nothing.
     */
    if (!isStorageAvailable()) {
      return
    }

    const gdprSeen = getStorageItem('mirrormedia-gdprSeen')

    if (!gdprSeen) {
      setShowNotification(true)
    }
  }, [])

  const handleAgree = () => {
    setShowNotification(false)
    setStorageItem('mirrormedia-gdprSeen', 'true')
  }

  return (
    hasScrolled && (
      <div
        className="relative text-white"
        style={{ zIndex: Z_INDEX.coverHeader }}
      >
        {showNotification && (
          <div className="gdpr-notification fixed bottom-0 left-0 flex w-full flex-col items-center rounded-[4px] bg-mm-base-500 px-4 pt-3 pb-5 text-[14px] leading-[1.8] shadow-[0_4px_4px_rgb(0_0_0/0.25)] md:flex-row md:px-9 md:py-5 md:text-[16px] legacy-xl:px-[100px] legacy-xl:py-7">
            <div className="md:w-[90%]">
              本網站使用相關技術提供更好的閱讀體驗，同時尊重使用者隱私，若您瀏覽此網站，即代表您同意我們使用第三方
              Cookie。若欲了解更多相關資訊，點這裡瞭解
              <a
                className="ml-2 text-[#ffa011] underline decoration-[0.7px] underline-offset-[3.5px]"
                href="https://www.mirrormedia.mg/story/privacy/"
              >
                隱私權聲明
              </a>
              。
            </div>
            <Button
              type="button"
              variant="ghost"
              className="mt-[18px] h-[33px] w-[83px] shrink rounded-[4px] border-0 bg-white px-0 py-1 font-[family-name:inherit] text-[14px] font-black text-mm-base-500 hover:bg-[#d8d8d8] hover:duration-300 hover:ease-in-out focus-visible:outline-white md:mt-0 md:ml-[19px] md:h-14 md:w-[127px] md:py-2.5 md:text-[20px] legacy-xl:ml-[27px]"
              onClick={handleAgree}
            >
              我同意
            </Button>
          </div>
        )}
      </div>
    )
  )
}
