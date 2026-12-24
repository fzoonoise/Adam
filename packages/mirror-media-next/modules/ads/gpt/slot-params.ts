import { GPT_MODE } from '@/config/index.mjs'
import { SECTION_IDS } from '@/constants'
import { GPT_AD_NETWORK, GPT_UNITS } from '@/modules/ads/ad-units'
import { mediaSize } from '@/modules/ads/media'

/**
 * Generate the width of the ad's wrapper div.
 * For GPT ads, there will be three types of adSize 'fixed', 'multi', 'fluid'.
 * Since we only use 'multi' type (ex: [[300, 250], [1, 1]]),
 * the adWidth caculation will use 'multi' type caclulatin directly.
 * backup for AdSize type detection: https://github.com/mirror-media/mirror-media-nuxt/blob/0b0a82ed372b1a9e50827dff857eae4a1df3427c/plugins/gpt-ad/util.js#L1-L37
 * backup for AdWidth caculation: https://github.com/mirror-media/mirror-media-nuxt/blob/0b0a82ed372b1a9e50827dff857eae4a1df3427c/plugins/gpt-ad/index.vue#L56-L74
 */
export function getAdWidth(adSize: googletag.SingleSizeArray[] | undefined) {
  const widthMax = adSize?.reduce((acc, curr) => Math.max(curr[0], acc), 0)
  return widthMax ? `${widthMax}px` : '0px'
}

function getDevice(width: number): 'PC' | 'MB' {
  const isDesktopWidth = width >= mediaSize.xl
  return isDesktopWidth ? 'PC' : 'MB'
}

/**
 * Generate full key like 'PC_HD' if the component support dynamic device adKey like 'HD'
 */
function getAdFullKey(device: 'PC' | 'MB', adKey: string) {
  return adKey.includes('_') ? adKey : `${device}_${adKey}`
}

function getAdData(
  pageKey: string,
  adKey: string,
  width: number,
  deviceOverride?: 'PC' | 'MB'
) {
  const device = deviceOverride || getDevice(width)
  const adFullKey = getAdFullKey(device, adKey)
  const adData = GPT_UNITS[pageKey][adFullKey]
  if (!adData && pageKey !== SECTION_IDS.member) {
    console.error(
      `Unable to find the AD data. Got the pageKey "${pageKey}" and adKey "${adFullKey}". Please provide a vaild pageKey or adKey.`
    )
  }
  return adData
}

function getAdUnitPath(adUnit: string) {
  const processedAdUnit = GPT_MODE === 'dev' ? `test_${adUnit}` : adUnit
  return `/${GPT_AD_NETWORK}/${processedAdUnit}`
}

/**
 * Generate adSlot params for googletag.defineSlot.
 */
export function getAdSlotParam(
  pageKey: string,
  adKey: string,
  width: number,
  deviceOverride?: 'PC' | 'MB'
) {
  const adData = getAdData(pageKey, adKey, width, deviceOverride)
  if (!adData) {
    return
  }
  const { adUnit, adSize } = adData
  const adUnitPath = getAdUnitPath(adUnit)
  return { adUnitPath, adSize }
}

/**
 * Create adSize array with size string like '970250'.
 */
function createAdSize(sizeString: string): googletag.SingleSizeArray {
  return [
    parseInt(sizeString.substring(0, 3)),
    parseInt(sizeString.substring(3)),
  ]
}

/**
 * Create adSize with special adUnit string like 'mirror_RWD_2022FIFA_970250-300250_FT'.
 */
function getAdSize(adUnit: string) {
  const adUnitSlices = adUnit.split('_')
  let hasNan = false
  const adSize = adUnitSlices[adUnitSlices.length - 2]
    ?.split('-')
    .map((sizeString) => {
      const singleAdSize = createAdSize(sizeString)
      if (isNaN(singleAdSize[0]) || isNaN(singleAdSize[1])) {
        hasNan = true
      }
      return singleAdSize
    })

  return hasNan ? undefined : adSize
}

/**
 * Generate adSlot params for googletag.defineSlot.
 * Especially for custom adUnit in cms like topic DFP field.
 */
export function getAdSlotParamByAdUnit(adUnit: string) {
  const adUnitPath = getAdUnitPath(adUnit)
  const adSize = getAdSize(adUnit)
  return { adUnitPath, adSize }
}
