'use client'

import { useState } from 'react'
import { Film, Play, Tv } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { OFFICIAL_CATALOG, type OfficialCatalogItem } from '@/lib/official-catalog'

function getYouTubeVideoId(href: string): string | null {
  try {
    const url = new URL(href)
    const keys = [...url.searchParams.keys()]
    const explicitPort = /^https:\/\/[^/?#]*:\d+(?:[/?#]|$)/i.test(href)
    if (
      url.protocol !== 'https:' || url.hostname !== 'www.youtube.com' ||
      url.pathname !== '/watch' || url.username || url.password || url.port ||
      explicitPort || url.hash || keys.length !== 1 || keys[0] !== 'v'
    ) return null

    const id = url.searchParams.get('v')
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}

function KindIcon({ kind }: { kind: OfficialCatalogItem['kind'] }) {
  return kind === 'Filme'
    ? <Film className="size-4" aria-hidden="true" />
    : <Tv className="size-4" aria-hidden="true" />
}

function CatalogGroup({
  id,
  title,
  items,
  onPlay,
}: {
  id: string
  title: string
  items: OfficialCatalogItem[]
  onPlay: (item: OfficialCatalogItem) => void
}) {
  const embeddableItems = items.filter(item => getYouTubeVideoId(item.href))
  if (embeddableItems.length === 0) return null

  return (
    <section aria-labelledby={`${id}-title`} className="space-y-3">
      <div className="flex items-baseline gap-2.5 px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto">
        <h3 id={`${id}-title`} className="font-display text-lg font-semibold tracking-tight">
          {title}
        </h3>
        <span className="text-caption text-muted-foreground font-mono">{embeddableItems.length}</span>
      </div>

      <div className="fade-x flex gap-3 sm:gap-4 overflow-x-auto scrollbar-hide px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto pb-2">
        {embeddableItems.map(item => (
          <article
            key={`${item.platform}-${item.title}`}
            className="flex min-h-56 w-64 shrink-0 flex-col rounded-xl border border-primary/15 bg-card p-4 transition-colors hover:border-primary/35"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                <KindIcon kind={item.kind} />
                {item.kind}
              </span>
              <span className="rounded-full border border-border/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Grátis
              </span>
            </div>

            <h4 className="mb-2 line-clamp-3 text-base font-semibold leading-snug">{item.title}</h4>
            {item.duration ? <p className="mb-1 text-xs text-muted-foreground">Duração: {item.duration}</p> : null}
            <p className="mb-1 text-sm text-muted-foreground">{item.language}</p>
            <p className="mb-4 text-xs text-muted-foreground">Fonte: {item.platform} · YouTube</p>

            <button
              type="button"
              onClick={() => onPlay(item)}
              className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-primary/35 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Play className="size-4 fill-current" aria-hidden="true" />
              Assistir no VyxFlix
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}

export function OfficialCatalogRow() {
  const [playing, setPlaying] = useState<OfficialCatalogItem | null>(null)
  const freeItems = OFFICIAL_CATALOG.filter(item => item.access === 'Grátis' && getYouTubeVideoId(item.href))
  const videoId = playing ? getYouTubeVideoId(playing.href) : null

  return (
    <>
      <section aria-labelledby="official-catalog-title" className="space-y-5">
        <div className="flex items-baseline gap-2.5 px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto">
          <Film className="size-5 text-primary" aria-hidden="true" />
          <h2 id="official-catalog-title" className="font-display text-h3 font-semibold tracking-tight">
            Filmes gratuitos para assistir no VyxFlix
          </h2>
          <span className="text-caption text-muted-foreground font-mono">{freeItems.length}</span>
        </div>

        <CatalogGroup id="official-free" title="Vídeos de canais oficiais — reprodução incorporada" items={freeItems} onPlay={setPlaying} />

        <p className="px-4 text-xs text-muted-foreground sm:px-6 lg:px-8 max-w-screen-2xl mx-auto">
          A reprodução abre dentro do VyxFlix por meio do player oficial do YouTube; você não é enviado para outra página. A disponibilidade, a faixa de áudio e a reprodução podem variar conforme o canal.
        </p>
      </section>

      <Dialog open={!!playing && !!videoId} onOpenChange={open => { if (!open) setPlaying(null) }}>
        {playing && videoId && (
          <DialogContent className="max-h-[92vh] w-[95vw] max-w-4xl overflow-y-auto">
            <DialogTitle>{playing.title}</DialogTitle>
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`}
                title={`${playing.title} — reprodução incorporada no VyxFlix`}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <p className="text-xs text-muted-foreground">Fonte: {playing.platform} · vídeo publicado no YouTube. Os direitos permanecem com os respectivos titulares.</p>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
