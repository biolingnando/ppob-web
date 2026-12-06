import { count, desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { ADMIN_COOKIE, isAdminTokenValid } from '../../../../lib/admin-session'
import { db } from '../../../../lib/db'
import { memberProfiles, products, transactions, users } from '../../../../lib/db/schema'

export const runtime = 'nodejs'

export async function GET(request) {
  const token = request.cookies.get(ADMIN_COOKIE)?.value
  if (!isAdminTokenValid(token)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [[memberCount], [productCount], [transactionCount], memberRows, transactionRows] = await Promise.all([
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(products),
    db.select({ value: count() }).from(transactions),
    db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      createdAt: users.createdAt,
      username: memberProfiles.username,
      phone: memberProfiles.phone,
      balance: memberProfiles.balance,
      vipTier: memberProfiles.vipTier,
    })
      .from(users)
      .leftJoin(memberProfiles, eq(memberProfiles.userId, users.id))
      .orderBy(desc(users.createdAt))
      .limit(100),
    db.select({
      id: transactions.id,
      username: transactions.username,
      kind: transactions.kind,
      productName: transactions.productName,
      amount: transactions.amount,
      status: transactions.status,
      createdAt: transactions.createdAt,
    }).from(transactions).orderBy(desc(transactions.createdAt)).limit(100),
  ])

  const response = NextResponse.json({
    summary: {
      members: Number(memberCount.value),
      products: Number(productCount.value),
      transactions: Number(transactionCount.value),
    },
    members: memberRows.map((member) => ({
      ...member,
      balance: Number(member.balance ?? 0),
    })),
    transactions: transactionRows.map((transaction) => ({
      ...transaction,
      amount: Number(transaction.amount),
    })),
  })
  response.headers.set('Cache-Control', 'no-store')
  return response
}
