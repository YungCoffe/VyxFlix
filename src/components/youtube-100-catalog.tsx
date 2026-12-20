'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import catalogPart1 from '../../output/vyx-100-embed-01.json'
import catalogPart2 from '../../output/vyx-100-embed-02.json'
import catalogPart3 from '../../output/vyx-100-embed-03.json'
import catalogPart4 from '../../output/vyx-100-embed-04.json'
import { ChevronLeft, ChevronRight, Play, Search, X } from 'lucide-react'

type Candidate = {
  title: string
  year: number
  youtubeId: string
  channel: string
  languageStatus: string
  evidenceUrl?: string
}

const PAGE_SIZE = 12
const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/
const rawCandidates = [...catalogPart1, ...catalogPart2, ...catalogPart3, ...catalogPart4] as Candidate[]

function isCandidate(item: Candidate): boolean {
  return Boolean(
    item &&
    typeof item.title === 'string' && item.title.trim() &&
    Number.isInteger(item.year) && item.year >= 1888 && item.year <= 2100 &&
    typeof item.youtubeId === 'string' &&
    typeof item.channel === 'string' && item.channel.trim() &&
    typeof item.languageStatus === 'string' && item.languageStatus.trim(),
  )
}

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
}

function getEmbedUrl(id: string): string | null {
  if (!YOUTUBE_ID_PATTERN.test(id)) return null
  return `https://www.youtube-nocookie.com/embed/${id}`
}

const candidates = rawCandidates
  .filter(isCandidate)
  .slice()
  .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, 'pt-BR'))

export function YouTube100Catalog() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Candidate | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const filtered = useMemo(() => {
    const needle = normalizeSearchText(query.trim())
    if (!needle) return candidates
    return candidates.filter(item =>
      normalizeSearchText(`${item.title} ${item.channel} ${item.year}`).includes(needle),
    )
  }, [query])
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const firstResult = filtered.length ? (safePage - 1) * PAGE_SIZE + 1 : 0
  const lastResult = Math.min(safePage * PAGE_SIZE, filtered.length)

  useEffect(() => {
    const dialog = dialogRef.current
    if (selected && dialog && !dialog.open) dialog.showModal()
  }, [selected])

  function openPlayer(item: Candidate) {
    if (!getEmbedUrl(item.youtubeId)) return
    setSelected(item)
  }

  function closePlayer() {
    const dialog = dialogRef.current
    if (dialog?.open) dialog.close()
    else setSelected(null)
  }

  return (
    <section aria-labelledby="youtube-100-title" className="mx-auto w-full max-w-screen-2xl space-y-5 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-primary/15 bg-card/60 p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Seleção para explorar</p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 id="youtube-100-title" className="font-display text-xl font-semibold tracking-tight sm:text-2xl">100 filmes no YouTube</h2>
            <span className="text-sm text-muted-foreground">canais oficiais e parceiros</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Dublagem anunciada pelos canais; faixa de áudio, disponibilidade e reprodução ainda precisam ser testadas.
          </p>
        </div>

        <label className="relative block w-full lg:max-w-xs">
          <span className="sr-only">Buscar filme ou canal</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={event => { setQuery(event.target.value); setPage(1) }}
            placeholder="Buscar filme ou canal"
            className="min-h-11 w-full rounded-xl border border-border/70 bg-background/80 py-2 pl-9 pr-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>
      </div>

      <div className="flex items-center justify-between gap-3 px-1 text-xs text-muted-foreground" aria-live="polite">
        <span>{firstResult}–{lastResult} de {filtered.length} filmes</span>
        <span>Ordenados do mais recente</span>
      </div>

      {visible.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((item) => {
            const validId = Boolean(getEmbedUrl(item.youtubeId))
            return (
              <li key={`${item.youtubeId}-${item.title}`}>
                <article className="flex h-full min-h-44 flex-col rounded-2xl border border-border/70 bg-card/70 p-4 transition-colors hover:border-primary/35">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">{item.year}</span>
                    <span className="rounded-full border border-border/70 px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">Dublagem anunciada</span>
                  </div>
                  <h3 className="line-clamp-2 text-base font-semibold leading-snug">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Canal: {item.channel}</p>
                  <p className="mt-2 text-xs text-muted-foreground">Áudio e reprodução pendentes de teste</p>
                  <button
                    type="button"
                    disabled={!validId}
                    onClick={() => openPlayer(item)}
                    aria-label={validId ? `Reproduzir ${item.title} no player do YouTube` : `ID inválido para ${item.title}; reprodução bloqueada`}
                    className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-primary/35 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Play className="size-4" aria-hidden="true" />
                    {validId ? 'Assistir aqui' : 'ID inválido'}
                  </button>
                </article>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-border/60 bg-card/50 p-6 text-center text-sm text-muted-foreground">Nenhum filme encontrado para essa busca.</p>
      )}

      {filtered.length > PAGE_SIZE && (
        <nav aria-label="Paginação dos filmes" className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setPage(current => Math.max(1, current - 1))}
            disabled={safePage <= 1}
            className="inline-flex min-h-10 items-center gap-1 rounded-full border border-border/70 px-3 text-sm font-medium transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="size-4" aria-hidden="true" /> Anterior
          </button>
          <span className="min-w-16 text-center text-sm text-muted-foreground" aria-current="page">{safePage} / {pageCount}</span>
          <button
            type="button"
            onClick={() => setPage(current => Math.min(pageCount, current + 1))}
            disabled={safePage >= pageCount}
            className="inline-flex min-h-10 items-center gap-1 rounded-full border border-border/70 px-3 text-sm font-medium transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45"
          >
            Próxima <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </nav>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="youtube-player-title"
        onClose={() => setSelected(null)}
        onClick={event => { if (event.target === dialogRef.current) closePlayer() }}
        className="m-auto w-[min(94vw,900px)] max-w-none rounded-2xl border border-border bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/80"
      >
        {selected && getEmbedUrl(selected.youtubeId) ? (
          <div className="p-3 sm:p-5">
            <div className="mb-3 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 id="youtube-player-title" className="truncate text-base font-semibold sm:text-lg">{selected.title}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{selected.year} · {selected.channel} · reprodução não testada</p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={closePlayer}
                aria-label="Fechar player"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border/70 transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="aspect-video overflow-hidden rounded-xl bg-black">
              <iframe
                src={getEmbedUrl(selected.youtubeId) ?? undefined}
                title={`Player do YouTube: ${selected.title}`}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="size-full border-0"
              />
            </div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">O player oficial pode não estar disponível em todas as regiões ou incorporações. Não contornamos restrições; ao fechar, o vídeo é interrompido.</p>
          </div>
        ) : null}
      </dialog>
    </section>
  )
}
