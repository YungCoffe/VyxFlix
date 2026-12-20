import { NextResponse } from 'next/server'
import type { PlaybackAccess } from '@/lib/access-control'
import { getPremiumTitleDenial } from '@/lib/premium-titles'

/**
 * Returns an HTTP 403 only when this exact title is protected and the supplied
 * server-verified entitlement is not Premium. No title metadata is required.
 */
export function premiumTitleAccessResponse(
  mediaType: string,
  tmdbId: number,
  access: PlaybackAccess,
) {
  const denial = getPremiumTitleDenial(mediaType, tmdbId, access)
  if (!denial) return null

  return NextResponse.json(denial, {
    status: 403,
    headers: { 'Cache-Control': 'no-store' },
  })
}
