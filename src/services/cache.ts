export const CACHE_TTL = 30 * 60 * 1000

const KEY_PREFIX = 'qweather:cache:'

export interface CacheEntry<T> {
  data: T
  fetchedAt: number
}

export function readCache<T>(key: string): CacheEntry<T> | null {
  try {
    const raw = localStorage.getItem(KEY_PREFIX + key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CacheEntry<T>
    if (!parsed || !parsed.data) return null
    return parsed
  } catch {
    return null
  }
}

export function writeCache<T>(key: string, data: T): void {
  try {
    localStorage.setItem(KEY_PREFIX + key, JSON.stringify({ data, fetchedAt: Date.now() }))
  } catch {
    // storage full / unavailable: ignore
  }
}

export function clearCache(): void {
  try {
    const keys: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(KEY_PREFIX)) keys.push(k)
    }
    keys.forEach((k) => localStorage.removeItem(k))
  } catch {
    // ignore
  }
}
