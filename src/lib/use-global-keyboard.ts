'use client'

import { useEffect } from 'react'
import { useUIStore } from '@/lib/store'

/**
 * Global keyboard navigation.
 *
 * Single-key shortcuts (work when not typing in an input):
 *   ?      → Show shortcuts dialog
 *   /      → Open command palette (search)
 *   ,      → Open Settings
 *   Esc    → Close topmost overlay (handled by individual components)
 */
export function useGlobalKeyboard() {
  const setCmdkOpen = useUIStore(s => s.setCmdkOpen)
  const cmdkOpen = useUIStore(s => s.cmdkOpen)
  const setSettingsOpen = useUIStore(s => s.setSettingsOpen)
  const setShortcutsOpen = useUIStore(s => s.setShortcutsOpen)
  const settingsOpen = useUIStore(s => s.settingsOpen)
  const shortcutsOpen = useUIStore(s => s.shortcutsOpen)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdkOpen(!cmdkOpen)
        return
      }
      const tag = (e.target as HTMLElement)?.tagName
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
      if (isInput) return

      if (e.ctrlKey || e.altKey || e.metaKey) return

      const overlayOpen = settingsOpen || shortcutsOpen
      if (overlayOpen) return

      const key = e.key.toLowerCase()

      switch (key) {
        case '?':
          e.preventDefault()
          setShortcutsOpen(true)
          break
        case '/':
          e.preventDefault()
          setCmdkOpen(true)
          break
        case ',':
          e.preventDefault()
          setSettingsOpen(true)
          break
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setCmdkOpen, cmdkOpen, setSettingsOpen, setShortcutsOpen, settingsOpen, shortcutsOpen])
}
