import { toNextJsHandler } from 'better-auth/next-js'
import { NextResponse } from 'next/server'
import { auth } from '../../../../lib/auth'

export const runtime = 'nodejs'
const handlers = toNextJsHandler(auth)
export const GET = handlers.GET

export async function POST(request) {
  const pathname = new URL(request.url).pathname
  if (pathname.endsWith('/sign-up/email')) {
    try {
      const body = await request.clone().json()
      const submittedEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
      if (adminEmail && submittedEmail === adminEmail) {
        return NextResponse.json({ message: 'Email tidak dapat digunakan untuk pendaftaran member.' }, { status: 400 })
      }
    } catch {
      return NextResponse.json({ message: 'Permintaan tidak valid.' }, { status: 400 })
    }
  }

  return handlers.POST(request)
}
