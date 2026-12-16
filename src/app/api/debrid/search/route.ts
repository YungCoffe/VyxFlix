/**
 * Debrid search against user-configured Jackett/Prowlarr endpoints is
 * temporarily disabled. The current runtime cannot guarantee that DNS is
 * pinned to the validated address or that redirects are blocked, so making
 * this outbound request would leave a DNS-rebinding/redirect SSRF gap.
 */
import { NextResponse } from 'next/server'
import { rateLimit, getClientIp } from '@/lib/rate-limit'
import { withErrors } from '@/lib/api'

export const dynamic = 'force-dynamic'

export const POST = withErrors(async (req: Request) => {
  const ip = getClientIp(req)
  const rl = rateLimit(`debrid-search:${ip}`, { limit: 10, windowMs: 60_000 })
  if (!rl.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  return NextResponse.json({
    error: 'External scraper search is temporarily disabled because safe DNS pinning and redirect blocking are unavailable.',
  }, {
    status: 503,
    headers: { 'Cache-Control': 'no-store' },
  })
})
