import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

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

function getPrismaClient() {
  globalForPrisma.prisma ??= createPrismaClient()
  return globalForPrisma.prisma
}

// Defer Prisma construction until an API actually accesses the database.
// This lets Next.js/OpenNext build the app before Worker runtime secrets exist.
export const db = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getPrismaClient()
    const value = Reflect.get(client, property, client)
    return typeof value === 'function' ? value.bind(client) : value
  },
})
