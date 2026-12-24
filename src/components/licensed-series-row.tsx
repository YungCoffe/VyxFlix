'use client'

import { useState } from 'react'
import { Play, Tv } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'

type LicensedEpisode = {
  number: number
  title: string
  href: string
}

const SOURCE_RECORD = 'https://petrus.cp2.g12.br/items/e7b961a5-7b34-4ba6-a51b-1fdbc668fb55'
const LICENSE_URL = 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br'

const episodes: LicensedEpisode[] = [
  {
    number: 1,
    title: 'Florescendo com Negra Graffiti',
    href: 'https://petrus.cp2.g12.br/server/api/core/bitstreams/528cea49-4486-4dbd-8480-e3b936d5a3a7/content',
  },
  {
    number: 2,
    title: 'Invisibilidade',
    href: 'https://petrus.cp2.g12.br/server/api/core/bitstreams/57bdda57-2239-4ddd-bbae-7f37c79b7727/content',
  },
  {
    number: 3,
    title: 'Pensando em violência moral com Roberta Holiday',
    href: 'https://petrus.cp2.g12.br/server/api/core/bitstreams/c32c550f-5fa4-40eb-baeb-bfc5fd6cf2b2/content',
  },
  {
    number: 4,
    title: 'Ressignificando o bordado com Itamara Ribeiro',
    href: 'https://petrus.cp2.g12.br/server/api/core/bitstreams/9489d917-ea3b-4162-bea7-a609270a6cb6/content',
  },
]

export function LicensedSeriesRow() {
  const [playing, setPlaying] = useState<LicensedEpisode | null>(null)

  return (
    <>
      <section aria-labelledby="licensed-series-title" className="space-y-5">
        <div className="space-y-1 px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto">
          <div className="flex items-baseline gap-2.5">
            <Tv className="size-5 text-primary" aria-hidden="true" />
            <h2 id="licensed-series-title" className="font-display text-h3 font-semibold tracking-tight">
              Séries completas em português
            </h2>
            <span className="text-caption text-muted-foreground font-mono">1</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Artes visuais e feminismos · 4 curtas de animação · 13 min no total. Reprodução direta dos MP4s oficiais, sem anúncios.
          </p>
        </div>

        <div className="fade-x flex gap-3 overflow-x-auto scrollbar-hide px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto pb-2">
          {episodes.map(episode => (
            <article
              key={episode.number}
              className="flex min-h-64 w-72 shrink-0 flex-col rounded-xl border border-primary/15 bg-card p-4 transition-colors hover:border-primary/35"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  <Tv className="size-4" aria-hidden="true" />
                  Episódio {episode.number} de 4
                </span>
                <span className="rounded-full border border-border/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Grátis
                </span>
              </div>

              <p className="mb-1 text-xs text-muted-foreground">Artes visuais e feminismos</p>
              <h3 className="mb-2 line-clamp-3 text-base font-semibold leading-snug">{episode.title}</h3>
              <p className="mb-2 text-sm text-muted-foreground">Áudio em português (pt-BR)</p>
              <p className="mb-4 text-xs text-muted-foreground">Colégio Pedro II · CC BY-NC-SA 4.0</p>

              <button
                type="button"
                onClick={() => setPlaying(episode)}
                className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-primary/35 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Play className="size-4 fill-current" aria-hidden="true" />
                Assistir no VyxFlix
              </button>
            </article>
          ))}
        </div>
      </section>

      <Dialog open={!!playing} onOpenChange={open => { if (!open) setPlaying(null) }}>
        {playing && (
          <DialogContent className="max-h-[92vh] w-[95vw] max-w-4xl overflow-y-auto">
            <DialogTitle>{playing.title}</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Artes visuais e feminismos · Episódio {playing.number} de 4 · Áudio em português (pt-BR)
            </p>
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
              <video
                key={playing.href}
                className="h-full w-full"
                controls
                playsInline
                preload="metadata"
                aria-label={`${playing.title} — reprodução em português no VyxFlix`}
              >
                <source src={playing.href} type="video/mp4" />
                Seu navegador não consegue reproduzir este vídeo.
              </video>
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              <p>
                Fonte: Colégio Pedro II, repositório Petrus. Licença: CC BY-NC-SA 4.0 — uso não comercial, com atribuição e compartilhamento pela mesma licença.
              </p>
              <p>
                Créditos: roteiro, narração, animação, remixagem e edição — Juliana Zarur de Andrade Silva; orientação — Jorge Luiz Marques de Moraes; músicas — Suno AI e inteligência artificial do Filmora. Rio de Janeiro: Colégio Pedro II, 2025.
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <a href={SOURCE_RECORD} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
                  Ficha e arquivos oficiais
                </a>
                <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
                  Termos da licença CC BY-NC-SA 4.0
                </a>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
