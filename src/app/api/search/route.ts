import { NextResponse } from 'next/server'
import { withErrors, ok, validate } from '@/lib/api'
import { rateLimit, getClientIp } from '@/lib/rate-limit'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const QuerySchema = z.object({
  q: z.string().min(1).max(100),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  type: z.enum(['multi', 'movie', 'tv']).default('multi'),
})

export const GET = withErrors(async (req: Request) => {
  const ip = getClientIp(req)
  const rl = rateLimit(`search:${ip}`, { limit: 30, windowMs: 60_000 })
  if (!rl.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const { searchParams } = new URL(req.url)
  const parsed = validate(QuerySchema, {
    q: searchParams.get('q') ?? '',
    page: searchParams.get('page') ?? '1',
    type: searchParams.get('type') ?? 'multi',
  })
  if (!parsed.ok) return parsed.response

  // Catalog search is limited to the client-side official PT-BR whitelist.
  return ok({ page: 1, totalPages: 0, totalResults: 0, results: [] })
})
