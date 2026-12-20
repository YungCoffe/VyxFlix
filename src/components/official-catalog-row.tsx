'use client'

import { ExternalLink, Film, Tv } from 'lucide-react'
import { OFFICIAL_CATALOG, type OfficialCatalogItem } from '@/lib/official-catalog'

const RAULS_OFFICIAL_URL = 'https://www.netflix.com/br/title/81942854'

function getTrustedHref(href: string): string | null {
  try {
    const url = new URL(href)
    const explicitPort = /^https:\/\/[^/?#]*:\d+(?:[/?#]|$)/i.test(href)
    if (url.protocol !== 'https:' || url.username || url.password || url.port || explicitPort || url.hash) return null

    if (url.hostname === 'www.youtube.com') {
      const videoId = url.searchParams.get('v')
      const onlyVideoId = [...url.searchParams.keys()].length === 1
      if (url.pathname === '/watch' && onlyVideoId && videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        return url.toString()
      }
    }

    if (
      href === RAULS_OFFICIAL_URL &&
      url.hostname === 'www.netflix.com' &&
      url.pathname === '/br/title/81942854' &&
      url.search === ''
    ) {
      return url.toString()
    }

    return null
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
}: {
  id: string
  title: string
  items: OfficialCatalogItem[]
}) {
  if (items.length === 0) return null

  return (
    <section aria-labelledby={`${id}-title`} className="space-y-3">
      <div className="flex items-baseline gap-2.5 px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto">
        <h3 id={`${id}-title`} className="font-display text-lg font-semibold tracking-tight">
          {title}
        </h3>
        <span className="text-caption text-muted-foreground font-mono">{items.length}</span>
      </div>

      <div className="fade-x flex gap-3 sm:gap-4 overflow-x-auto scrollbar-hide px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto pb-2">
        {items.map((item) => {
          const href = getTrustedHref(item.href)
          return (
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
                  {item.access === 'Assinatura' ? 'Pago' : 'Grátis'}
                </span>
              </div>

              <h4 className="mb-2 line-clamp-3 text-base font-semibold leading-snug">{item.title}</h4>
              {item.duration ? <p className="mb-1 text-xs text-muted-foreground">Duração: {item.duration}</p> : null}
              <p className="mb-1 text-sm text-muted-foreground">{item.language}</p>
              <p className="mb-4 text-xs text-muted-foreground">Fonte: {item.platform}</p>

              <a
                href={href ?? undefined}
                target={href ? '_blank' : undefined}
                rel={href ? 'noopener noreferrer' : undefined}
                referrerPolicy="no-referrer"
                aria-label={`Abrir ${item.title} em ${item.platform}, serviço oficial externo`}
                className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-primary/35 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
                aria-disabled={!href}
                onClick={!href ? (event) => event.preventDefault() : undefined}
              >
                Abrir página oficial
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export function OfficialCatalogRow() {
  const freeItems = OFFICIAL_CATALOG.filter((item) => item.access === 'Grátis')
  const paidItems = OFFICIAL_CATALOG.filter((item) => item.access === 'Assinatura')

  return (
    <section aria-labelledby="official-catalog-title" className="space-y-5">
      <div className="flex items-baseline gap-2.5 px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto">
        <ExternalLink className="size-5 text-primary" aria-hidden="true" />
        <h2 id="official-catalog-title" className="font-display text-h3 font-semibold tracking-tight">
          Links externos de serviços oficiais
        </h2>
        <span className="text-caption text-muted-foreground font-mono">{OFFICIAL_CATALOG.length}</span>
      </div>

      <CatalogGroup id="official-free" title="Opções gratuitas — YouTube" items={freeItems} />
      <CatalogGroup id="official-paid" title="Opção paga — assinatura Netflix" items={paidItems} />

      <p className="px-4 text-xs text-muted-foreground sm:px-6 lg:px-8 max-w-screen-2xl mx-auto">
        Os links desta seção abrem em serviços externos; estes vídeos não são incorporados nem hospedados pelo VyxFlix. Os canais anunciam os filmes como completos e dublados em português, mas a reprodução e as faixas de áudio não foram testadas. RAULS é uma opção separada por assinatura na Netflix, não gratuita.
      </p>
    </section>
  )
}
