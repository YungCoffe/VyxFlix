import { NextResponse } from 'next/server'
import { fetchAniListCatalog, normalizeSearchQuery } from '@/lib/anilist-core.mjs'
import { getClientIp, rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const rl = rateLimit(`anilist:${getClientIp(request)}`, { limit: 20, windowMs: 60_000 })
  if (!rl.ok) return NextResponse.json({ items: [], sourceAvailable: false }, {
    status: 429,
    headers: { 'Cache-Control': 'no-store', 'Retry-After': String(Math.max(1, Math.ceil((rl.resetAt - Date.now()) / 1000))) },
  })
  const query = normalizeSearchQuery(new URL(request.url).searchParams.get('q'))
  try {
    const items = await fetchAniListCatalog(query)
    return NextResponse.json({ items, sourceAvailable: true }, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch {
    // Catalog browsing must never take down the existing VyxFlix experience.
    return NextResponse.json({ items: [], sourceAvailable: false }, {
      headers: { 'Cache-Control': 'no-store' },
    })
  }
}
