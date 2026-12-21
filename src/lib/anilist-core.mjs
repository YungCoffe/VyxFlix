export const ANILIST_ENDPOINT = 'https://graphql.anilist.co'
export const ANILIST_RESULT_LIMIT = 12

const SEARCH_QUERY = `query VyxflixAnimeCatalog($search: String, $page: Int, $perPage: Int) {
  Page(page: $page, perPage: $perPage) {
    media(type: ANIME, isAdult: false, search: $search, sort: POPULARITY_DESC) {
      id
      isAdult
      title { romaji english native }
      description(asHtml: false)
      coverImage { large }
      seasonYear
      format
      status
      genres
      averageScore
      siteUrl
    }
  }
}`

const cleanText = (value, maxLength = 500) => {
  if (typeof value !== 'string') return ''
  return value.replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength)
}

function safeImage(value) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === 's4.anilist.co' ? url.toString() : null
  } catch {
    return null
  }
}

export function normalizeAniListMedia(media) {
  if (!media || typeof media !== 'object' || media.isAdult !== false || !Number.isSafeInteger(media.id) || media.id <= 0) return null
  const title = media.title && typeof media.title === 'object'
    ? cleanText(media.title.english) || cleanText(media.title.romaji) || cleanText(media.title.native)
    : ''
  if (!title) return null
  const year = Number.isInteger(media.seasonYear) && media.seasonYear >= 1900 && media.seasonYear <= 2200 ? media.seasonYear : null
  const score = Number.isFinite(media.averageScore) && media.averageScore >= 0 && media.averageScore <= 100
    ? media.averageScore
    : null
  const genres = Array.isArray(media.genres)
    ? media.genres.filter((genre) => typeof genre === 'string').slice(0, 5).map((genre) => cleanText(genre, 32)).filter(Boolean)
    : []

  return {
    id: media.id,
    title,
    description: cleanText(media.description, 320),
    image: safeImage(media.coverImage?.large),
    year,
    format: cleanText(media.format, 24) || null,
    status: cleanText(media.status, 24) || null,
    genres,
    score,
    // Construct URL from the validated integer; never trust a returned arbitrary URL.
    infoUrl: `https://anilist.co/anime/${media.id}`,
  }
}

export function parseAniListResponse(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Resposta AniList inválida')
  if (Array.isArray(payload.errors) && payload.errors.length > 0) throw new Error('Erro GraphQL AniList')
  const media = payload?.data?.Page?.media
  if (!Array.isArray(media)) throw new Error('Resposta AniList inválida')
  return media.map(normalizeAniListMedia).filter(Boolean).slice(0, ANILIST_RESULT_LIMIT)
}

export function normalizeSearchQuery(value) {
  if (typeof value !== 'string') return null
  const query = value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80)
  return query || null
}

export async function fetchAniListCatalog(query, fetchImpl = fetch) {
  const response = await fetchImpl(ANILIST_ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      query: SEARCH_QUERY,
      variables: { search: query, page: 1, perPage: ANILIST_RESULT_LIMIT },
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(7000),
  })
  if (!response.ok) throw new Error(`AniList respondeu HTTP ${response.status}`)
  const payload = await response.json()
  return parseAniListResponse(payload)
}
