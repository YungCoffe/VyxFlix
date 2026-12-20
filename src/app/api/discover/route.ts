import { NextResponse } from 'next/server'
import { withErrors, ok, validate } from '@/lib/api'
import { rateLimit, getClientIp } from '@/lib/rate-limit'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const Schema = z.object({
  type: z.enum(['movie', 'tv']).default('movie'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  genres: z.string().optional(),
  year: z.coerce.number().int().min(1900).max(2100).optional(),
  rating: z.coerce.number().min(0).max(10).optional(),
  sort: z.string().default('popularity.desc'),
  country: z.string().optional(),
  language: z.string().optional(),
})

export const GET = withErrors(async (req: Request) => {
  const ip = getClientIp(req)
  const rl = rateLimit(`discover:${ip}`, { limit: 30, windowMs: 60_000 })
  if (!rl.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const { searchParams } = new URL(req.url)
  const parsed = validate(Schema, {
    type: searchParams.get('type') ?? 'movie',
    page: searchParams.get('page') ?? '1',
    genres: searchParams.get('genres') ?? undefined,
    year: searchParams.get('year') ?? undefined,
    rating: searchParams.get('rating') ?? undefined,
    sort: searchParams.get('sort') ?? 'popularity.desc',
    country: searchParams.get('country') ?? undefined,
    language: searchParams.get('language') ?? undefined,
  })
  if (!parsed.ok) return parsed.response

  // No generic TMDB discovery is exposed in the PT-BR-only preview.
  return ok({ page: 1, totalPages: 0, totalResults: 0, results: [] })
})
