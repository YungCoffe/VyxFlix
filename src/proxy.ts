import { NextRequest, NextResponse } from 'next/server'

/** Free browsing and the main player are public; the Discord role unlocks extra sources. */
export async function proxy(req: NextRequest) {
  const discordAuthReady = Boolean(
    process.env.DISCORD_CLIENT_ID &&
    process.env.DISCORD_CLIENT_SECRET &&
    process.env.DISCORD_REDIRECT_URI &&
    process.env.APP_SESSION_SECRET,
  )
  const setAnonymousCookie = (response: NextResponse) => {
    const isOAuthCallback = req.nextUrl.pathname.startsWith('/api/auth/discord/')
    if (!isOAuthCallback && !req.cookies.has('corsayer_uid')) {
      response.cookies.set('corsayer_uid', crypto.randomUUID(), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
      })
    }
    return response
  }

  if (discordAuthReady) {
    return setAnonymousCookie(NextResponse.next())
  }

  const password = process.env.APP_PASSWORD
  if (!password || password.trim().length === 0) {
    return setAnonymousCookie(NextResponse.next())
  }

  const username = process.env.APP_USERNAME || 'admin'
  const header = req.headers.get('authorization') || ''

  if (header.startsWith('Basic ')) {
    let decoded = ''
    try {
      decoded = atob(header.slice(6))
    } catch {
      decoded = ''
    }
    const idx = decoded.indexOf(':')
    const u = idx >= 0 ? decoded.slice(0, idx) : ''
    const p = idx >= 0 ? decoded.slice(idx + 1) : ''
    const [uOk, pOk] = await Promise.all([safeEqual(u, username), safeEqual(p, password)])
    if (uOk && pOk) return setAnonymousCookie(NextResponse.next())
  }

  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="VyxFlix", charset="UTF-8"' },
  })
}

/**
 * Constant-time string compare. Both inputs are hashed to fixed-length
 * SHA-256 digests first, so the comparison neither branches on nor leaks
 * the length of the secret.
 */
async function safeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder()
  const [da, db] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ])
  const va = new Uint8Array(da)
  const vb = new Uint8Array(db)
  let diff = 0
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i]
  return diff === 0
}

export const config = {
  // Gate everything except Next internals and static assets.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|logo.svg|robots.txt|sitemap.xml).*)'],
}
