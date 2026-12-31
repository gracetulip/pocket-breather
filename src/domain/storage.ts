export interface StorageAdapter {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function getBrowserStorage(): StorageAdapter | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    return window.localStorage
  } catch {
    return null
  }
}
