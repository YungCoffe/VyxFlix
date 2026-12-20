'use client'

import { Topbar } from '@/components/topbar'
import { Footer } from '@/components/footer'
import { CommandPalette } from '@/components/command-palette'
import { SettingsSheet } from '@/components/settings-sheet'
import { ShortcutsDialog } from '@/components/shortcuts-dialog'
import { LoadingBar } from '@/components/loading-bar'
import { useUIStore } from '@/lib/store'
import { useGlobalKeyboard } from '@/lib/use-global-keyboard'
import { LanguageProvider } from '@/lib/i18n'
import { useEffect } from 'react'

export function AppShell({ children }: { children: React.ReactNode }) {
  const cmdkOpen = useUIStore(s => s.cmdkOpen)
  const setCmdkOpen = useUIStore(s => s.setCmdkOpen)
  const setDiscordStatus = useUIStore(s => s.setDiscordStatus)

  useGlobalKeyboard()

  // Refresh Discord role membership for the Premium indicator and access controls.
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

  return (
    <LanguageProvider>
      <LoadingBar />
      <Topbar />
      <main className="flex-1 pt-[68px] min-h-screen flex flex-col">
        {children}
      </main>
      <Footer />
      <CommandPalette open={cmdkOpen} onOpenChange={setCmdkOpen} />
      <SettingsSheet />
      <ShortcutsDialog />
    </LanguageProvider>
  )
}
