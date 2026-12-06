import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import * as schema from './schema'

const globalForDatabase = globalThis

export const pool = globalForDatabase.ppobPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 20_000,
})

if (process.env.NODE_ENV !== 'production') globalForDatabase.ppobPool = pool

export const db = drizzle(pool, { schema })
