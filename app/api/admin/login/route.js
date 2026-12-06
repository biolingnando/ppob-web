import { NextResponse } from 'next/server'
import { adminCookieOptions, constantTimeEqual, createAdminToken } from '../../../../lib/admin-session'

export const runtime = 'nodejs'

const attempts = globalThis.__ppobAdminAttempts ?? new Map()
if (!globalThis.__ppobAdminAttempts) globalThis.__ppobAdminAttempts = attempts

export async function POST(request) {
  const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown'
  const now = Date.now()
  const state = attempts.get(ip)
  if (state?.blockedUntil > now) {
    return NextResponse.json({ error: 'Terlalu banyak percobaan. Coba lagi nanti.' }, { status: 429 })
  }

  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 })
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''
  if (email.length > 254 || password.length > 128) {
    return NextResponse.json({ error: 'Email atau password tidak valid.' }, { status: 400 })
  }

  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const expectedPassword = process.env.ADMIN_PASSWORD
  if (!expectedEmail || !expectedPassword || !process.env.BETTER_AUTH_SECRET) {
    return NextResponse.json({ error: 'Login admin belum dikonfigurasi.' }, { status: 503 })
  }

  const valid = email === expectedEmail && constantTimeEqual(password, expectedPassword)
  if (!valid) {
    const failures = (state?.failures ?? 0) + 1
    attempts.set(ip, { failures, blockedUntil: failures >= 5 ? now + 15 * 60 * 1000 : 0 })
    return NextResponse.json({ error: 'Email atau password tidak valid.' }, { status: 401 })
  }

  attempts.delete(ip)
  const response = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
  response.cookies.set('ppob_admin_session', createAdminToken(), adminCookieOptions())
  return response
}
