import { useEffect, useState } from 'react'

import { MISO_API_KEY } from '@/config/index.mjs'
import { useMembership } from '@/modules/membership/membership-context'

import MisoScript from './miso-script'

export default function MisoPageView({ productIds }: { productIds: string }) {
  const { isLogInProcessFinished, firebaseId } = useMembership()
  const [isMisoReady, setIsMisoReady] = useState(false)

  useEffect(() => {
    if (!isMisoReady) {
      return
    }

    // Wait for page to be fully rendered before executing miso code
    const misoWindow = window as Window & {
      MisoClient?: new (apiKey: string) => {
        context: { user_id?: string }
        api: {
          interactions: {
            upload: (data: {
              type: 'product_detail_page_view'
              product_ids: string[]
            }) => void
          }
        }
      }
      misocmd?: (() => void)[]
    }
    const executeMiso = () => {
      const uploadPageView = () => {
        const MisoClient = misoWindow.MisoClient
        if (!MisoClient) {
          return
        }

        const client = new MisoClient(MISO_API_KEY)
        if (isLogInProcessFinished) {
          if (firebaseId) {
            client.context.user_id = firebaseId
          }
          client.api.interactions.upload({
            type: 'product_detail_page_view',
            product_ids: [`mirrormedia_${productIds}`],
          })
        }
      }

      if (misoWindow.MisoClient) {
        uploadPageView()
        return
      }

      const misocmd = misoWindow.misocmd || (misoWindow.misocmd = [])
      misocmd.push(uploadPageView)
    }

    // Execute after page is fully loaded to avoid blocking TTFB
    if (document.readyState === 'complete') {
      // Page already loaded, execute immediately
      executeMiso()
    } else {
      // Wait for page to finish loading
      window.addEventListener('load', executeMiso, { once: true })
    }

    return () => {
      window.removeEventListener('load', executeMiso)
    }
  }, [firebaseId, isLogInProcessFinished, isMisoReady, productIds])

  return <MisoScript onReady={() => setIsMisoReady(true)} />
}
