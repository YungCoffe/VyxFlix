import { AsyncLocalStorage } from 'node:async_hooks'
import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaClient } from '@prisma/client'

// Cloudflare I/O objects cannot be reused across requests. Keep the client and
// Neon connection pool inside the current request instead of globalThis.
const requestDatabase = new AsyncLocalStorage<{ client?: PrismaClient }>()

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('Configure DATABASE_URL_POOLED ou DATABASE_URL para conectar ao PostgreSQL.')
  }

  const adapter = new PrismaNeon({ connectionString })
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['query', 'error'],
  })
}

export async function withDatabase<T>(fn: () => Promise<T>): Promise<T> {
  const context: { client?: PrismaClient } = {}
  return requestDatabase.run(context, async () => {
    try {
      return await fn()
    } finally {
      if (context.client) await context.client.$disconnect()
    }
  })
}

function getPrismaClient() {
  const context = requestDatabase.getStore()
  if (!context) throw new Error('Database access requires a request-scoped context.')
  context.client ??= createPrismaClient()
  return context.client
}

// Defer Prisma construction until an API actually accesses the database.
export const db = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getPrismaClient()
    const value = Reflect.get(client, property, client)
    return typeof value === 'function' ? value.bind(client) : value
  },
})
