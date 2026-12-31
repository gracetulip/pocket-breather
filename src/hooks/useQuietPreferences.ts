import { useCallback, useRef, useState } from 'react'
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
  const prefsRef = useRef<QuietPreferences>(prefs)

  const toggleQuietAtDesk = useCallback(() => {
    const next: QuietPreferences = {
      ...prefsRef.current,
      quietAtDesk: !prefsRef.current.quietAtDesk,
    }
    prefsRef.current = next
    setPrefs(next)
    saveQuietPreferences(next, getBrowserStorage())
  }, [])

  const toggleEndingCue = useCallback(() => {
    const nextEnabled = !prefsRef.current.endingCue
    const next: QuietPreferences = {
      ...prefsRef.current,
      endingCue: nextEnabled,
    }
    prefsRef.current = next
    setPrefs(next)
    saveQuietPreferences(next, getBrowserStorage())
    if (nextEnabled) {
      primeEndingCueAudio()
      playEndingCue({ includeHaptic: false })
    }
  }, [])

  return {
    quietAtDesk: prefs.quietAtDesk,
    endingCue: prefs.endingCue,
    toggleQuietAtDesk,
    toggleEndingCue,
  }
}
