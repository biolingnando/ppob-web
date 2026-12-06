import { createHmac, timingSafeEqual } from 'node:crypto'

export const ADMIN_COOKIE = 'ppob_admin_session'
export const ADMIN_SESSION_SECONDS = 60 * 60 * 8

function sign(payload) {
  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret) throw new Error('BETTER_AUTH_SECRET is not configured')
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

export function constantTimeEqual(left, right) {
  const leftBuffer = Buffer.from(String(left ?? ''))
  const rightBuffer = Buffer.from(String(right ?? ''))
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}

export function createAdminToken() {
  const payload = `admin:${Date.now() + ADMIN_SESSION_SECONDS * 1000}`
  return `${payload}.${sign(payload)}`
}

export function isAdminTokenValid(token) {
  if (typeof token !== 'string' || token.length > 256) return false
  const splitAt = token.lastIndexOf('.')
  if (splitAt < 0) return false

  const payload = token.slice(0, splitAt)
  const signature = token.slice(splitAt + 1)
  const [scope, expiryText] = payload.split(':')
  const expiry = Number(expiryText)
  if (scope !== 'admin' || !Number.isSafeInteger(expiry) || expiry <= Date.now()) return false

  try {
    return constantTimeEqual(signature, sign(payload))
  } catch {
    return false
  }
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    secure: true,
    sameSite: process.env.NODE_ENV === 'development' ? 'none' : 'strict',
    path: '/',
    maxAge: ADMIN_SESSION_SECONDS,
  }
}
