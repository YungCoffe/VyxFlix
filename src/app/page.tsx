'use client'

import { useQuery } from '@tanstack/react-query'
import { HeroBanner, HeroSkeleton, type HeroSlide } from '@/components/hero-banner'
import { CarouselRow, type CarouselItem } from '@/components/carousel'
import { PeopleRow, type PeopleItem } from '@/components/people-row'
import { TrendingUp, Film, Tv, Star, Flame, ContinueWatchingIcon, Bookmark, Sparkles } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { ChevronRight, Swords, Calendar } from 'lucide-react'
import { useUIStore } from '@/lib/store'
import { GenreChipsRow } from '@/components/genre-chips-row'
import { EmptyStatePrompt } from '@/components/empty-state-prompt'
import { prefersReducedMotion } from '@/lib/motion'
import { CompassMark } from '@/components/compass-mark'
import { CompassLoader } from '@/components/compass-loader'
import { OfficialCatalogRow } from '@/components/official-catalog-row'
import { VerifiedCatalogExpansion } from '@/components/verified-catalog-expansion'
import { YouTube100Catalog } from '@/components/youtube-100-catalog'

interface HomeData {
  hero: HeroSlide[]
  trending: CarouselItem[]
  trendingMovies: CarouselItem[]
  trendingTv: CarouselItem[]
  popularMovies: CarouselItem[]
  popularTv: CarouselItem[]
  topRatedMovies: CarouselItem[]
  topRatedTv: CarouselItem[]
  anime: CarouselItem[]
  continueWatching: (CarouselItem & { progress: number; episodeLabel?: string; season?: number; episode?: number })[]
  myList: CarouselItem[]
  topPicks: CarouselItem[]
  trendingPeople: PeopleItem[]
  whatsNew: CarouselItem[]
  comingSoon: CarouselItem[]
}

export default function Home() {
  const setSettingsOpen = useUIStore(s => s.setSettingsOpen)
  const openTitleDetail = useUIStore(s => s.openTitleDetail)
  const scrollToTrending = () =>
    document.getElementById('trending')?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  const { data, isLoading, error } = useQuery<HomeData>({
    queryKey: ['home'],
    queryFn: async () => {
      const res = await fetch('/api/home')
      if (!res.ok) throw new Error('Não foi possível carregar os dados da página inicial')
      return res.json()
    },
    staleTime: 5 * 60_000,
  })

  if (isLoading) {
    return (
      <div className="flex-1">
        <div className="relative">
          <HeroSkeleton />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4">
            <CompassLoader size={110} label="Preparando sua jornada" />
          </div>
        </div>
        <div className="space-y-10 py-10">
          <OfficialCatalogRow />
          <VerifiedCatalogExpansion />
          <YouTube100Catalog />
          {[1, 2, 3].map(i => (
            <div key={i}>
              <div className="h-7 w-48 rounded shimmer mb-4 mx-4 sm:mx-6 lg:mx-8" />
              <div className="flex gap-4 overflow-hidden px-4 sm:px-6 lg:px-8">
                {Array.from({ length: 8 }).map((_, j) => (
                  <div key={j} className="w-40 sm:w-44 shrink-0 rounded-xl overflow-hidden bg-card border border-border/40">
                    <div className="aspect-poster shimmer" />
                    <div className="p-2.5 space-y-1.5">
                      <div className="h-3 w-3/4 rounded shimmer" />
                      <div className="h-2.5 w-1/3 rounded shimmer" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="flex-1 space-y-10 py-10">
        <div className="flex items-center justify-center p-8">
          <div className="text-center max-w-md flex flex-col items-center gap-4">
            <CompassLoader status={false} />
            <div>
              <h2 className="text-h3 font-display font-semibold mb-2">Não foi possível carregar a página</h2>
              <p className="text-muted-foreground mb-4">
                Não foi possível acessar o TMDB. Verifique sua conexão e tente novamente.
              </p>
              <Button onClick={() => window.location.reload()} className="rounded-full">
                Tentar novamente
              </Button>
            </div>
          </div>
        </div>
        <OfficialCatalogRow />
        <VerifiedCatalogExpansion />
        <YouTube100Catalog />
      </div>
    )
  }

  return (
    <div className="flex-1">
      <HeroBanner slides={data.hero} />

      <div className="space-y-14 py-10">
        {/* Continue Watching - show if user has history, otherwise show empty-state prompt */}
        {data.continueWatching && data.continueWatching.length > 0 ? (
          <CarouselRow
            title="Continuar assistindo"
            items={data.continueWatching}
            icon={<ContinueWatchingIcon className="size-5 text-primary" />}
            variant="progress"
            sectionId="continue-watching"
          />
        ) : (
          <EmptyStatePrompt
            icon={<ContinueWatchingIcon className="size-6 text-primary" />}
            title="Seu histórico está vazio"
            description="Escolha um filme ou uma série para começar. Seu progresso ficará salvo aqui para você continuar de onde parou."
            actionLabel="Explorar em alta"
            onAction={scrollToTrending}
          />
        )}

        {/* My List - show if user has watchlist, otherwise show empty-state prompt */}
        {data.myList && data.myList.length > 0 ? (
          <CarouselRow
            title="Minha lista"
            items={data.myList}
            icon={<Bookmark className="size-5 text-primary" />}
            sectionId="my-list"
          />
        ) : (
          <EmptyStatePrompt
            icon={<Bookmark className="size-6 text-primary" />}
            title="Sua lista está vazia"
            description="Toque no botão + em qualquer pôster para salvar títulos e assistir depois."
            actionLabel="Descobrir títulos"
            onAction={scrollToTrending}
          />
        )}

        {/* Top Picks for You - personalized based on watch history genres */}
        {data.topPicks && data.topPicks.length > 0 && (
          <CarouselRow
            title="Recomendados para você"
            items={data.topPicks}
            icon={<Sparkles className="size-5 text-accent" />}
            sectionId="top-picks"
          />
        )}

        <CarouselRow
          title="Em alta nesta semana"
          items={data.trending}
          icon={<TrendingUp className="size-5 text-primary" />}
          sectionId="trending"
        />

        {/* Genre quick-access chips + I'm Feeling Lucky */}
        <GenreChipsRow onLucky={() => {
          // Pick a random title from trending and open its detail
          if (data.trending.length > 0) {
            const random = data.trending[Math.floor(Math.random() * data.trending.length)]
            openTitleDetail(random.type, random.id)
          }
        }} />

        <CarouselRow
          title="Filmes populares"
          items={data.popularMovies}
          icon={<Flame className="size-5 text-primary" />}
          sectionId="movies"
        />

        <CarouselRow
          title="Séries populares"
          items={data.popularTv}
          icon={<Tv className="size-5 text-accent" />}
          sectionId="tv"
        />

        {/* Anime section */}
        {data.anime && data.anime.length > 0 && (
          <CarouselRow
            title="Destaques de anime"
            items={data.anime}
            icon={<Sparkles className="size-5 text-primary" />}
            sectionId="anime"
          />
        )}

        <OfficialCatalogRow />
        <VerifiedCatalogExpansion />
        <YouTube100Catalog />

        {/* Trending People */}
        {data.trendingPeople && data.trendingPeople.length > 0 && (
          <PeopleRow items={data.trendingPeople} />
        )}

        <CarouselRow
          title="Filmes mais bem avaliados"
          items={data.topRatedMovies}
          icon={<Star className="size-5 text-primary" />}
        />

        <CarouselRow
          title="Séries mais bem avaliadas"
          items={data.topRatedTv}
          icon={<Star className="size-5 text-accent" />}
        />

        <CarouselRow
          title="Filmes em alta"
          items={data.trendingMovies}
          icon={<Film className="size-5 text-primary" />}
        />

        <CarouselRow
          title="Séries em alta"
          items={data.trendingTv}
          icon={<Tv className="size-5 text-accent" />}
        />

        {/* Coming Soon */}
        {data.comingSoon && data.comingSoon.length > 0 && (
          <CarouselRow
            title="Em breve"
            items={data.comingSoon}
            icon={<Calendar className="size-5 text-accent" />}
            sectionId="coming-soon"
          />
        )}

        {/* CTA strip */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto py-4">
          <div className="grid gap-8 overflow-hidden rounded-3xl border border-primary/15 bg-card p-8 sm:p-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(14rem,0.9fr)] lg:items-center lg:p-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
                <Swords className="size-3.5 text-primary" />
                <span className="text-caption text-primary font-semibold">EXPANDA SUA CONFIGURAÇÃO</span>
              </div>
              <h2 className="text-h2 font-semibold tracking-tight mb-3">
                Conecte seu <span className="text-gradient-gold">armazenamento em nuvem</span>
              </h2>
              <p className="text-body-lg text-muted-foreground mb-6 leading-relaxed">
                Conecte sua conta Real-Debrid, Premiumize ou AllDebrid para reproduzir
                conteúdo da nuvem em alta velocidade. Combine com uma instância própria
                do Jackett ou Prowlarr para indexar sua biblioteca de mídia.
              </p>
              <Button
                size="lg"
                className="rounded-full shadow-gold hover:scale-105 transition-transform"
                onClick={() => setSettingsOpen(true)}
              >
                Configurar fontes
                <ChevronRight className="size-4 ml-1" />
              </Button>
            </div>

            <div className="flex min-h-48 items-center justify-center lg:min-h-72 lg:justify-end">
              <CompassMark
                size={160}
                variant="hero"
                aria-hidden="true"
                className="text-primary/10"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
