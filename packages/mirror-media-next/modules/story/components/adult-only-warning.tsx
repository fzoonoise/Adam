import { useEffect, useRef, useState } from 'react'
import { disableBodyScroll, enableBodyScroll } from 'body-scroll-lock'

import { Button, Link } from '@/components/ui'
import { Z_INDEX } from '@/constants'

export default function AdultOnlyWarning({ isAdult }: { isAdult: boolean }) {
  const [isAgreed, setIsAgreed] = useState(false)
  const shouldShowAdultWarning = isAdult && !isAgreed
  const warningRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const warning = warningRef.current
    if (!warning || !shouldShowAdultWarning) return
    disableBodyScroll(warning)
    return () => enableBodyScroll(warning)
  }, [shouldShowAdultWarning])

  if (!shouldShowAdultWarning) return null

  return (
    <div
      ref={warningRef}
      id="adult-only-warning"
      className="fixed inset-0 flex items-center justify-center bg-black/90"
      style={{ zIndex: Z_INDEX.top }}
    >
      <div className="w-[90%] max-w-[500px] rounded-[10px] bg-[#fafafa] p-5 md:p-[30px]">
        <h2 className="border-b border-[#d9d9d9] pb-5 text-center text-[26px] leading-normal text-[#34495e]">
          您即將進入之內容
          <br />
          需滿十八歲方可瀏覽
        </h2>
        <p className="my-[25px] text-justify text-base leading-normal text-[#333]">
          根據「電腦網路內容分級處理辦法」第六條第三款規定，本網站已於各限制級網頁依照台灣網站分級推廣基金會之規定標示。若您尚未年滿十八歲，請點選離開。若您已滿十八歲，亦不可將本區之內容派發、傳閱、出售、出租、交給或借予年齡未滿18歲的人士瀏覽，或將本網站內容向該人士出示、播放或放映。
        </p>
        <div className="flex items-center justify-center gap-x-4 md:justify-end">
          <Button
            type="button"
            className="h-auto rounded-[5px] border-0 bg-[#1087a8] px-[18px] py-2.5 text-sm font-normal text-white hover:bg-[#0e7ea0]"
            onClick={() => setIsAgreed(true)}
          >
            是，我已年滿十八歲
          </Button>
          <Link
            href="/"
            variant="plain"
            className="inline-block rounded-[5px] border border-[#c1c2c5] bg-white px-[18px] py-2.5 text-sm hover:no-underline"
          >
            離開
          </Link>
        </div>
      </div>
    </div>
  )
}
