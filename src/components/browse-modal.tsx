'use client'

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useUIStore } from '@/lib/store'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { PosterGrid } from '@/components/carousel'
import { X, Film, Tv, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { revealChildren } from '@/lib/motion'
import { CompassMark } from '@/components/compass-mark'
import { useLanguage } from '@/lib/i18n'

interface DiscoverResult {
  id: number
  type: 'movie' | 'tv'
  title: string
  posterPath: string | null
  backdropPath: string | null
  year: string
  rating: number
  overview: string
}

interface DiscoverResponse {
  page: number
  totalPages: number
  totalResults: number
  results: DiscoverResult[]
}

const SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Mais populares' },
  { value: 'popularity.asc', label: 'Menos populares' },
  { value: 'vote_average.desc', label: 'Melhor avaliados' },
  { value: 'vote_average.asc', label: 'Pior avaliados' },
  { value: 'primary_release_date.desc', label: 'Mais recentes' },
  { value: 'primary_release_date.asc', label: 'Mais antigos' },
  { value: 'revenue.desc', label: 'Maior bilheteria' },
  { value: 'title.asc', label: 'A → Z' },
]

const TV_SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Mais populares' },
  { value: 'popularity.asc', label: 'Menos populares' },
  { value: 'vote_average.desc', label: 'Melhor avaliados' },
  { value: 'vote_average.asc', label: 'Pior avaliados' },
  { value: 'first_air_date.desc', label: 'Mais recentes' },
  { value: 'first_air_date.asc', label: 'Mais antigos' },
  { value: 'name.asc', label: 'A → Z' },
]

const YEARS = Array.from({ length: 80 }, (_, i) => new Date().getFullYear() - i)
// TMDB filters by original-language code here; this is not an audio/subtitle selector.
const ORIGINAL_LANGUAGES = [
  { code: 'pt', label: 'Português' },
  { code: 'en', label: 'Inglês' },
  { code: 'es', label: 'Espanhol' },
  { code: 'ja', label: 'Japonês' },
  { code: 'ko', label: 'Coreano' },
  { code: 'fr', label: 'Francês' },
  { code: 'de', label: 'Alemão' },
  { code: 'it', label: 'Italiano' },
  { code: 'hi', label: 'Hindi' },
  { code: 'zh', label: 'Chinês' },
]

const GENRE_LABELS: Record<string, string> = {
  Action: 'Ação', Adventure: 'Aventura', Animation: 'Animação', Comedy: 'Comédia',
  Crime: 'Crime', Documentary: 'Documentário', Drama: 'Drama', Family: 'Família',
  Fantasy: 'Fantasia', History: 'História', Horror: 'Terror', Music: 'Música',
  Mystery: 'Mistério', Romance: 'Romance', 'Science Fiction': 'Ficção científica',
  'TV Movie': 'Telefilme', Thriller: 'Suspense', War: 'Guerra', Western: 'Faroeste',
  'Action & Adventure': 'Ação e aventura', Kids: 'Infantil', News: 'Notícias',
  Reality: 'Reality show', 'Sci-Fi & Fantasy': 'Ficção científica e fantasia',
  Soap: 'Novela', Talk: 'Entrevista', 'War & Politics': 'Guerra e política',
}


export function BrowseModal() {
  const { t, language } = useLanguage()
  const open = useUIStore(s => s.browseOpen)
  const setOpen = useUIStore(s => s.setBrowseOpen)
  const filters = useUIStore(s => s.browseFilters)
  const setFilters = useUIStore(s => s.setBrowseFilters)

  const [page, setPage] = useState(1)

  // Fetch genres for the current type
  const { data: genresData } = useQuery({
    queryKey: ['genres', filters.type],
    queryFn: async () => {
      const res = await fetch(`/api/genres?type=${filters.type}`)
      if (!res.ok) return { genres: [] }
      return res.json()
    },
    staleTime: 10 * 60_000,
  })

  // Fetch discover results
  const { data, isLoading, isFetching } = useQuery<DiscoverResponse>({
    queryKey: ['discover', filters, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        type: filters.type,
        page: String(page),
        sort: filters.sort,
      })
      if (filters.genre) params.set('genres', String(filters.genre))
      if (filters.year) params.set('year', String(filters.year))
      if (filters.rating) params.set('rating', String(filters.rating))
      if (filters.language) params.set('language', filters.language)
      const res = await fetch(`/api/discover?${params}`)
      if (!res.ok) throw new Error('Failed')
      return res.json()
    },
    staleTime: 60_000,
  })

  const handleTypeChange = (type: 'movie' | 'tv') => {
    setFilters({ ...filters, type, genre: undefined, sort: type === 'tv' ? 'popularity.desc' : 'popularity.desc' })
    setPage(1)
  }

  const handleGenreToggle = (genreId: number) => {
    setFilters({ ...filters, genre: filters.genre === genreId ? undefined : genreId })
    setPage(1)
  }

  const handleYearChange = (year: number | undefined) => {
    setFilters({ ...filters, year })
    setPage(1)
  }

  const handleRatingChange = (rating: number) => {
    setFilters({ ...filters, rating: rating === 0 ? undefined : rating })
    setPage(1)
  }

  const handleLanguageChange = (language: string) => {
    setFilters({ ...filters, language: language === 'all' ? undefined : language })
    setPage(1)
  }

  const handleSortChange = (sort: string) => {
    setFilters({ ...filters, sort })
    setPage(1)
  }

  const handleReset = () => {
    setFilters({ type: filters.type, sort: 'popularity.desc' })
    setPage(1)
  }

  const sortOptions = filters.type === 'tv' ? TV_SORT_OPTIONS : SORT_OPTIONS

  const activeFilterCount = [
    filters.genre,
    filters.year,
    filters.rating,
    filters.language,
  ].filter(Boolean).length
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open && contentRef.current) revealChildren(contentRef.current, { y: 12, staggerMs: 50 })
  }, [open, filters.type, filters.genre, filters.year, filters.rating, filters.language, page])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent showCloseButton={false} className="max-w-7xl w-[calc(100vw-1rem)] sm:w-[95vw] h-[90dvh] max-h-[90dvh] p-0 gap-0 overflow-hidden glass-strong border border-border/60 rounded-2xl sm:rounded-3xl flex flex-col">
        <DialogTitle className="sr-only">Explorar catálogo</DialogTitle>

        {/* Header */}
        <div className="px-3 sm:px-6 py-3 sm:py-4 border-b border-border/60 flex items-center justify-between gap-2 shrink-0">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <CompassMark size={20} variant="bare" className="text-primary" />
            <h2 className="min-w-0 text-base sm:text-h4 font-semibold leading-tight">{t('Explorar catálogo')}</h2>
            {data && (
              <Badge variant="secondary" className="rounded-full">
                {data.totalResults.toLocaleString(language)} {t('títulos')}
              </Badge>
            )}
          </div>
          <Button variant="ghost" size="icon" className="size-10 shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => setOpen(false)} aria-label={t('Fechar')}>
            <X className="size-5" />
          </Button>
        </div>

        {/* Filters bar */}
        <div className="max-h-[38dvh] overflow-y-auto px-3 sm:px-6 py-3 border-b border-border/60 bg-muted/30 shrink-0 sm:max-h-none sm:overflow-visible">
          <div className="flex flex-wrap items-center gap-3">
            {/* Type toggle */}
            <div className="flex items-center gap-1 p-1 rounded-full bg-muted">
              <Button
                size="sm"
                variant={filters.type === 'movie' ? 'default' : 'ghost'}
                className={cn('rounded-full h-8 px-4 gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', filters.type === 'movie' && 'bg-primary text-primary-foreground')}
                onClick={() => handleTypeChange('movie')}
              >
                <Film className="size-3.5" /> {t('Filmes')}
              </Button>
              <Button
                size="sm"
                variant={filters.type === 'tv' ? 'default' : 'ghost'}
                className={cn('rounded-full h-8 px-4 gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', filters.type === 'tv' && 'bg-primary text-primary-foreground')}
                onClick={() => handleTypeChange('tv')}
              >
                <Tv className="size-3.5" /> {t('Séries')}
              </Button>
            </div>

            {/* Year select */}
            <Select
              value={filters.year ? String(filters.year) : 'all'}
              onValueChange={(v) => handleYearChange(v === 'all' ? undefined : parseInt(v, 10))}
            >
              <SelectTrigger className="w-[120px] h-9 rounded-full focus-visible:ring-2 focus-visible:ring-ring">
                <SelectValue placeholder="Ano" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('Qualquer ano')}</SelectItem>
                {YEARS.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
              </SelectContent>
            </Select>

            {/* TMDB original language filter, not playback audio/subtitle selection */}
            <Select
              value={filters.language ?? 'all'}
              onValueChange={handleLanguageChange}
            >
              <SelectTrigger className="w-[160px] h-9 rounded-full focus-visible:ring-2 focus-visible:ring-ring" aria-label={t('Idioma original do título')}>
                <SelectValue placeholder={t('Idioma original')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('Qualquer idioma')}</SelectItem>
                {ORIGINAL_LANGUAGES.map(language => (
                  <SelectItem key={language.code} value={language.code}>{t(language.label)}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Rating slider */}
            <div className="flex items-center gap-2 px-3 h-9 rounded-full bg-background border border-border">
              <span className="text-xs text-muted-foreground font-medium">★ ≥</span>
              <Slider
                value={[filters.rating ?? 0]}
                onValueChange={([v]) => handleRatingChange(v)}
                min={0}
                max={9}
                step={1}
                className="w-24"
              />
              <span className="text-xs font-mono w-4">{filters.rating ?? 0}</span>
            </div>

            {/* Sort */}
            <Select value={filters.sort} onValueChange={handleSortChange}>
              <SelectTrigger className="w-[160px] h-9 rounded-full focus-visible:ring-2 focus-visible:ring-ring">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map(o => <SelectItem key={o.value} value={o.value}>{t(o.label)}</SelectItem>)}
              </SelectContent>
            </Select>

            {/* Reset */}
            {activeFilterCount > 0 && (
              <Button size="sm" variant="ghost" className="rounded-full h-9 gap-1.5 text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={handleReset}>
                <RotateCcw className="size-3.5" />
                {t('Limpar (')}{activeFilterCount})
              </Button>
            )}
          </div>

          {/* Genre chips */}
          {genresData?.genres?.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              {genresData.genres.map((g: { id: number; name: string }) => (
                <button
                  key={g.id}
                  onClick={() => handleGenreToggle(g.id)}
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    filters.genre === g.id
                      ? 'bg-primary text-primary-foreground shadow-gold'
                      : 'bg-background border border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
                  )}
                >
                  {t(GENRE_LABELS[g.name] ?? g.name)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results grid */}
        <div className="flex-1 overflow-y-auto">
          <div ref={contentRef} className="p-3 sm:p-6">
            {isLoading ? (
              <PosterGrid items={[]} loading emptyMessage="" />
            ) : !data || data.results.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <CompassMark size={56} variant="hero" animated className="mb-4 text-muted-foreground/40" />
                <p className="text-muted-foreground">{t('Nenhum título corresponde a estes filtros.')}</p>
                <Button variant="outline" className="rounded-full mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={handleReset}>
                  {t('Limpar filtros')}
                </Button>
              </div>
            ) : (
              <>
                <PosterGrid items={data.results} />
                {/* Pagination */}
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    disabled={page === 1 || isFetching}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                  >
                    {t('Anterior')}
                  </Button>
                  <span className="text-body-sm text-muted-foreground px-3">
                    {t('Página')} {page} {t('de')} {Math.min(data.totalPages, 500)}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    disabled={page >= data.totalPages || page >= 500 || isFetching}
                    onClick={() => setPage(p => p + 1)}
                  >
                    {t('Próxima')}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
