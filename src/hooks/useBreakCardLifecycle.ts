import { useEffect, useRef, useState } from 'react'
import {
  evaluateCardDissolve,
  evaluateLowBatteryFade,
  type CardDissolveSnapshot,
  type Draw,
  type LowBatteryFadeSnapshot,
} from '../domain'

const TICK_INTERVAL_MS = 100

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !('matchMedia' in window)) {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export interface BreakCardLifecycleCallbacks {
  readonly onDissolveStart?: () => void
  readonly onDissolveComplete: () => void
}

export interface BreakCardLifecycleSnapshot {
  readonly dissolve: CardDissolveSnapshot
  readonly lowBatteryFade: LowBatteryFadeSnapshot
}

export function useBreakCardLifecycle(
  activeDraw: Draw | null,
  callbacks: BreakCardLifecycleCallbacks,
): BreakCardLifecycleSnapshot {
  const [nowMs, setNowMs] = useState<number>(() => Date.now())
  const dissolveStartedDrawAtRef = useRef<number | null>(null)
  const completedDrawAtRef = useRef<number | null>(null)
  const callbacksRef = useRef(callbacks)

  useEffect(() => {
    callbacksRef.current = callbacks
  }, [callbacks])

  const drawnAt = activeDraw?.drawnAt ?? null

  useEffect(() => {
    dissolveStartedDrawAtRef.current = null
    completedDrawAtRef.current = null
    if (!activeDraw || drawnAt === null) {
      return
    }

    const syncNow = () => {
      const current = Date.now()
      setNowMs(current)
      const snapshot = evaluateCardDissolve(activeDraw, current, {
        reducedMotion: prefersReducedMotion(),
      })

      if (
        (snapshot.isDissolving || snapshot.isCompleted) &&
        dissolveStartedDrawAtRef.current !== drawnAt
      ) {
        dissolveStartedDrawAtRef.current = drawnAt
        callbacksRef.current.onDissolveStart?.()
      }

      if (snapshot.isCompleted && completedDrawAtRef.current !== drawnAt) {
        completedDrawAtRef.current = drawnAt
        callbacksRef.current.onDissolveComplete()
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
  }, [activeDraw, drawnAt])

  if (!activeDraw) {
    return {
      dissolve: evaluateCardDissolve(null, 0),
      lowBatteryFade: evaluateLowBatteryFade(null, 0),
    }
  }

  const effectiveNow = Math.max(nowMs, activeDraw.drawnAt)

  return {
    dissolve: evaluateCardDissolve(activeDraw, effectiveNow, {
      reducedMotion: prefersReducedMotion(),
    }),
    lowBatteryFade: evaluateLowBatteryFade(activeDraw, effectiveNow),
  }
}
