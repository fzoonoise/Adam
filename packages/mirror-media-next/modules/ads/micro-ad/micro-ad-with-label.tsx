import type { MicroAdType } from '../ad'

import MicroAd from './micro-ad'
import styles from './micro-ad-with-label.module.css'

const variant = {
  HOME: styles.home,
  LISTING: styles.listing,
  STORY: styles.story,
} satisfies Record<MicroAdType, string>

export default function MicroAdWithLabel({
  unitId,
  microAdType,
}: {
  unitId: string
  microAdType: MicroAdType
}) {
  return <MicroAd unitId={unitId} className={variant[microAdType]} />
}
