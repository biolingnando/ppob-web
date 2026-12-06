import { bigint, boolean, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

export const users = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const sessions = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
})

export const accounts = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verifications = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const memberProfiles = pgTable('member_profiles', {
  userId: text('userId').primaryKey(),
  username: text('username').notNull().unique(),
  phone: text('phone').unique(),
  balance: bigint('balance', { mode: 'number' }).notNull().default(0),
  vipTier: text('vipTier').notNull().default('biasa'),
  kingPermanent: boolean('kingPermanent').notNull().default(false),
  vipExpiresAt: timestamp('vipExpiresAt'),
  referralCode: text('referralCode').unique(),
  referredBy: text('referredBy'),
  referralRewarded: boolean('referralRewarded').notNull().default(false),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  icon: text('icon').notNull().default('•'),
  sortOrder: integer('sortOrder').notNull().default(0),
})

export const productGroups = pgTable('product_groups', {
  id: text('id').primaryKey(),
  categoryId: text('categoryId').notNull(),
  name: text('name').notNull(),
  sortOrder: integer('sortOrder').notNull().default(0),
})

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  groupId: text('groupId').notNull(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  basePrice: bigint('basePrice', { mode: 'number' }).notNull().default(0),
  normalPrice: bigint('normalPrice', { mode: 'number' }).notNull().default(0),
  silverPrice: bigint('silverPrice', { mode: 'number' }).notNull().default(0),
  goldPrice: bigint('goldPrice', { mode: 'number' }).notNull().default(0),
  kingPrice: bigint('kingPrice', { mode: 'number' }).notNull().default(0),
  stock: integer('stock').notNull().default(0),
  type: text('type').notNull().default('pulsa'),
  description: text('description').notNull().default(''),
  isActive: boolean('isActive').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const transactions = pgTable('transactions', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  username: text('username').notNull(),
  kind: text('kind').notNull(),
  productName: text('productName').notNull().default(''),
  target: text('target').notNull().default(''),
  amount: bigint('amount', { mode: 'number' }).notNull().default(0),
  status: text('status').notNull().default('pending'),
  serialNumber: text('serialNumber'),
  note: text('note').notNull().default(''),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const bankAccounts = pgTable('bank_accounts', {
  id: text('id').primaryKey(),
  bank: text('bank').notNull(),
  number: text('number').notNull(),
  accountName: text('accountName').notNull().default(''),
})

export const vipConfig = pgTable('vip_config', {
  tier: text('tier').primaryKey(),
  name: text('name').notNull(),
  discount: text('discount').notNull().default(''),
  fee: bigint('fee', { mode: 'number' }).notNull().default(0),
  duration: text('duration').notNull().default(''),
})
