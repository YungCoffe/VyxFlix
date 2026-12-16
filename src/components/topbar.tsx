'use client'

import Link from 'next/link'
import { Compass, Film, Tv, Search, Settings, Menu, X, Bookmark, History, Crown, LogOut, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useUIStore } from '@/lib/store'
import { useState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { CompassMark } from '@/components/compass-mark'

const NAV = [
  { key: 'home', label: 'Início', href: '/#home', icon: Compass },
  { key: 'movies', label: 'Filmes', href: '/#movies', icon: Film },
  { key: 'tv', label: 'Séries', href: '/#tv', icon: Tv },
  { key: 'anime', label: 'Anime', href: '/#anime', icon: Tv },
]

export function Topbar() {
  const setCmdkOpen = useUIStore(s => s.setCmdkOpen)
  const setBrowseOpen = useUIStore(s => s.setBrowseOpen)
  const setSettingsOpen = useUIStore(s => s.setSettingsOpen)
  const setWatchlistOpen = useUIStore(s => s.setWatchlistOpen)
  const setHistoryOpen = useUIStore(s => s.setHistoryOpen)
  const mobileNavOpen = useUIStore(s => s.mobileNavOpen)
  const setMobileNavOpen = useUIStore(s => s.setMobileNavOpen)
  const discordStatus = useUIStore(s => s.discordStatus)
  const [scrolled, setScrolled] = useState(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    // Sentinel injected at the very top of <body>; when it leaves the viewport
    // the page has scrolled. Replaces the banned window scroll listener.
    const sentinel = document.createElement('div')
    sentinel.setAttribute('aria-hidden', 'true')
    sentinel.style.cssText = 'position:absolute;top:0;left:0;height:1px;width:1px;pointer-events:none;'
    document.body.prepend(sentinel)
    sentinelRef.current = sentinel
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting))
    io.observe(sentinel)
    return () => { io.disconnect(); sentinel.remove() }
  }, [])

  return (
    <header
      className={cn(
        'fixed top-0 inset-x-0 h-[68px] z-50 transition-colors duration-300',
        scrolled
          ? 'bg-background/85 backdrop-blur-lg border-b border-border/60 shadow-lg shadow-black/20'
          : 'bg-transparent border-b border-transparent',
      )}
    >
      <div className="h-full px-3 sm:px-4 lg:px-6 flex items-center gap-1.5 sm:gap-2 max-w-screen-2xl mx-auto">
        {/* Mobile menu toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden rounded-full shrink-0"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          aria-label="Alternar navegação"
        >
          {mobileNavOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <span className="relative flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent shadow-gold">
            <CompassMark size={28} variant="badge" animated className="text-primary-foreground" />
          </span>
          <span className="font-display text-h4 font-semibold tracking-tight hidden sm:inline lantern-sweep lantern-sweep-run">
            <span className="text-gradient-gold">VyxFlix</span>
          </span>
        </Link>

        {/* Primary nav (desktop) */}
        <nav className="hidden lg:flex items-center gap-0.5 shrink-0">
          {NAV.map((item) => (
            <Button
              key={item.key}
              variant="ghost"
              size="sm"
              asChild
              className="group relative rounded-full px-3 text-body-sm font-medium hover:bg-white/5"
            >
              <Link href={item.href}>
                <item.icon className="size-4 mr-1.5" />
                {item.label}
                <span
                  aria-hidden
                  className="absolute -bottom-px left-3 right-3 h-px bg-primary origin-left scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 transition-transform duration-300"
                />
              </Link>
            </Button>
          ))}
        </nav>

        {/* Search bar - takes remaining space */}
        <button
          onClick={() => setCmdkOpen(true)}
          className={cn(
            'flex items-center gap-2 h-10 px-4 rounded-full',
            'bg-muted/50 border border-border/60 hover:border-primary/30 hover:bg-muted',
            'text-muted-foreground hover:text-foreground',
            'flex-1 min-w-0',
          )}
          aria-label="Buscar títulos"
        >
          <Search className="size-4 shrink-0" />
          <span className="text-body-sm flex-1 text-left truncate hidden sm:inline">Buscar títulos, pessoas…</span>
          <span className="text-body-sm flex-1 text-left sm:hidden">Buscar…</span>
          <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-background text-[10px] font-mono text-muted-foreground border border-border shrink-0">
            ⌘K
          </kbd>
        </button>

        {/* Catalog discovery */}
        <Button
          variant="ghost"
          size="sm"
          className="rounded-full hover:bg-white/5 shrink-0 px-2 sm:px-3"
          aria-label="Explorar catálogo com filtros"
          onClick={() => setBrowseOpen(true)}
        >
          <Compass className="size-5 sm:mr-1.5" />
          <span className="hidden sm:inline">Explorar</span>
        </Button>

        {/* Watchlist */}
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full hover:bg-white/5 shrink-0"
          aria-label="Lista para assistir"
          onClick={() => setWatchlistOpen(true)}
        >
          <Bookmark className="size-5" />
        </Button>

        {/* History */}
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full hover:bg-white/5 shrink-0"
          aria-label="Histórico"
          onClick={() => setHistoryOpen(true)}
        >
          <History className="size-5" />
        </Button>

        {discordStatus.enabled && (discordStatus.authenticated ? (
          <div className="flex items-center gap-1 shrink-0">
            <span className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-2 text-xs font-medium',
              discordStatus.premium
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border/60 bg-muted/50 text-muted-foreground',
            )} title={discordStatus.premium ? 'Cargo Premium confirmado no Discord' : `Conectado como ${discordStatus.username || 'Discord'}`}>
              {discordStatus.premium ? <Crown className="size-4" /> : <ShieldCheck className="size-4" />}
              <span className="hidden sm:inline">{discordStatus.premium ? 'Premium' : 'Discord'}</span>
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-white/5 shrink-0"
              aria-label="Sair do Discord"
              title="Sair do Discord"
              onClick={async () => {
                await fetch('/api/auth/discord/logout', { method: 'POST' }).catch(() => {})
                window.location.reload()
              }}
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="rounded-full hover:bg-white/5 shrink-0 px-2 sm:px-3"
            aria-label="Entrar com Discord para verificar Premium"
          >
            <Link href="/api/auth/discord/start">
              <ShieldCheck className="size-5 sm:mr-1.5" />
              <span className="hidden sm:inline">Discord</span>
            </Link>
          </Button>
        ))}

        {/* Settings (hidden on mobile, accessible via burger) */}
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full hover:bg-white/5 shrink-0 hidden lg:flex"
          aria-label="Configurações"
          onClick={() => setSettingsOpen(true)}
        >
          <Settings className="size-5" />
        </Button>
      </div>

      {/* Mobile nav drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden absolute top-[68px] inset-x-0 bg-background/95 backdrop-blur-xl border-b border-border animate-fade-in-up">
          <nav className="p-3 flex flex-col gap-1 max-w-screen-2xl mx-auto">
            {NAV.map((item) => (
              <Button
                key={item.key}
                variant="ghost"
                size="lg"
                asChild
                className="justify-start rounded-xl px-4"
                onClick={() => setMobileNavOpen(false)}
              >
                <Link href={item.href}>
                  <item.icon className="size-5 mr-3" />
                  {item.label}
                </Link>
              </Button>
            ))}
            <div className="h-px bg-border/40 my-1" />
            <Button
              variant="ghost"
              size="lg"
              className="justify-start rounded-xl px-4"
              onClick={() => { setMobileNavOpen(false); setSettingsOpen(true) }}
            >
              <Settings className="size-5 mr-3" />
              Configurações
            </Button>
          </nav>
        </div>
      )}
    </header>
  )
}
