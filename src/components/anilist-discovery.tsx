'use client'

import { FormEvent, useState } from 'react'
import { BookOpen, ExternalLink, Search, Sparkles } from 'lucide-react'
import type { AnimeCatalogEntry } from '@/lib/anilist-core.mjs'

type CatalogResponse = { items: AnimeCatalogEntry[]; sourceAvailable: boolean }

export function AniListDiscovery() {
  const [query, setQuery] = useState('')
  const [items, setItems] = useState<AnimeCatalogEntry[]>([])
  const [loaded, setLoaded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [available, setAvailable] = useState(true)
  const [error, setError] = useState('')

  async function loadCatalog(event?: FormEvent, popular = false) {
    event?.preventDefault()
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (!popular && query.trim()) params.set('q', query.trim().slice(0, 80))
      const response = await fetch(`/api/anilist${params.size ? `?${params}` : ''}`)
      if (!response.ok) throw new Error('Não foi possível consultar o catálogo agora.')
      const result = await response.json() as CatalogResponse
      setItems(Array.isArray(result.items) ? result.items : [])
      setAvailable(result.sourceAvailable === true)
      setLoaded(true)
    } catch {
      setItems([])
      setAvailable(false)
      setLoaded(true)
      setError('O catálogo AniList está indisponível no momento. Tente novamente mais tarde.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section aria-labelledby="anilist-title" className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-primary/20 bg-card p-5 sm:p-7">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1">
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
              <span className="text-caption font-semibold text-primary">DESCOBERTA DE ANIMES</span>
            </div>
            <h2 id="anilist-title" className="text-h2 font-semibold tracking-tight">Catálogo AniList</h2>
            <p className="mt-1 max-w-2xl text-body-sm text-muted-foreground">
              Metadados e fichas informativas de animes, consultados sob demanda na API oficial AniList.
            </p>
          </div>
          <div className="flex max-w-md items-start gap-2 rounded-xl border border-border/60 bg-muted/50 p-3 text-body-sm text-muted-foreground" role="note">
            <BookOpen className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>catálogo informativo, disponibilidade/áudio não verificados</span>
          </div>
        </div>

        <form onSubmit={loadCatalog} className="flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="anilist-search">Buscar anime no AniList</label>
          <input
            id="anilist-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={80}
            placeholder="Buscar pelo nome de um anime"
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-4 text-body outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
          <button type="submit" disabled={loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground disabled:opacity-60">
            <Search className="size-4" aria-hidden="true" />
            {loading ? 'Consultando…' : 'Buscar no AniList'}
          </button>
          {!loaded && <button type="button" disabled={loading} onClick={() => void loadCatalog(undefined, true)} className="min-h-11 rounded-xl border border-border px-4 text-body-sm hover:bg-muted disabled:opacity-60">Ver populares</button>}
        </form>

        {error && <p className="mt-4 text-body-sm text-destructive" role="status">{error}</p>}
        {loaded && !available && !error && <p className="mt-4 text-body-sm text-muted-foreground" role="status">AniList não respondeu. O restante do VyxFlix continua disponível.</p>}
        {loaded && available && items.length === 0 && !error && <p className="mt-4 text-body-sm text-muted-foreground" role="status">Nenhum anime encontrado. Tente outro título.</p>}

        {items.length > 0 && (
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
            {items.map((anime) => (
              <li key={anime.id} className="flex min-h-36 gap-3 overflow-hidden rounded-2xl border border-border/70 bg-background p-3">
                {anime.image ? <img src={anime.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-32 w-22 shrink-0 rounded-lg object-cover" /> : <div className="flex h-32 w-22 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><BookOpen className="size-6" aria-hidden="true" /></div>}
                <div className="flex min-w-0 flex-col items-start">
                  <h3 className="line-clamp-2 font-semibold leading-snug">{anime.title}</h3>
                  <p className="mt-1 text-caption text-muted-foreground">{[anime.year, anime.format, anime.score !== null ? `Nota ${anime.score}/100` : null].filter(Boolean).join(' · ') || 'Dados informativos'}</p>
                  {anime.genres.length > 0 && <p className="mt-1 line-clamp-1 text-caption text-muted-foreground">{anime.genres.join(' · ')}</p>}
                  {anime.description && <p className="mt-2 line-clamp-2 text-body-sm text-muted-foreground">{anime.description}</p>}
                  <a href={anime.infoUrl} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-2 text-body-sm font-medium text-primary underline-offset-4 hover:underline">
                    Ver ficha no AniList <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-caption text-muted-foreground">Esta seção não fornece nem inicia reprodução. Os identificadores AniList ficam isolados e não são tratados como IDs do TMDB.</p>
      </div>
    </section>
  )
}
