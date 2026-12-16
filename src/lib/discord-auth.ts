import { cookies } from 'next/headers'
import { db } from '@/lib/db'

const SESSION_COOKIE = 'vyxflix_discord_session'
const STATE_COOKIE = 'vyxflix_discord_state'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14
const encoder = new TextEncoder()

export type DiscordSessionUser = {
  id: string
  name: string
  discordId: string
  avatarUrl: string | null
}

export function discordAuthEnabled() {
  return Boolean(
    process.env.DISCORD_CLIENT_ID &&
    process.env.DISCORD_CLIENT_SECRET &&
    process.env.DISCORD_REDIRECT_URI &&
    process.env.APP_SESSION_SECRET,
  )
}

export function discordPremiumEnabled() {
  return Boolean(
    discordAuthEnabled() &&
    process.env.DISCORD_GUILD_ID &&
    process.env.DISCORD_PREMIUM_ROLE_ID &&
    process.env.DISCORD_BOT_TOKEN,
  )
}

function encodeBase64Url(value: Uint8Array) {
  let binary = ''
  for (const byte of value) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  return Uint8Array.from(binary, char => char.charCodeAt(0))
}

async function sign(value: string) {
  const secret = process.env.APP_SESSION_SECRET
  if (!secret) throw new Error('APP_SESSION_SECRET is not configured')
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return encodeBase64Url(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value))))
}

async function safeEqual(a: string, b: string) {
  const left = encoder.encode(a)
  const right = encoder.encode(b)
  if (left.length !== right.length) return false
  let mismatch = 0
  for (let i = 0; i < left.length; i++) mismatch |= left[i] ^ right[i]
  return mismatch === 0
}

export async function createDiscordSession(userId: string) {
  const payload = encodeBase64Url(encoder.encode(JSON.stringify({ userId, expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000 })))
  return `${payload}.${await sign(payload)}`
}

export async function getDiscordSessionUserId(): Promise<string | null> {
  if (!discordAuthEnabled()) return null
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  const [payload, suppliedSignature, extra] = token.split('.')
  if (!payload || !suppliedSignature || extra) return null
  try {
    if (!await safeEqual(await sign(payload), suppliedSignature)) return null
    const data = JSON.parse(new TextDecoder().decode(decodeBase64Url(payload))) as { userId?: unknown; expiresAt?: unknown }
    if (typeof data.userId !== 'string' || typeof data.expiresAt !== 'number' || data.expiresAt <= Date.now()) return null
    return data.userId
  } catch {
    return null
  }
}

export async function getAuthenticatedDiscordUser(): Promise<DiscordSessionUser | null> {
  const userId = await getDiscordSessionUserId()
  if (!userId) return null
  return db.user.findFirst({
    where: { id: userId, discordId: { not: null } },
    select: { id: true, name: true, discordId: true, avatarUrl: true },
  }) as Promise<DiscordSessionUser | null>
}

const roleCache = new Map<string, { premium: boolean; expiresAt: number }>()

export async function checkDiscordPremiumRole(discordId: string) {
  if (!discordPremiumEnabled()) return { configured: false, verified: false, premium: false }
  const cached = roleCache.get(discordId)
  if (cached && cached.expiresAt > Date.now()) {
    return { configured: true, verified: true, premium: cached.premium }
  }

  try {
    const response = await fetch(
      `https://discord.com/api/v10/guilds/${encodeURIComponent(process.env.DISCORD_GUILD_ID!)}/members/${encodeURIComponent(discordId)}`,
      {
        headers: { Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      },
    )
    if (response.status === 404) {
      roleCache.set(discordId, { premium: false, expiresAt: Date.now() + 30_000 })
      return { configured: true, verified: true, premium: false }
    }
    if (!response.ok) return { configured: true, verified: false, premium: false }
    const member = await response.json() as { roles?: unknown }
    const premium = Array.isArray(member.roles) && member.roles.includes(process.env.DISCORD_PREMIUM_ROLE_ID)
    roleCache.set(discordId, { premium, expiresAt: Date.now() + 30_000 })
    return { configured: true, verified: true, premium }
  } catch {
    return { configured: true, verified: false, premium: false }
  }
}

export const discordCookieNames = { session: SESSION_COOKIE, state: STATE_COOKIE }
export const discordSessionTtlSeconds = SESSION_TTL_SECONDS
