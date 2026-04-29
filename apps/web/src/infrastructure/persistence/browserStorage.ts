export type KeyValueStorage = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function getBrowserStorage(): KeyValueStorage | null {
  if (typeof window === 'undefined') {
    return null
  }

  return window.localStorage
}
