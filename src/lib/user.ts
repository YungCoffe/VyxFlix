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

  if (existing) {
    const user = await db.user.findUnique({ where: { id: existing }, select: { id: true, name: true } })
    if (user) return { id: user.id, name: user.name }
  }

  // Every anonymous browser gets its own profile; reuse the proxy-issued ID
  // so parallel first requests from the same browser cannot create duplicates.
  const id = existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing) ? existing : crypto.randomUUID()
  const user = await db.user.upsert({
    where: { id },
    create: { id, name: DEFAULT_PROFILE_NAME, isActive: true, settings: { create: {} } },
    update: {},
    select: { id: true, name: true },
  })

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
  const user = await db.user.findUnique({ where: { id }, select: { id: true } })
  return user?.id ?? null
}

/** Set the active profile name */
export async function setProfileName(name: string): Promise<void> {
  const { id } = await getOrCreateUser()
  await db.user.update({ where: { id }, data: { name } })
}
