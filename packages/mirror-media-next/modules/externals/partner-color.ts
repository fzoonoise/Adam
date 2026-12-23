import type { PartnerLike } from '@/modules/external/section-title'
import { theme } from '@/styles/theme'

export function getExternalPartnerColor(partner: PartnerLike) {
  if (!partner || !partner.slug) {
    return undefined
  }

  // Match the News or Life label selected by getExternalSectionTitle.
  if (partner.showOnIndex) {
    return theme.color.sectionsColor.news
  } else {
    return theme.color.sectionsColor.life
  }
}
