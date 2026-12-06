import { NextResponse } from 'next/server'
import { adminCookieOptions } from '../../../../lib/admin-session'

export async function POST() {
  const response = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
  response.cookies.set('ppob_admin_session', '', { ...adminCookieOptions(), maxAge: 0 })
  return response
}
