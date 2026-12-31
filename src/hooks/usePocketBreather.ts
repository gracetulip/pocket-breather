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
  type Draw,
  type DrawEngineState,
  type DrawOptions,
  type FatigueState,
  type LowBatteryFadeSnapshot,
  type SessionState,
} from '../domain'
import { useLowBatteryFade } from './useLowBatteryFade'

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
  readonly onDismiss?: () => void
}

export interface UsePocketBreatherResult {
  readonly activeDraw: Draw | null
  readonly isDismissing: boolean
  readonly lowBatteryFade: LowBatteryFadeSnapshot
  readonly handleSelectState: (state: FatigueState) => void
  readonly handleSwitchState: (state: FatigueState) => void
  readonly handleQuietlySkip: () => void
  readonly handleDismiss: () => void
}

export function usePocketBreather({
  onDismiss,
}: UsePocketBreatherOptions = {}): UsePocketBreatherResult {
  const [initialBoot] = useState<BootState>(createInitialBootState)
  const [engineState, setEngineState] = useState<DrawEngineState>(
    initialBoot.engineState,
  )
  const [isDismissing, setIsDismissing] = useState(false)
  const dismissTimerRef = useRef<number | null>(null)
  const sessionRef = useRef<SessionState | null>(initialBoot.session)

  const clearDismissTimer = useCallback(() => {
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current)
      dismissTimerRef.current = null
    }
  }, [])

  useEffect(() => clearDismissTimer, [clearDismissTimer])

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

  const beginDismissTransition = useCallback(() => {
    if (prefersReducedMotion()) {
      clearDismissTimer()
      setEngineState((prev) => dismissDraw(prev))
      return
    }

    setIsDismissing(true)
    clearDismissTimer()
    dismissTimerRef.current = window.setTimeout(() => {
      dismissTimerRef.current = null
      setEngineState((prev) => dismissDraw(prev))
      setIsDismissing(false)
    }, LOW_BATTERY_AUTO_ARCHIVE_FADE_MS)
  }, [clearDismissTimer])

  const runSessionDraw = useCallback(
    (
      state: FatigueState,
      applyDraw: (
        prev: DrawEngineState,
        nextState: FatigueState,
        options: DrawOptions,
      ) => DrawEngineState,
    ) => {
      clearDismissTimer()
      setIsDismissing(false)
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
    [clearDismissTimer],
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
      if (isDismissing) {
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
    [engineState.activeDraw, isDismissing, runSessionDraw],
  )

  const handleQuietlySkip = useCallback(() => {
    if (engineState.activeDraw === null || isDismissing) {
      return
    }
    const now = Date.now()
    const storage = getBrowserStorage()
    const currentSession = sessionRef.current ?? loadSessionState(storage)
    sessionRef.current = recordSessionActivity(currentSession, now, storage)
    setEngineState((prev) =>
      quietlySkip(prev, SEED_DECK, { now: () => now, storage }),
    )
  }, [engineState.activeDraw, isDismissing])

  const handleDismiss = useCallback(() => {
    if (engineState.activeDraw === null || isDismissing) {
      return
    }

    const storage = getBrowserStorage()
    const currentSession = sessionRef.current ?? loadSessionState(storage)
    sessionRef.current = recordSessionActivity(
      currentSession,
      Date.now(),
      storage,
    )
    onDismiss?.()
    beginDismissTransition()
  }, [beginDismissTransition, engineState.activeDraw, isDismissing, onDismiss])

  const handleAutoArchive = useCallback(() => {
    if (engineState.activeDraw === null || isDismissing) {
      return
    }
    beginDismissTransition()
  }, [beginDismissTransition, engineState.activeDraw, isDismissing])

  const activeDraw = engineState.activeDraw
  const lowBatteryFade = useLowBatteryFade(activeDraw, handleAutoArchive)

  return {
    activeDraw,
    isDismissing,
    lowBatteryFade,
    handleSelectState,
    handleSwitchState,
    handleQuietlySkip,
    handleDismiss,
  }
}
