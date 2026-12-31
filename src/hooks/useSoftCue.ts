import { useCallback, useEffect, useState } from 'react'
import {
  isSoftCueReady,
  loadSoftCueState,
  resetSoftCueAfterDismiss,
  saveSoftCueState,
  setSoftCueCadence,
  type SoftCueCadence,
  type SoftCueState,
} from '../domain'

const SOFT_CUE_POLL_MS = 30_000

export function useSoftCue() {
  const [softCue, setSoftCue] = useState<SoftCueState>(() => loadSoftCueState())
  const [nowMs, setNowMs] = useState<number>(() => Date.now())

  const isReady = isSoftCueReady(softCue, () => nowMs)

  useEffect(() => {
    if (softCue.cadence === 'off' || softCue.nextCueAt === null) {
      return
    }

    const syncNow = () => {
      setNowMs(Date.now())
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncNow()
      }
    }

    const remainingMs = softCue.nextCueAt - Date.now()
    const timeoutId =
      remainingMs > 0
        ? window.setTimeout(syncNow, Math.min(remainingMs, 2_147_483_647))
        : null
    const intervalId = window.setInterval(syncNow, SOFT_CUE_POLL_MS)

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', syncNow)

    return () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId)
      }
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', syncNow)
    }
  }, [softCue.cadence, softCue.nextCueAt])

  const selectCadence = useCallback((nextCadence: SoftCueCadence) => {
    const timestamp = Date.now()
    setSoftCue((prev) => {
      const next = setSoftCueCadence(prev, nextCadence, () => timestamp)
      saveSoftCueState(next)
      return next
    })
    setNowMs(timestamp)
  }, [])

  const resetOnDismiss = useCallback(() => {
    const timestamp = Date.now()
    setSoftCue((prev) => {
      const next = resetSoftCueAfterDismiss(prev, () => timestamp)
      saveSoftCueState(next)
      return next
    })
    setNowMs(timestamp)
  }, [])

  return {
    cadence: softCue.cadence,
    isReady,
    selectCadence,
    resetOnDismiss,
  }
}
