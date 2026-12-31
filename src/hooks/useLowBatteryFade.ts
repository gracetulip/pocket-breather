import { useEffect, useRef, useState } from 'react'
import {
  evaluateLowBatteryFade,
  type Draw,
  type LowBatteryFadeSnapshot,
} from '../domain'

const TICK_INTERVAL_MS = 100

export function useLowBatteryFade(
  activeDraw: Draw | null,
  onAutoArchive: () => void,
): LowBatteryFadeSnapshot {
  const [nowMs, setNowMs] = useState<number>(() => Date.now())
  const archivedDrawAtRef = useRef<number | null>(null)
  const onAutoArchiveRef = useRef(onAutoArchive)
  useEffect(() => {
    onAutoArchiveRef.current = onAutoArchive
  }, [onAutoArchive])

  const isLowBattery = activeDraw?.state === 'low_battery'
  const drawnAt = activeDraw?.drawnAt ?? null

  useEffect(() => {
    archivedDrawAtRef.current = null
    if (!isLowBattery || drawnAt === null) {
      return
    }

    const syncNow = () => {
      const current = Date.now()
      setNowMs(current)
      const snapshot = evaluateLowBatteryFade(activeDraw, current)
      if (snapshot.shouldAutoArchive && archivedDrawAtRef.current !== drawnAt) {
        archivedDrawAtRef.current = drawnAt
        onAutoArchiveRef.current()
      }
    }

    syncNow()

    const intervalId = window.setInterval(syncNow, TICK_INTERVAL_MS)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncNow()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', syncNow)
    window.addEventListener('pageshow', syncNow)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', syncNow)
      window.removeEventListener('pageshow', syncNow)
    }
  }, [activeDraw, drawnAt, isLowBattery])

  if (!isLowBattery || !activeDraw) {
    return evaluateLowBatteryFade(null, 0)
  }

  return evaluateLowBatteryFade(activeDraw, nowMs)
}
