/** Explicit title-level Premium catalog, keyed by exact TMDB movie IDs. */
export const PREMIUM_TITLE_ALLOWLIST = [
  { mediaType: 'movie', tmdbId: 1003596, title: 'Avengers: Doomsday' },
  { mediaType: 'movie', tmdbId: 969681, title: 'Spider-Man: Brand New Day' },
  { mediaType: 'movie', tmdbId: 1153576, title: 'Street Fighter (2026)' },
  { mediaType: 'movie', tmdbId: 1170608, title: 'Dune: Part Three' },
  { mediaType: 'movie', tmdbId: 155, title: 'The Dark Knight' },
  { mediaType: 'movie', tmdbId: 129, title: 'Spirited Away' },
  { mediaType: 'movie', tmdbId: 603, title: 'The Matrix' },
  { mediaType: 'movie', tmdbId: 157336, title: 'Interstellar' },
  { mediaType: 'movie', tmdbId: 27205, title: 'Inception' },
] as const

export type PremiumTitle = (typeof PREMIUM_TITLE_ALLOWLIST)[number]

export function getPremiumTitle(mediaType: string, tmdbId: number): PremiumTitle | undefined {
  return PREMIUM_TITLE_ALLOWLIST.find(title => title.mediaType === mediaType && title.tmdbId === tmdbId)
}

export function isPremiumTitleRestricted(mediaType: string, tmdbId: number, plan: 'free' | 'premium'): boolean {
  return plan !== 'premium' && getPremiumTitle(mediaType, tmdbId) !== undefined
}

export type PremiumAccessSnapshot = {
  plan: 'free' | 'premium'
  premiumEnabled: boolean
  authenticated: boolean
  verified: boolean
}

export function getPremiumTitleDenial(
  mediaType: string,
  tmdbId: number,
  access: PremiumAccessSnapshot,
) {
  const title = getPremiumTitle(mediaType, tmdbId)
  if (!title || !isPremiumTitleRestricted(mediaType, tmdbId, access.plan)) return null

  const verificationState = !access.premiumEnabled
    ? 'not_configured'
    : !access.authenticated
      ? 'not_authenticated'
      : !access.verified
        ? 'unavailable'
        : 'role_missing'

  return {
    error: `“${title.title}” exige o plano Premium para reprodução.`,
    code: 'PREMIUM_TITLE_REQUIRED',
    verificationState,
    requiredPlan: 'premium',
    mediaType: title.mediaType,
    tmdbId: title.tmdbId,
    title: title.title,
  }
}
