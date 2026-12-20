import { NextRequest, NextResponse } from 'next/server'
import { discordAuthEnabled, discordCookieNames } from '@/lib/discord-auth'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  if (!discordAuthEnabled()) {
    return new NextResponse('Login com Discord ainda não foi configurado.', { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }

  // O cookie de state precisa pertencer ao mesmo host que receberá o callback.
  // Endereços antigos e prévias iniciam o fluxo no domínio canônico configurado.
  const callbackOrigin = new URL(process.env.DISCORD_REDIRECT_URI!).origin
  if (new URL(request.url).origin !== callbackOrigin) {
    const canonicalStart = new URL('/api/auth/discord/start', callbackOrigin)
    return NextResponse.redirect(canonicalStart, { headers: { 'Cache-Control': 'no-store' } })
  }

  const stateBytes = crypto.getRandomValues(new Uint8Array(32))
  const state = Array.from(stateBytes, byte => byte.toString(16).padStart(2, '0')).join('')
  const authorize = new URL('https://discord.com/oauth2/authorize')
  authorize.searchParams.set('client_id', process.env.DISCORD_CLIENT_ID!)
  authorize.searchParams.set('redirect_uri', process.env.DISCORD_REDIRECT_URI!)
  authorize.searchParams.set('response_type', 'code')
  authorize.searchParams.set('scope', 'identify')
  authorize.searchParams.set('state', state)

  const response = NextResponse.redirect(authorize)
  response.cookies.set(discordCookieNames.state, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 10 * 60,
  })
  return response
}
