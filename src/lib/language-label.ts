export function formatLanguageName(code: string | null | undefined, locale = 'pt-BR'): string | null {
  if (!code) return null

  try {
    const displayName = new Intl.DisplayNames([locale], { type: 'language' }).of(code)
    if (!displayName || displayName.toLowerCase() === code.toLowerCase()) return code.toUpperCase()
    return displayName.charAt(0).toLocaleUpperCase(locale) + displayName.slice(1)
  } catch {
    return code.toUpperCase()
  }
}
