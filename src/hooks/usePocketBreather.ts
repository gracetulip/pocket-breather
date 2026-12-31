import { useCallback, useEffect, useRef, useState } from 'react'
import {
  LOW_BATTERY_AUTO_ARCHIVE_FADE_MS,
  SEED_DECK,
  buildCleanUrlWithoutState,
  createInitialState,
  dismissDraw,
  getBrowserStorage,
  loadSessionState,
  parseDeepLinkFatigueState,
  quietlySkip,
  readShuffleBags,
  recordSessionActivity,
  recordSessionDraw,
  saveSessionState,
  startDraw,
  switchFatigueState,
  writeShuffleBags,
  type CardDissolveSnapshot,
  type Draw,
  type DrawEngineState,
  type DrawOptions,
  type FatigueState,
  type LowBatteryFadeSnapshot,
  type SessionState,
} from '../domain'
import { useBreakCardLifecycle } from './useBreakCardLifecycle'

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !('matchMedia' in window)) {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface BootState {
  readonly engineState: DrawEngineState
  readonly session: SessionState | null
  readonly cleanUrl: string | null
}

function createInitialBootState(): BootState {
  if (typeof window === 'undefined') {
    return {
      engineState: createInitialState(),
      session: null,
      cleanUrl: null,
    }
  }

  const deepLinkState = parseDeepLinkFatigueState(window.location.search)
  if (deepLinkState === null) {
    return {
      engineState: createInitialState(),
      session: null,
      cleanUrl: null,
    }
  }

  const now = Date.now()
  const storage = getBrowserStorage()
  const currentSession = loadSessionState(storage)
  const { session, isLowBatteryDowngraded } = recordSessionDraw(
    currentSession,
    deepLinkState,
    now,
    null,
  )
  const initialBags = readShuffleBags(storage)
  const engineState = startDraw(
    { ...createInitialState(), shuffleBags: initialBags },
    deepLinkState,
    SEED_DECK,
    {
      now: () => now,
      storage: null,
      isLowBatteryDowngraded,
    },
  )
  const cleanUrl = buildCleanUrlWithoutState(
    window.location.pathname,
    window.location.search,
    window.location.hash,
  )

  return { engineState, session, cleanUrl }
}

export interface UsePocketBreatherOptions {
  readonly onComplete?: () => void
}

export interface UsePocketBreatherResult {
  readonly activeDraw: Draw | null
  readonly isExitingEarly: boolean
  readonly cardDissolve: CardDissolveSnapshot
  readonly lowBatteryFade: LowBatteryFadeSnapshot
  readonly handleSelectState: (state: FatigueState) => void
  readonly handleSwitchState: (state: FatigueState) => void
  readonly handleSkip: () => void
  readonly handleEarlyExit: () => void
}

export function usePocketBreather({
  onComplete,
}: UsePocketBreatherOptions = {}): UsePocketBreatherResult {
  const [initialBoot] = useState<BootState>(createInitialBootState)
  const [engineState, setEngineState] = useState<DrawEngineState>(
    initialBoot.engineState,
  )
  const [isExitingEarly, setIsExitingEarly] = useState(false)
  const exitTimerRef = useRef<number | null>(null)
  const sessionRef = useRef<SessionState | null>(initialBoot.session)

  const clearExitTimer = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = null
    }
  }, [])

  useEffect(() => clearExitTimer, [clearExitTimer])

  useEffect(() => {
    if (typeof window === 'undefined' || initialBoot.cleanUrl === null) {
      return
    }
    const storage = getBrowserStorage()
    if (initialBoot.session !== null) {
      saveSessionState(initialBoot.session, storage)
    }
    if (initialBoot.engineState.shuffleBags !== undefined) {
      writeShuffleBags(initialBoot.engineState.shuffleBags, storage)
    }
    try {
      window.history.replaceState(
        window.history.state,
        '',
        initialBoot.cleanUrl,
      )
    } catch {
      // Ignore History API errors in restricted environments.
    }
  }, [initialBoot])

  const recordCompletionActivity = useCallback(() => {
    const storage = getBrowserStorage()
    const currentSession = sessionRef.current ?? loadSessionState(storage)
    sessionRef.current = recordSessionActivity(
      currentSession,
      Date.now(),
      storage,
    )
    onComplete?.()
  }, [onComplete])

  const runSessionDraw = useCallback(
    (
      state: FatigueState,
      applyDraw: (
        prev: DrawEngineState,
        nextState: FatigueState,
        options: DrawOptions,
      ) => DrawEngineState,
    ) => {
      clearExitTimer()
      setIsExitingEarly(false)
      const now = Date.now()
      const storage = getBrowserStorage()
      const currentSession = sessionRef.current ?? loadSessionState(storage)
      const { session, isLowBatteryDowngraded } = recordSessionDraw(
        currentSession,
        state,
        now,
        storage,
      )
      sessionRef.current = session
      setEngineState((prev) =>
        applyDraw(prev, state, {
          now: () => now,
          storage,
          isLowBatteryDowngraded,
        }),
      )
    },
    [clearExitTimer],
  )

  const handleSelectState = useCallback(
    (state: FatigueState) => {
      runSessionDraw(state, (prev, nextState, options) =>
        startDraw(prev, nextState, SEED_DECK, options),
      )
    },
    [runSessionDraw],
  )

  const handleSwitchState = useCallback(
    (state: FatigueState) => {
      if (isExitingEarly) {
        return
      }
      const currentDraw = engineState.activeDraw
      if (
        currentDraw !== null &&
        !currentDraw.isFreePassFallback &&
        currentDraw.state === state
      ) {
        return
      }
      runSessionDraw(state, (prev, nextState, options) =>
        switchFatigueState(prev, nextState, SEED_DECK, options),
      )
    },
    [engineState.activeDraw, isExitingEarly, runSessionDraw],
  )

  const handleSkip = useCallback(() => {
    if (engineState.activeDraw === null || isExitingEarly) {
      return
    }
    const now = Date.now()
    const storage = getBrowserStorage()
    const currentSession = sessionRef.current ?? loadSessionState(storage)
    sessionRef.current = recordSessionActivity(currentSession, now, storage)
    setEngineState((prev) =>
      quietlySkip(prev, SEED_DECK, { now: () => now, storage }),
    )
  }, [engineState.activeDraw, isExitingEarly])

  const handleEarlyExit = useCallback(() => {
    if (engineState.activeDraw === null || isExitingEarly) {
      return
    }
    recordCompletionActivity()
    if (prefersReducedMotion()) {
      clearExitTimer()
      setEngineState((prev) => dismissDraw(prev))
      return
    }

    setIsExitingEarly(true)
    clearExitTimer()
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null
      setEngineState((prev) => dismissDraw(prev))
      setIsExitingEarly(false)
    }, LOW_BATTERY_AUTO_ARCHIVE_FADE_MS)
  }, [
    clearExitTimer,
    engineState.activeDraw,
    isExitingEarly,
    recordCompletionActivity,
  ])

  const handleDissolveComplete = useCallback(() => {
    if (engineState.activeDraw === null || isExitingEarly) {
      return
    }
    clearExitTimer()
    recordCompletionActivity()
    setEngineState((prev) => dismissDraw(prev))
  }, [
    clearExitTimer,
    engineState.activeDraw,
    isExitingEarly,
    recordCompletionActivity,
  ])

  const activeDraw = engineState.activeDraw

  useEffect(() => {
    if (!activeDraw) {
      return
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleEarlyExit()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeDraw, handleEarlyExit])

  const { dissolve: cardDissolve, lowBatteryFade } = useBreakCardLifecycle(
    activeDraw,
    handleDissolveComplete,
  )

  return {
    activeDraw,
    isExitingEarly,
    cardDissolve,
    lowBatteryFade,
    handleSelectState,
    handleSwitchState,
    handleSkip,
    handleEarlyExit,
  }
}
