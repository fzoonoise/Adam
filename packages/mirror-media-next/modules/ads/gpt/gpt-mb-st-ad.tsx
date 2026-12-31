import useFirstScrollDetector from '@/hooks/use-first-scroll-detector'

import GPTAd from './gpt-ad'

export default function GPTMbStAd({
  pageKey,
  className,
}: {
  pageKey?: string
  className?: string
}) {
  const hasScrolled = useFirstScrollDetector()

  return (
    hasScrolled && (
      <GPTAd pageKey={pageKey} adKey="MB_ST" className={className} />
    )
  )
}
