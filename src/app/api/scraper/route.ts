import { NextResponse } from 'next/server'
import { withErrors, ok, validate, fail } from '@/lib/api'
import { rateLimit, getClientIp } from '@/lib/rate-limit'
import { getOrCreateUser } from '@/lib/user'
import { db } from '@/lib/db'
import { encrypt } from '@/lib/crypto'
import { SCRAPER_TYPES } from '@/lib/sources'
import { requirePremiumFeature } from '@/lib/access-control'
import { encryptScraperConfig, isEncryptedScraperConfig, isSafeScraperBaseUrl, sanitizeScraperBaseUrl } from '@/lib/scraper-security'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  name: z.string().min(1).max(80),
  baseUrl: z.string().url().max(500).refine(isSafeScraperBaseUrl, 'Use http(s) without credentials, query, or fragment; store credentials in the encrypted API key/config fields.'),
  type: z.enum(SCRAPER_TYPES.map(s => s.key) as [string, ...string[]]),
  apiKey: z.string().optional(),
  enabled: z.boolean().default(true),
  priority: z.number().int().min(0).max(1000).default(100),
  configJson: z.string().optional(),
})

export const GET = withErrors(async (req: Request) => {
  const ip = getClientIp(req)
  const rl = rateLimit(`scraper:${ip}`, { limit: 60, windowMs: 60_000 })
  if (!rl.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const blocked = await requirePremiumFeature()
  if (blocked) return blocked

  const user = await getOrCreateUser()
  const endpoints = await db.scraperEndpoint.findMany({
    where: { userId: user.id },
    orderBy: { priority: 'asc' },
    // Read configJson only to migrate old plaintext rows; never include it in the response.
    select: { id: true, name: true, baseUrl: true, type: true, enabled: true, priority: true, configJson: true },
  })
  const safeEndpoints = await Promise.all(endpoints.map(async endpoint => {
    if (endpoint.configJson != null && !isEncryptedScraperConfig(endpoint.configJson)) {
      // Compare-and-set avoids overwriting a concurrent edit; new writes are always encrypted.
      await db.scraperEndpoint.updateMany({
        where: { id: endpoint.id, configJson: endpoint.configJson },
        data: { configJson: encryptScraperConfig(endpoint.configJson) },
      })
    }
    return {
      id: endpoint.id,
      name: endpoint.name,
      baseUrl: sanitizeScraperBaseUrl(endpoint.baseUrl),
      type: endpoint.type,
      enabled: endpoint.enabled,
      priority: endpoint.priority,
    }
  }))
  return ok({ endpoints: safeEndpoints, types: SCRAPER_TYPES })
})

export const POST = withErrors(async (req: Request) => {
  const ip = getClientIp(req)
  const rl = rateLimit(`scraper:${ip}`, { limit: 20, windowMs: 60_000 })
  if (!rl.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const blocked = await requirePremiumFeature()
  if (blocked) return blocked

  const user = await getOrCreateUser()
  const body = await req.json().catch(() => null)
  const parsed = validate(BodySchema, body)
  if (!parsed.ok) return parsed.response

  const { apiKey, configJson, ...rest } = parsed.data
  const cfg = await db.scraperEndpoint.create({
    data: {
      userId: user.id,
      ...rest,
      apiKeyEnc: apiKey ? encrypt(apiKey) : null,
      configJson: encryptScraperConfig(configJson),
    },
  })
  return ok({ id: cfg.id }, { status: 201 })
})
