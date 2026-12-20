'use client'

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useState } from 'react'
import { ArrowRight, FileText, Film, Search, Tv, Volume2 } from 'lucide-react'
import { useLanguage } from '@/lib/i18n'
import { VERIFIED_PTBR_CONTENT } from '@/lib/verified-ptbr-content'
import { cn } from '@/lib/utils'

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { language } = useLanguage()
  const [query, setQuery] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setQuery('')
      setHighlightedIndex(0)
    }
    onOpenChange(nextOpen)
  }

  const normalizedQuery = normalize(query.trim())
  const results = VERIFIED_PTBR_CONTENT.filter(item => {
    if (!normalizedQuery) return true
    return normalize([item.title, item.kind, item.summary, item.summaryEn, item.channel, item.languageLabel, item.languageLabelEn, item.license, item.licenseEn, item.credit, item.creditEn].join(' ')).includes(normalizedQuery)
  })

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlightedIndex(index => Math.min(Math.max(results.length - 1, 0), index + 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlightedIndex(index => Math.max(0, index - 1))
    } else if (event.key === 'Enter' && results[highlightedIndex]) {
      event.preventDefault()
      window.location.hash = `verified-${results[highlightedIndex].id}`
      handleOpenChange(false)
    }
  }

  const english = language === 'en'

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-w-3xl w-[92vw] max-h-[85vh] p-0 gap-0 overflow-hidden glass-strong border border-border/60 rounded-3xl shadow-2xl flex flex-col"
        onKeyDown={onKeyDown}
      >
        <DialogTitle className="sr-only">{english ? 'Search verified content' : 'Buscar conteúdo verificado'}</DialogTitle>

        <div className="flex items-center gap-3 px-5 py-4 border-b border-border/40 shrink-0">
          <Search className="size-5 text-primary shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={event => { setQuery(event.target.value); setHighlightedIndex(0) }}
            placeholder={english ? 'Search verified content…' : 'Buscar conteúdo verificado…'}
            className="flex-1 bg-transparent outline-none text-body-lg text-foreground placeholder:text-muted-foreground placeholder:text-sm focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={english ? 'Search verified content' : 'Buscar conteúdo verificado'}
          />
          <kbd className="px-2 py-0.5 rounded-md bg-muted text-[10px] font-mono text-muted-foreground border border-border shrink-0">ESC</kbd>
        </div>

        <div className="px-5 py-3 border-b border-border/40 text-xs text-muted-foreground">
          {english
            ? 'Only complete films and complete seasons with verified Portuguese audio or subtitles are searchable.'
            : 'A busca inclui somente filmes completos e temporadas completas com áudio ou legendas em português verificados.'}
        </div>

        <div className="overflow-y-auto flex-1">
          {results.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <Search className="size-8 mx-auto mb-2 opacity-40" />
              <p className="text-body-sm">
                {english ? 'No verified titles match your search.' : 'Nenhum título verificado corresponde à sua busca.'}
              </p>
            </div>
          ) : (
            <div className="p-3">
              <p className="text-overline text-muted-foreground px-2 py-1.5 font-semibold">
                {results.length} {english ? (results.length === 1 ? 'verified result' : 'verified results') : (results.length === 1 ? 'resultado verificado' : 'resultados verificados')}
              </p>
              <div className="space-y-1">
                {results.map((item, index) => (
                  <a
                    key={item.id}
                    href={`#verified-${item.id}`}
                    onClick={() => handleOpenChange(false)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={cn(
                      'w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      highlightedIndex === index ? 'bg-primary/10' : 'hover:bg-muted/40'
                    )}
                  >
                    <div className="w-10 h-14 rounded-md overflow-hidden bg-muted shrink-0 flex items-center justify-center text-primary">
                      {item.contentType === 'movie' ? <Film className="size-5" /> : <Tv className="size-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-body-sm">{item.title}</span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                          {item.languageType === 'audio' ? <Volume2 className="size-3" /> : <FileText className="size-3" />}
                          {english ? item.languageLabelEn : item.languageLabel}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                        <span>{item.kind}</span><span aria-hidden="true">·</span><span>{item.channel}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground/80">{english ? item.summaryEn : item.summary}</p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
