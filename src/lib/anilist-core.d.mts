export const ANILIST_ENDPOINT: string
export const ANILIST_RESULT_LIMIT: number
export type AnimeCatalogEntry = {
  id: number
  title: string
  description: string
  image: string | null
  year: number | null
  format: string | null
  status: string | null
  genres: string[]
  score: number | null
  infoUrl: string
}
export function normalizeAniListMedia(media: unknown): AnimeCatalogEntry | null
export function parseAniListResponse(payload: unknown): AnimeCatalogEntry[]
export function normalizeSearchQuery(value: unknown): string | null
export function fetchAniListCatalog(query: string | null, fetchImpl?: typeof fetch): Promise<AnimeCatalogEntry[]>
