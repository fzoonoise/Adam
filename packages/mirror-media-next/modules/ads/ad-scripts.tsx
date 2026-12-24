import AvividScript from './avivid/avivid-script'
import GPTScript from './gpt/gpt-script'
import { useDisplayAd } from './use-display-ad'

export default function AdScripts() {
  const { shouldShowAd } = useDisplayAd()
  if (!shouldShowAd) return null

  return (
    <>
      <GPTScript />
      <AvividScript />
    </>
  )
}
