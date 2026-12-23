export type PartnerLike = {
  slug?: string | null
  showOnIndex?: boolean | null
} | null

export function getExternalSectionTitle(partner: PartnerLike) {
  if (!partner || !partner.slug) {
    return undefined
  }

  // Partner-specific rule: homepage visibility determines the News or Life label.
  if (partner.showOnIndex) {
    return '時事'
  } else {
    return '生活'
  }
}
