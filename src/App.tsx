import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { CozyDoodle } from './components/CozyDoodle'
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt'
import { SoftCueToggle } from './components/SoftCueToggle'
import {
  FATIGUE_STATES,
  FATIGUE_STATE_META,
  LOW_BATTERY_AUTO_ARCHIVE_FADE_MS,
  SEED_DECK,
  buildCleanUrlWithoutState,
  createInitialState,
  dismissDraw,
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
  type DrawEngineState,
  type FatigueState,
  type SessionState,
  type StorageAdapter,
} from './domain'
import { useInstallPrompt } from './hooks/useInstallPrompt'
import { useLowBatteryFade } from './hooks/useLowBatteryFade'
import { useSoftCue } from './hooks/useSoftCue'

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !('matchMedia' in window)) {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function getBrowserStorage(): StorageAdapter | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    return window.localStorage
  } catch {
    return null
  }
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

export default function App() {
  const { canInstall, promptInstall } = useInstallPrompt()
  const {
    cadence: softCueCadence,
    isReady: isSoftCueReady,
    selectCadence: handleSelectSoftCueCadence,
    resetOnDismiss: resetSoftCueOnDismiss,
  } = useSoftCue()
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

  const handleSelectState = useCallback(
    (state: FatigueState) => {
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
        startDraw(prev, state, SEED_DECK, {
          now: () => now,
          storage,
          isLowBatteryDowngraded,
        }),
      )
    },
    [clearDismissTimer],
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
      clearDismissTimer()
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
        switchFatigueState(prev, state, SEED_DECK, {
          now: () => now,
          storage,
          isLowBatteryDowngraded,
        }),
      )
    },
    [clearDismissTimer, engineState.activeDraw, isDismissing],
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
    resetSoftCueOnDismiss()
    beginDismissTransition()
  }, [
    beginDismissTransition,
    engineState.activeDraw,
    isDismissing,
    resetSoftCueOnDismiss,
  ])

  const handleAutoArchive = useCallback(() => {
    if (engineState.activeDraw === null || isDismissing) {
      return
    }
    beginDismissTransition()
  }, [beginDismissTransition, engineState.activeDraw, isDismissing])

  const activeDraw = engineState.activeDraw
  const activeMeta = activeDraw ? FATIGUE_STATE_META[activeDraw.state] : null
  const showSoftCueGlow = activeDraw === null && isSoftCueReady
  const lowBatteryFade = useLowBatteryFade(activeDraw, handleAutoArchive)

  const cardStyle: CSSProperties | undefined =
    activeDraw?.state === 'low_battery'
      ? ({
          '--lb-saturation': lowBatteryFade.saturation.toFixed(3),
          '--lb-paper-tint': lowBatteryFade.paperTintProgress.toFixed(3),
        } as CSSProperties)
      : undefined

  return (
    <div
      className="breather-shell"
      data-soft-cue-ready={showSoftCueGlow ? 'true' : undefined}
    >
      <header className="breather-header">
        <h1 className="breather-title">Pocket Breather</h1>
        <p className="breather-subtitle">
          A quiet minute away. Nothing is tracked.
        </p>
      </header>

      <main className="breather-main">
        {activeDraw && activeMeta ? (
          <div className="draw-stage">
            <nav
              className="state-switcher"
              aria-label="Switch Fatigue State"
            >
              {FATIGUE_STATES.map((stateId) => {
                const meta = FATIGUE_STATE_META[stateId]
                const isCurrent =
                  !activeDraw.isFreePassFallback && activeDraw.state === stateId
                return (
                  <button
                    key={stateId}
                    type="button"
                    className={`state-switcher-pill${isCurrent ? ' state-switcher-pill--active' : ''}`}
                    data-fatigue-state={stateId}
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() => handleSwitchState(stateId)}
                    disabled={isDismissing}
                  >
                    {meta.label}
                  </button>
                )
              })}
            </nav>

            <article
              key={`${activeDraw.card.id}-${activeDraw.drawnAt}`}
              className={`break-card${isDismissing ? ' break-card--dismissing' : ''}`}
              data-fatigue-state={activeDraw.state}
              data-free-pass-fallback={
                activeDraw.isFreePassFallback ? 'true' : 'false'
              }
              data-fade-phase={
                activeDraw.state === 'low_battery'
                  ? lowBatteryFade.phase
                  : undefined
              }
              data-downgraded={
                activeDraw.isLowBatteryDowngraded ? 'true' : undefined
              }
              style={cardStyle}
              aria-label={`${activeMeta.label} Break Card`}
            >
              <span className="break-card-badge">
                {activeDraw.isFreePassFallback
                  ? `${activeMeta.label} · Free Pass`
                  : activeMeta.label}
              </span>

              <div className="break-card-doodle-wrap">
                <CozyDoodle
                  state={activeDraw.state}
                  size={64}
                  downgraded={activeDraw.isLowBatteryDowngraded}
                />
              </div>

              <p className="break-card-text">{activeDraw.card.text}</p>

              <p className="break-card-meta">
                About {activeDraw.card.duration_sec}s · zero pressure
              </p>

              {lowBatteryFade.showDismissCue && (
                <p className="break-card-fade-cue">
                  Gently fading away soon — tap Done whenever you&apos;re ready.
                </p>
              )}

              <div
                className={`break-card-actions${activeDraw.isFreePassFallback ? ' break-card-actions--single' : ''}`}
              >
                <button
                  type="button"
                  className="btn btn-dismiss"
                  onClick={handleDismiss}
                  disabled={isDismissing}
                >
                  Done / Dismiss
                </button>
                {!activeDraw.isFreePassFallback && (
                  <button
                    type="button"
                    className="btn btn-skip"
                    onClick={handleQuietlySkip}
                    disabled={isDismissing}
                  >
                    Quietly Skip
                  </button>
                )}
              </div>
            </article>
          </div>
        ) : (
          <section
            className="selector-panel"
            aria-labelledby="fatigue-selector-heading"
          >
            <p id="fatigue-selector-heading" className="selector-prompt">
              How does this moment feel?
            </p>
            <div className="state-pill-list">
              {FATIGUE_STATES.map((stateId) => {
                const meta = FATIGUE_STATE_META[stateId]
                return (
                  <button
                    key={stateId}
                    type="button"
                    className="state-pill"
                    data-fatigue-state={stateId}
                    onClick={() => handleSelectState(stateId)}
                  >
                    <span className="state-pill-doodle">
                      <CozyDoodle state={stateId} size={32} />
                    </span>
                    <span className="state-pill-copy">
                      <span className="state-pill-label">{meta.label}</span>
                      <span className="state-pill-whisper">{meta.whisper}</span>
                    </span>
                  </button>
                )
              })}
            </div>

            <SoftCueToggle
              cadence={softCueCadence}
              isReady={isSoftCueReady}
              onSelectCadence={handleSelectSoftCueCadence}
            />
          </section>
        )}
      </main>

      <footer className="breather-footer">
        {canInstall && (
          <button
            type="button"
            className="quiet-install-btn"
            onClick={() => void promptInstall()}
          >
            Install Pocket Breather
          </button>
        )}
        <PwaUpdatePrompt />
      </footer>
    </div>
  )
}
