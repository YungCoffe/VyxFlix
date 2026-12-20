'use client'

import { useState } from 'react'
import { Play } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'

type CatalogItem = {
  title: string
  details: string
  source: string
  href: string
}

const films: CatalogItem[] = [
  { title: 'Betão Ronca Ferro', details: 'Anunciado como filme completo · 1h 43min 51s · áudio em português', source: 'Museu Mazzaropi — canal oficial', href: 'https://www.youtube.com/watch?v=mLczK9zHgVw' },
  { title: 'Zé do Periquito', details: 'Anunciado como filme completo · 1h 27min 10s · áudio em português', source: 'Museu Mazzaropi — canal oficial', href: 'https://www.youtube.com/watch?v=UboKqML7Vwo' },
  { title: 'Corgi: Top Dog', details: 'Anunciado como filme completo dublado · 1h 24min 31s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=RwsBU8YFw5E' },
  { title: 'Playmobil: O Filme', details: 'Anunciado como filme completo dublado · 1h 38min 56s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=Pc2Itb1Wp7E' },
  { title: 'Amigos Alienígenas', details: 'Anunciado como filme completo dublado · 1h 25min 42s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=MqiGr5cPP9o' },
  { title: 'Para Sempre Natal', details: 'Anunciado como filme completo dublado · 1h 18min 46s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=R9Xvr7PwrP4' },
  { title: 'A Garota Artificial', details: 'Anunciado como filme completo dublado · 1h 32min 54s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=uMwRS4Wbs1k' },
  { title: 'A Cozinha do Amor', details: 'Anunciado como filme completo dublado · 1h 30min 09s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=69wDIzrJ3wo' },
  { title: 'Viajantes Destemidos', details: 'Anunciado como filme completo dublado · 1h 34min 37s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=l-M1cW4R3mk' },
  { title: 'Fora de Alcance', details: 'Anunciado como filme completo dublado · 1h 31min 07s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=nnePXc9oHsI' },
  { title: 'O Piloto: Uma Batalha pela Sobrevivência', details: 'Anunciado como filme completo dublado · 1h 45min 16s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=jLu452tIIWg' },
  { title: 'O Preço da Liberdade', details: 'Anunciado como filme completo dublado · 1h 39min 03s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=glCpzdwdTAQ' },
  { title: 'Recém Chegada', details: 'Anunciado como filme completo dublado · 1h 36min 25s', source: 'Filmelier TV BR — canal oficial', href: 'https://www.youtube.com/watch?v=AstJ6tlufhU' },
]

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

function FilmCards({ items, onPlay }: { items: CatalogItem[]; onPlay: (item: CatalogItem) => void }) {
  return (
    <section aria-labelledby="filmes-incorporados-title" className="space-y-5">
      <div className="space-y-1">
        <h2 id="filmes-incorporados-title" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Mais filmes gratuitos</h2>
        <p className="text-sm text-muted-foreground">O player oficial abre aqui no VyxFlix; nenhum card leva a outra página.</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map(item => {
          const videoId = getYouTubeVideoId(item.href)
          if (!videoId) return null
          return (
            <li key={videoId}>
              <button
                type="button"
                onClick={() => onPlay(item)}
                className="group flex h-full min-h-40 w-full flex-col justify-between gap-6 rounded-2xl border border-border/70 bg-card/70 p-5 text-left transition-colors hover:border-primary/50 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">Filme anunciado como completo · gratuito</p>
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-primary">{item.title}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">{item.details}</p>
                </div>
                <div className="flex items-end justify-between gap-3 border-t border-border/60 pt-3">
                  <span className="text-xs text-muted-foreground">Fonte: {item.source}</span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary"><Play className="size-4 fill-current" aria-hidden="true" /> Assistir</span>
                </div>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="text-xs text-muted-foreground">Os canais anunciam os títulos como completos e em português; o VyxFlix incorpora o player oficial e não hospeda os vídeos. Disponibilidade e faixas de áudio podem mudar na origem.</p>
    </section>
  )
}

export function VerifiedCatalogExpansion() {
  const [playing, setPlaying] = useState<CatalogItem | null>(null)
  const videoId = playing ? getYouTubeVideoId(playing.href) : null

  return (
    <>
      <div className="mx-auto w-full max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8 sm:space-y-16">
        <FilmCards items={films} onPlay={setPlaying} />
      </div>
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
            <p className="text-xs text-muted-foreground">Fonte e publicação: {playing.source}. Os direitos permanecem com os respectivos titulares.</p>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
