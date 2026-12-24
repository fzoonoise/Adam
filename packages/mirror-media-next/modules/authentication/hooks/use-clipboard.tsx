import { useRef, useState } from 'react'

import { Z_INDEX } from '@/constants'

export default function useClipboard() {
  const allowToWrite = useRef(true)
  const [shouldShowMessage, setShouldShowMessage] = useState(false)

  const write = (url: string) => {
    if (allowToWrite.current === false) return

    if (window.navigator.clipboard) {
      allowToWrite.current = false

      /**
       * Since `window.navigator.clipboard` is only available in https protocol,
       * we add optional chaining to hide error when developing in http protocol, such as `http://localhost:3000`
       * Must to know that this is a work-around solution, not solved problem of unable copy in http protocol.
       */
      window.navigator.clipboard?.writeText(url)

      setShouldShowMessage(true)
      const timeout = setTimeout(() => {
        setShouldShowMessage(false)
        allowToWrite.current = true
        clearTimeout(timeout)
      }, 3000)
    }
  }

  const getPopup = (text = '已複製連結') => {
    return (
      <div
        className={`fixed top-10 left-[calc((100vw-100px)/2)] mx-auto w-[100px] rounded-[40px] bg-black/87 px-3 py-1 text-center text-[14px] leading-[2] font-medium text-white transition-all duration-300 ease-in ${shouldShowMessage ? 'visible opacity-100' : 'invisible opacity-0'}`}
        style={{ zIndex: Z_INDEX.coverHeader }}
      >
        {text}
      </div>
    )
  }

  return {
    write,
    shouldShowMessage,
    setShouldShowMessage,
    getPopup,
  }
}
