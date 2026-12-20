/** Discord sessions map to individual profiles; visitors without a session
 * receive a browser-local profile cookie for history and settings. */
import { db } from '@/lib/db'
import { cookies } from 'next/headers'
import { getDiscordSessionUserId } from '@/lib/discord-auth'

const COOKIE_NAME = 'corsayer_uid'
const DEFAULT_PROFILE_NAME = 'Viewer'

export async function getOrCreateUser(): Promise<{ id: string; name: string }> {
  const sessionUserId = await getDiscordSessionUserId()
  if (sessionUserId) {
    const account = await db.user.findFirst({
      where: { id: sessionUserId, discordId: { not: null } },
      select: { id: true, name: true },
    })
    if (account) return account
  }

  const store = await cookies()
  const existing = store.get(COOKIE_NAME)?.value
  let existingBelongsToDiscord = false

  if (existing) {
    const user = await db.user.findUnique({ where: { id: existing }, select: { id: true, name: true, discordId: true } })
    if (user && !user.discordId) return { id: user.id, name: user.name }
    existingBelongsToDiscord = Boolean(user?.discordId)
  }

  // Every anonymous browser gets its own profile; reuse the proxy-issued ID
  // so parallel first requests from the same browser cannot create duplicates.
  // An anonymous cookie must never be accepted as a Discord account session.
  const id = existing && !existingBelongsToDiscord && /^[a-zA-Z0-9_-]{8,64}$/.test(existing) ? existing : crypto.randomUUID()
  let user: { id: string; name: string }
  try {
    user = await db.user.upsert({
      where: { id },
      create: { id, name: DEFAULT_PROFILE_NAME, isActive: true, settings: { create: {} } },
      update: {},
      select: { id: true, name: true },
    })
  } catch (error) {
    // Parallel first requests can race on Prisma's upsert. Recover only when
    // the same profile now exists; all other database errors still propagate.
    const raced = error && typeof error === 'object' && 'code' in error && error.code === 'P2002'
      ? await db.user.findFirst({ where: { id, discordId: null }, select: { id: true, name: true } })
      : null
    if (!raced) throw error
    user = raced
  }

  store.set(COOKIE_NAME, user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1 year
  })

  return { id: user.id, name: user.name }
}

/** Get user ID from cookie without creating one (for read-only contexts) */
export async function getUserId(): Promise<string | null> {
  const sessionUserId = await getDiscordSessionUserId()
  if (sessionUserId) {
    const account = await db.user.findFirst({
      where: { id: sessionUserId, discordId: { not: null } },
      select: { id: true },
    })
    if (account) return account.id
  }
  const store = await cookies()
  const id = store.get(COOKIE_NAME)?.value
  if (!id) return null
  const user = await db.user.findFirst({ where: { id, discordId: null }, select: { id: true } })
  return user?.id ?? null
}

/** Set the active profile name */
export async function setProfileName(name: string): Promise<void> {
  const { id } = await getOrCreateUser()
  await db.user.update({ where: { id }, data: { name } })
}
