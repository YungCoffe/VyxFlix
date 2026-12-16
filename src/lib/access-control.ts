import { NextResponse } from 'next/server'
import { checkDiscordPremiumRole, discordPremiumEnabled, getAuthenticatedDiscordUser } from '@/lib/discord-auth'

export const FREE_PLAYBACK_SOURCE_KEY = 'vidlink'

export type PlaybackAccess = {
  plan: 'free' | 'premium'
  premiumEnabled: boolean
  authenticated: boolean
  verified: boolean
}

/** Free playback remains available when Discord role verification is absent or temporarily unavailable. */
export async function getPlaybackAccess(): Promise<PlaybackAccess> {
  const account = await getAuthenticatedDiscordUser()
  const premiumEnabled = discordPremiumEnabled()

  if (!account || !premiumEnabled) {
    return {
      plan: 'free',
      premiumEnabled,
      authenticated: Boolean(account),
      verified: false,
    }
  }

  const entitlement = await checkDiscordPremiumRole(account.discordId)
  const premium = entitlement.verified && entitlement.premium

  return {
    plan: premium ? 'premium' : 'free',
    premiumEnabled: entitlement.configured,
    authenticated: true,
    verified: entitlement.verified,
  }
}

export function premiumFeatureRequiredResponse() {
  return NextResponse.json({
    error: 'Este recurso é Premium. O plano grátis inclui o player principal; conecte o Discord e obtenha o cargo Premium para liberar fontes extras.',
    code: 'PREMIUM_FEATURE_REQUIRED',
  }, {
    status: 403,
    headers: { 'Cache-Control': 'no-store' },
  })
}

export async function requirePremiumFeature() {
  const access = await getPlaybackAccess()
  return access.plan === 'premium' ? null : premiumFeatureRequiredResponse()
}
