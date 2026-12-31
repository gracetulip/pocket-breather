import type { StorageAdapter } from './storage'

export function createMemoryStorage(
  initial: Record<string, string> = {},
): StorageAdapter & { readonly data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial))
  return {
    data,
    getItem(key: string) {
      return data.get(key) ?? null
    },
    setItem(key: string, value: string) {
      data.set(key, value)
    },
  }
}
