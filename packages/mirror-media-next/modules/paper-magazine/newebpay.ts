import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const ORDER_BINDING_COOKIE = 'mm_papermag_order'
const ORDER_BINDING_MAX_AGE = 60 * 60 * 2

// Server-only. Verify the ASCII trade string using the provider format.
export function verifyTradeSha(
  tradeInfo: unknown,
  tradeSha: unknown,
  key: string,
  iv: string
) {
  if (
    typeof tradeInfo !== 'string' ||
    typeof tradeSha !== 'string' ||
    !tradeInfo ||
    !tradeSha
  ) {
    return false
  }
  const expected = createHash('sha256')
    .update(`HashKey=${key}&${tradeInfo}&HashIV=${iv}`, 'ascii')
    .digest('hex')
    .toUpperCase()
  const actual = tradeSha.toUpperCase()
  if (expected.length !== actual.length) return false
  return timingSafeEqual(Buffer.from(expected), Buffer.from(actual))
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object'
}

// Accept only the callback envelope, never a decrypted checkout query string.
export function parseNewebpayCallback(decryptedTradeInfo: unknown) {
  if (!isObject(decryptedTradeInfo)) return null
  const { Status, Result } = decryptedTradeInfo
  if (typeof Status !== 'string' || !isObject(Result)) return null
  const merchantOrderNo = Result.MerchantOrderNo
  if (
    (typeof merchantOrderNo !== 'string' &&
      typeof merchantOrderNo !== 'number') ||
    merchantOrderNo === ''
  ) {
    return null
  }
  return {
    status: Status,
    merchantOrderNo: String(merchantOrderNo),
    result: Result,
  }
}

export function getOrderBindingSecret(key: string, iv: string) {
  return `${key}:${iv}`
}

function signOrderNumber(orderNumber: string, secret: string) {
  return createHmac('sha256', secret).update(String(orderNumber)).digest('hex')
}

// Show buyer details only to the browser presenting the matching signed order cookie.
// SameSite=None and Secure let the cookie survive NewebPay's cross-site POST.
export function buildOrderBindingCookie(orderNumber: string, secret: string) {
  const value = `${orderNumber}.${signOrderNumber(orderNumber, secret)}`
  return [
    `${ORDER_BINDING_COOKIE}=${encodeURIComponent(value)}`,
    'Path=/papermag/return',
    `Max-Age=${ORDER_BINDING_MAX_AGE}`,
    'HttpOnly',
    'Secure',
    'SameSite=None',
  ].join('; ')
}

export function readCookie(cookieHeader: unknown, name: string) {
  if (typeof cookieHeader !== 'string' || !cookieHeader) return undefined
  for (const part of cookieHeader.split(';')) {
    const index = part.indexOf('=')
    if (index === -1) continue
    if (part.slice(0, index).trim() !== name) continue
    try {
      return decodeURIComponent(part.slice(index + 1).trim())
    } catch {
      return undefined
    }
  }
  return undefined
}

export function isOrderBoundToRequest(
  cookieHeader: unknown,
  orderNumber: string,
  secret: string
) {
  const value = readCookie(cookieHeader, ORDER_BINDING_COOKIE)
  if (!value || !orderNumber) return false
  const index = value.lastIndexOf('.')
  if (index === -1) return false
  const cookieOrderNumber = value.slice(0, index)
  const signature = value.slice(index + 1)
  if (cookieOrderNumber !== String(orderNumber)) return false
  const expected = signOrderNumber(orderNumber, secret)
  if (expected.length !== signature.length) return false
  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
}
