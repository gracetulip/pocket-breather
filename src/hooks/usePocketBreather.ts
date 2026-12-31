import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CLOSURE_MOMENT_LINES,
  LOW_BATTERY_AUTO_ARCHIVE_FADE_MS,
  SEED_DECK,
  buildCleanUrlWithoutState,
  createInitialState,
  dismissDraw,
  getBrowserStorage,
  loadSessionState,
  parseDeepLinkFatigueState,
  pickClosureMomentLine,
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
import { playEndingCue, primeEndingCueAudio } from '../utils/endingCueAudio'
import { useBreakCardLifecycle } from './useBreakCardLifecycle'

export const CLOSURE_MOMENT_MS = 2_000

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

function createInitialBootState(quietAtDesk: boolean): BootState {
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
      deskStealthOnly: quietAtDesk,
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
  readonly quietAtDesk?: boolean
  readonly endingCue?: boolean
  readonly onComplete?: () => void
}

export interface UsePocketBreatherResult {
  readonly activeDraw: Draw | null
  readonly isExitingEarly: boolean
  readonly isClosureMoment: boolean
  readonly closureLine: string
  readonly cardDissolve: CardDissolveSnapshot
  readonly lowBatteryFade: LowBatteryFadeSnapshot
  readonly handleSelectState: (state: FatigueState) => void
  readonly handleSwitchState: (state: FatigueState) => void
  readonly handleSkip: () => void
  readonly handleEarlyExit: () => void
  readonly handleLeaveClosure: () => void
}

export function usePocketBreather({
  quietAtDesk = false,
  endingCue = false,
  onComplete,
}: UsePocketBreatherOptions = {}): UsePocketBreatherResult {
  const [initialBoot] = useState<BootState>(() =>
    createInitialBootState(quietAtDesk),
  )
  const [engineState, setEngineState] = useState<DrawEngineState>(
    initialBoot.engineState,
  )
  const [isExitingEarly, setIsExitingEarly] = useState(false)
  const [isClosureMoment, setIsClosureMoment] = useState(false)
  const [closureLine, setClosureLine] = useState<string>(
    CLOSURE_MOMENT_LINES[0],
  )
  const transitionTimerRef = useRef<number | null>(null)
  const sessionRef = useRef<SessionState | null>(initialBoot.session)

  const clearTransitionTimer = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current)
      transitionTimerRef.current = null
    }
  }, [])

  useEffect(() => clearTransitionTimer, [clearTransitionTimer])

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
      clearTransitionTimer()
      setIsExitingEarly(false)
      setIsClosureMoment(false)
      if (endingCue) {
        primeEndingCueAudio()
      }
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
          deskStealthOnly: quietAtDesk,
        }),
      )
    },
    [clearTransitionTimer, endingCue, quietAtDesk],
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
      quietlySkip(prev, SEED_DECK, {
        now: () => now,
        storage,
        deskStealthOnly: quietAtDesk,
      }),
    )
  }, [engineState.activeDraw, isExitingEarly, quietAtDesk])

  const handleEarlyExit = useCallback(() => {
    if (engineState.activeDraw === null || isExitingEarly) {
      return
    }
    clearTransitionTimer()
    setIsClosureMoment(false)
    recordCompletionActivity()
    if (prefersReducedMotion()) {
      setEngineState((prev) => dismissDraw(prev))
      return
    }

    setIsExitingEarly(true)
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null
      setEngineState((prev) => dismissDraw(prev))
      setIsExitingEarly(false)
    }, LOW_BATTERY_AUTO_ARCHIVE_FADE_MS)
  }, [
    clearTransitionTimer,
    engineState.activeDraw,
    isExitingEarly,
    recordCompletionActivity,
  ])

  const handleLeaveClosure = useCallback(() => {
    clearTransitionTimer()
    setIsClosureMoment(false)
  }, [clearTransitionTimer])

  const handleDissolveStart = useCallback(() => {
    if (endingCue && !isExitingEarly) {
      playEndingCue()
    }
  }, [endingCue, isExitingEarly])

  const handleDissolveComplete = useCallback(() => {
    if (engineState.activeDraw === null || isExitingEarly) {
      return
    }
    clearTransitionTimer()
    recordCompletionActivity()
    setEngineState((prev) => dismissDraw(prev))
    setClosureLine((prev) => pickClosureMomentLine(prev))
    setIsClosureMoment(true)
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null
      setIsClosureMoment(false)
    }, CLOSURE_MOMENT_MS)
  }, [
    clearTransitionTimer,
    engineState.activeDraw,
    isExitingEarly,
    recordCompletionActivity,
  ])

  const activeDraw = engineState.activeDraw

  useEffect(() => {
    if (!activeDraw && !isClosureMoment) {
      return
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return
      }
      if (activeDraw) {
        handleEarlyExit()
      } else if (isClosureMoment) {
        handleLeaveClosure()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeDraw, handleEarlyExit, handleLeaveClosure, isClosureMoment])

  const { dissolve: cardDissolve, lowBatteryFade } = useBreakCardLifecycle(
    activeDraw,
    {
      onDissolveStart: handleDissolveStart,
      onDissolveComplete: handleDissolveComplete,
    },
  )

  return {
    activeDraw,
    isExitingEarly,
    isClosureMoment,
    closureLine,
    cardDissolve,
    lowBatteryFade,
    handleSelectState,
    handleSwitchState,
    handleSkip,
    handleEarlyExit,
    handleLeaveClosure,
  }
}
