import { useCallback, useState } from 'react'
import {
  getBrowserStorage,
  loadQuietPreferences,
  saveQuietPreferences,
  type QuietPreferences,
} from '../domain'
import { playEndingCue, primeEndingCueAudio } from '../utils/endingCueAudio'

export interface UseQuietPreferencesResult extends QuietPreferences {
  readonly toggleQuietAtDesk: () => void
  readonly toggleEndingCue: () => void
}

export function useQuietPreferences(): UseQuietPreferencesResult {
  const [prefs, setPrefs] = useState<QuietPreferences>(() =>
    loadQuietPreferences(getBrowserStorage()),
  )

  const toggleQuietAtDesk = useCallback(() => {
    setPrefs((prev) => {
      const next: QuietPreferences = {
        ...prev,
        quietAtDesk: !prev.quietAtDesk,
      }
      saveQuietPreferences(next, getBrowserStorage())
      return next
    })
  }, [])

  const toggleEndingCue = useCallback(() => {
    setPrefs((prev) => {
      const nextEnabled = !prev.endingCue
      const next: QuietPreferences = {
        ...prev,
        endingCue: nextEnabled,
      }
      saveQuietPreferences(next, getBrowserStorage())
      if (nextEnabled) {
        primeEndingCueAudio()
        playEndingCue({ includeHaptic: false })
      }
      return next
    })
  }, [])

  return {
    quietAtDesk: prefs.quietAtDesk,
    endingCue: prefs.endingCue,
    toggleQuietAtDesk,
    toggleEndingCue,
  }
}
