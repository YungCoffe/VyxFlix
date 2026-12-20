import { NextResponse } from 'next/server'
import { checkDiscordPremiumRole, discordAuthEnabled, discordPremiumEnabled, getAuthenticatedDiscordUser } from '@/lib/discord-auth'
import { withErrors } from '@/lib/api'

export const dynamic = 'force-dynamic'

export const GET = withErrors(async () => {
  const authEnabled = discordAuthEnabled()
  const premiumEnabled = discordPremiumEnabled()
  const user = authEnabled ? await getAuthenticatedDiscordUser() : null

  if (!authEnabled) {
    return NextResponse.json({
      discordEnabled: false,
      premiumEnabled: false,
      authenticated: false,
      premium: false,
      verified: false,
    }, { headers: { 'Cache-Control': 'no-store' } })
  }

  if (!user) {
    return NextResponse.json({
      discordEnabled: true,
      premiumEnabled,
      authenticated: false,
      premium: false,
      verified: false,
    }, { headers: { 'Cache-Control': 'no-store' } })
  }

  const entitlement = await checkDiscordPremiumRole(user.discordId)
  return NextResponse.json({
    discordEnabled: true,
    premiumEnabled: entitlement.configured,
    authenticated: true,
    username: user.name,
    avatarUrl: user.avatarUrl,
    premium: entitlement.premium,
    verified: entitlement.verified,
  }, { headers: { 'Cache-Control': 'no-store' } })
})
