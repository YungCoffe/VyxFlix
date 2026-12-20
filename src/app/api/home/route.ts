import { NextResponse } from 'next/server'
import { withErrors, ok } from '@/lib/api'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export const GET = withErrors(async (req: Request) => {
  const ip = getClientIp(req)
  const rl = rateLimit(`home:${ip}`, { limit: 30, windowMs: 60_000 })
  if (!rl.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  // The preview's catalog is rendered from the official PT-BR whitelist on the client.
  // No TMDB, watch-history, watchlist, or recommendation items are eligible here.
  return ok({
    hero: [],
    trending: [],
    trendingMovies: [],
    trendingTv: [],
    popularMovies: [],
    popularTv: [],
    topRatedMovies: [],
    topRatedTv: [],
    anime: [],
    continueWatching: [],
    myList: [],
    topPicks: [],
    trendingPeople: [],
    whatsNew: [],
    comingSoon: [],
  })
})
