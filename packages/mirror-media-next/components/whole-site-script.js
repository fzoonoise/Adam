import AvividScript from '@/modules/ads/avivid/avivid-script'
import GPTScript from '@/modules/ads/gpt/gpt-script'
import { useDisplayAd } from '@/modules/ads/use-display-ad'

import ComScoreScript from './comscore-script'
export default function WholeSiteScript() {
  const { shouldShowAd } = useDisplayAd()
  return (
    <>
      {shouldShowAd && <GPTScript />}
      {shouldShowAd && <AvividScript />}
      <ComScoreScript />
    </>
  )
}
