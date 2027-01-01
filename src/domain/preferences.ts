import { getBrowserStorage, type StorageAdapter } from './storage'

export const QUIET_PREFERENCES_STORAGE_KEY =
  'pocket_breather.quiet_preferences.v1'

export interface QuietPreferences {
  readonly quietAtDesk: boolean
  readonly endingCue: boolean
  readonly showDescriptions: boolean
}

export function createInitialQuietPreferences(): QuietPreferences {
  return {
    quietAtDesk: false,
    endingCue: false,
    showDescriptions: false,
  }
}

export function loadQuietPreferences(
  storage: StorageAdapter | null = getBrowserStorage(),
): QuietPreferences {
  if (!storage) {
    return createInitialQuietPreferences()
  }

  try {
    const raw = storage.getItem(QUIET_PREFERENCES_STORAGE_KEY)
    if (!raw) {
      return createInitialQuietPreferences()
    }
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return createInitialQuietPreferences()
    }

    const record = parsed as Record<string, unknown>
    return {
      quietAtDesk: record.quietAtDesk === true,
      endingCue: record.endingCue === true,
      showDescriptions: record.showDescriptions === true,
    }
  } catch {
    return createInitialQuietPreferences()
  }
}

export function saveQuietPreferences(
  prefs: QuietPreferences,
  storage: StorageAdapter | null = getBrowserStorage(),
): void {
  if (!storage) {
    return
  }

  try {
    storage.setItem(
      QUIET_PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        quietAtDesk: prefs.quietAtDesk,
        endingCue: prefs.endingCue,
        showDescriptions: prefs.showDescriptions,
      }),
    )
  } catch {
    // Ignore storage write errors (e.g. private browsing quota).
  }
}
