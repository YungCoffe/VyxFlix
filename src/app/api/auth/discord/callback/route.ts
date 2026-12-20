import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { createDiscordSession, discordAuthEnabled, discordCookieNames, discordSessionTtlSeconds } from '@/lib/discord-auth'
import { withErrors } from '@/lib/api'

export const dynamic = 'force-dynamic'

type DiscordIdentity = { id: string; username: string; global_name?: string | null; avatar?: string | null }

function returnHome(request: NextRequest, error?: string) {
  const url = new URL('/', request.url)
  if (error) url.searchParams.set('discord', error)
  return NextResponse.redirect(url)
}

export const GET = withErrors(async (request: NextRequest) => {
  const responseError = () => {
    const response = returnHome(request, 'login-error')
    response.cookies.delete(discordCookieNames.state)
    return response
  }
  if (!discordAuthEnabled()) return new NextResponse('Login com Discord ainda não foi configurado.', { status: 503 })

  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const returnedState = url.searchParams.get('state')
  const expectedState = request.cookies.get(discordCookieNames.state)?.value
  if (!code || !returnedState || !expectedState || returnedState !== expectedState || url.searchParams.has('error')) {
    return responseError()
  }

  try {
    const tokenResponse = await fetch('https://discord.com/api/v10/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID!,
        client_secret: process.env.DISCORD_CLIENT_SECRET!,
        grant_type: 'authorization_code',
        code,
        redirect_uri: process.env.DISCORD_REDIRECT_URI!,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (!tokenResponse.ok) return responseError()
    const token = await tokenResponse.json() as { access_token?: string; token_type?: string }
    if (!token.access_token) return responseError()

    const identityResponse = await fetch('https://discord.com/api/v10/users/@me', {
      headers: { Authorization: `${token.token_type || 'Bearer'} ${token.access_token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (!identityResponse.ok) return responseError()
    const identity = await identityResponse.json() as DiscordIdentity
    if (!identity.id || !identity.username) return responseError()

    const name = identity.global_name || identity.username
    const avatarUrl = identity.avatar
      ? `https://cdn.discordapp.com/avatars/${identity.id}/${identity.avatar}.png?size=128`
      : null
    const user = await db.user.upsert({
      where: { discordId: identity.id },
      create: {
        name,
        discordId: identity.id,
        avatarUrl,
        settings: { create: {} },
      },
      update: { name, avatarUrl },
      select: { id: true },
    })

    const session = await createDiscordSession(user.id)
    const response = returnHome(request)
    response.cookies.set(discordCookieNames.session, session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: discordSessionTtlSeconds,
    })
    response.cookies.set('corsayer_uid', user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    })
    response.cookies.delete(discordCookieNames.state)
    return response
  } catch {
    return responseError()
  }
})
