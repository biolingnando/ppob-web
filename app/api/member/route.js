import { randomBytes } from 'node:crypto'
import { eq, desc } from 'drizzle-orm'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { auth } from '../../../lib/auth'
import { db } from '../../../lib/db'
import { memberProfiles, transactions } from '../../../lib/db/schema'

export const runtime = 'nodejs'

async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  return session?.user ?? null
}

async function ensureProfile(user) {
  const existing = await db.select().from(memberProfiles).where(eq(memberProfiles.userId, user.id)).limit(1)
  if (existing[0]) return existing[0]

  const usernameBase = (user.email?.split('@')[0] ?? 'member')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 18) || 'member'
  const profile = {
    userId: user.id,
    username: `${usernameBase}-${randomBytes(2).toString('hex')}`,
    referralCode: randomBytes(5).toString('hex').toUpperCase(),
  }
  await db.insert(memberProfiles).values(profile).onConflictDoNothing()
  const [created] = await db.select().from(memberProfiles).where(eq(memberProfiles.userId, user.id)).limit(1)
  return created
}

export async function GET() {
  const user = await getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const profile = await ensureProfile(user)
  const history = await db.select({
    id: transactions.id,
    kind: transactions.kind,
    productName: transactions.productName,
    amount: transactions.amount,
    status: transactions.status,
    createdAt: transactions.createdAt,
  }).from(transactions)
    .where(eq(transactions.userId, user.id))
    .orderBy(desc(transactions.createdAt))
    .limit(50)

  const response = NextResponse.json({
    member: {
      id: user.id,
      name: user.name,
      email: user.email,
      username: profile.username,
      phone: profile.phone,
      balance: Number(profile.balance),
      vipTier: profile.vipTier,
      createdAt: profile.createdAt,
    },
    transactions: history.map((item) => ({ ...item, amount: Number(item.amount) })),
  })
  response.headers.set('Cache-Control', 'no-store')
  return response
}

export async function POST(request) {
  const user = await getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 })
  }

  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  if (username && !/^[a-z0-9_-]{3,24}$/.test(username)) {
    return NextResponse.json({ error: 'Username harus 3–24 karakter, gunakan huruf, angka, _ atau -.' }, { status: 400 })
  }
  if (phone && !/^[+0-9 ()-]{7,24}$/.test(phone)) {
    return NextResponse.json({ error: 'Nomor telepon tidak valid.' }, { status: 400 })
  }

  const profile = await ensureProfile(user)
  try {
    await db.update(memberProfiles)
      .set({
        username: username || profile.username,
        phone: phone || null,
        updatedAt: new Date(),
      })
      .where(eq(memberProfiles.userId, user.id))
  } catch {
    return NextResponse.json({ error: 'Username atau nomor telepon sudah digunakan.' }, { status: 409 })
  }

  return NextResponse.json({ ok: true })
}
