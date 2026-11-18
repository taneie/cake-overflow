export type KeyValueStorage = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function getBrowserStorage(): KeyValueStorage | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage
  } catch {
    return {
      getItem() { throw new Error('ブラウザでローカル保存が許可されていません。') },
      setItem() { throw new Error('ブラウザでローカル保存が許可されていません。') },
    }
  }
}
