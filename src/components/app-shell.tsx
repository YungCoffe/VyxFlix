'use client'

import { Topbar } from '@/components/topbar'
import { Footer } from '@/components/footer'
import { CommandPalette } from '@/components/command-palette'
import { TitleDetailDialog } from '@/components/title-detail-dialog'
import { PlayerOverlay } from '@/components/player-overlay'
import { SettingsSheet } from '@/components/settings-sheet'
import { PersonDetailDialog } from '@/components/person-detail-dialog'
import { ShortcutsDialog } from '@/components/shortcuts-dialog'
import { LoadingBar } from '@/components/loading-bar'
import { WatchlistModal } from '@/components/watchlist-modal'
import { HistoryModal } from '@/components/history-modal'
import { BrowseModal } from '@/components/browse-modal'
import { useUIStore } from '@/lib/store'
import { useGlobalKeyboard } from '@/lib/use-global-keyboard'
import { useWatchlistSync } from '@/lib/use-watchlist-sync'
import { useEffect } from 'react'

export function AppShell({ children }: { children: React.ReactNode }) {
  const cmdkOpen = useUIStore(s => s.cmdkOpen)
  const setCmdkOpen = useUIStore(s => s.setCmdkOpen)
  const openTitleDetail = useUIStore(s => s.openTitleDetail)
  const setDiscordStatus = useUIStore(s => s.setDiscordStatus)

  // Wire up global keyboard shortcuts
  useGlobalKeyboard()

  // Sync watchlist IDs into store (single fetch, shared by all PosterCards)
  useWatchlistSync()

  // Refresh Discord role membership for the Premium indicator and player access.
  useEffect(() => {
    let cancelled = false
    const refreshDiscordStatus = async () => {
      try {
        const response = await fetch('/api/premium/status', { cache: 'no-store' })
        if (!response.ok) throw new Error('Premium status unavailable')
        const status = await response.json()
        if (cancelled) return
        setDiscordStatus({
          enabled: Boolean(status.discordEnabled),
          authenticated: Boolean(status.authenticated),
          username: typeof status.username === 'string' ? status.username : undefined,
          premiumEnabled: Boolean(status.premiumEnabled),
          premium: Boolean(status.premium),
          verified: Boolean(status.verified),
        })
      } catch {
        if (!cancelled) {
          setDiscordStatus({ enabled: false, authenticated: false, premiumEnabled: false, premium: false, verified: false })
        }
      }
    }
    void refreshDiscordStatus()
    const timer = window.setInterval(refreshDiscordStatus, 60_000)
    window.addEventListener('focus', refreshDiscordStatus)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      window.removeEventListener('focus', refreshDiscordStatus)
    }
  }, [setDiscordStatus])

  // Parse shared link on page load (?title=movie:550 or ?title=tv:1399)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const titleParam = params.get('title')
    if (titleParam) {
      const [type, idStr] = titleParam.split(':')
      if ((type === 'movie' || type === 'tv') && idStr) {
        const id = parseInt(idStr, 10)
        if (id > 0) {
          // Small delay to let the page render first
          setTimeout(() => openTitleDetail(type, id), 500)
        }
      }
      // Clean the URL
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [openTitleDetail])

  return (
    <>
      <LoadingBar />
      <Topbar />
      <main className="flex-1 pt-[68px] min-h-screen flex flex-col">
        {children}
      </main>
      <Footer />
      <CommandPalette open={cmdkOpen} onOpenChange={setCmdkOpen} />
      <TitleDetailDialog />
      <PlayerOverlay />
      <SettingsSheet />
      <PersonDetailDialog />
      <ShortcutsDialog />
      <WatchlistModal />
      <HistoryModal />
      <BrowseModal />
    </>
  )
}
