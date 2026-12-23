export const isServer = () => {
  return typeof window === 'undefined' ? true : false
}

export const getClientSideOnlyError = (functionName: string) => {
  return new Error(`Method ${functionName} is client-side only`)
}
