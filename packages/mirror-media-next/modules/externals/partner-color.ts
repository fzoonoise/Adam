import type { PartnerLike } from '@/modules/external/partner-label'

export function getExternalPartnerColor(partner: PartnerLike) {
  if (!partner || !partner.slug) {
    return undefined
  }

  // Match the News or Life label selected by getPartnerLabel.
  if (partner.showOnIndex) {
    return '#61B8C6'
  } else {
    return '#2ECDA7'
  }
}
