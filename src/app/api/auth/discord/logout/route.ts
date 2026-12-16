import { NextResponse } from 'next/server'
import { discordCookieNames } from '@/lib/discord-auth'

export const dynamic = 'force-dynamic'

export async function POST() {
  const response = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
  response.cookies.delete(discordCookieNames.session)
  response.cookies.delete(discordCookieNames.state)
  response.cookies.delete('corsayer_uid')
  return response
}
