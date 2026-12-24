/** Dable SDK command queue, set up by the inline loader in `modules/ads/dable-ad.tsx`. */
interface Window {
  dable?: (...args: string[]) => void
}
