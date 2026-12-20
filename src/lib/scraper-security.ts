import { encrypt } from '@/lib/crypto'

const CONFIG_PREFIX = 'scraper-config:v1:'
const BASE64_RE = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/

/** New scraper URLs must keep credentials in the encrypted credential fields. */
export function isSafeScraperBaseUrl(raw: string): boolean {
  try {
    const url = new URL(raw)
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      !/[?#]/.test(raw)
    )
  } catch {
    return false
  }
}

/** Remove URL components that commonly carry credentials before returning a URL to a client. */
export function sanitizeScraperBaseUrl(raw: string): string {
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
    url.username = ''
    url.password = ''
    url.search = ''
    url.hash = ''
    return url.toString()
  } catch {
    return ''
  }
}

/** Encrypt configJson in the existing column using a self-identifying versioned envelope. */
export function encryptScraperConfig(value: string | null | undefined): string | null | undefined {
  if (value == null) return value
  return CONFIG_PREFIX + encrypt(value)
}

/** Detect our versioned envelope; base64 shape lets legacy plaintext with a coincidental prefix migrate. */
export function isEncryptedScraperConfig(value: string): boolean {
  if (!value.startsWith(CONFIG_PREFIX)) return false
  const payload = value.slice(CONFIG_PREFIX.length)
  return payload.length >= 40 && payload.length % 4 === 0 && BASE64_RE.test(payload)
}
