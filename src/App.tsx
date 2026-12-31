import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { CozyDoodle } from './components/CozyDoodle'
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt'
import {
  FATIGUE_STATES,
  FATIGUE_STATE_META,
  LOW_BATTERY_AUTO_ARCHIVE_FADE_MS,
  SEED_DECK,
  createInitialState,
  dismissDraw,
  loadSessionState,
  recordSessionActivity,
  recordSessionDraw,
  startDraw,
  type DrawEngineState,
  type FatigueState,
  type SessionState,
} from './domain'
import { useInstallPrompt } from './hooks/useInstallPrompt'
import { useLowBatteryFade } from './hooks/useLowBatteryFade'

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !('matchMedia' in window)) {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function App() {
  const { canInstall, promptInstall } = useInstallPrompt()
  const [engineState, setEngineState] =
    useState<DrawEngineState>(createInitialState)
  const [isDismissing, setIsDismissing] = useState(false)
  const dismissTimerRef = useRef<number | null>(null)
  const sessionRef = useRef<SessionState | null>(null)

  const clearDismissTimer = useCallback(() => {
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current)
      dismissTimerRef.current = null
    }
  }, [])

  useEffect(() => clearDismissTimer, [clearDismissTimer])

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
      const currentSession = sessionRef.current ?? loadSessionState()
      const { session, isLowBatteryDowngraded } = recordSessionDraw(
        currentSession,
        state,
        now,
      )
      sessionRef.current = session
      setEngineState((prev) =>
        startDraw(prev, state, SEED_DECK, {
          now: () => now,
          isLowBatteryDowngraded,
        }),
      )
    },
    [clearDismissTimer],
  )

  const handleDismiss = useCallback(() => {
    if (engineState.activeDraw === null || isDismissing) {
      return
    }

    const currentSession = sessionRef.current ?? loadSessionState()
    sessionRef.current = recordSessionActivity(currentSession, Date.now())
    beginDismissTransition()
  }, [beginDismissTransition, engineState.activeDraw, isDismissing])

  const handleAutoArchive = useCallback(() => {
    if (engineState.activeDraw === null || isDismissing) {
      return
    }
    beginDismissTransition()
  }, [beginDismissTransition, engineState.activeDraw, isDismissing])

  const activeDraw = engineState.activeDraw
  const activeMeta = activeDraw ? FATIGUE_STATE_META[activeDraw.state] : null
  const lowBatteryFade = useLowBatteryFade(activeDraw, handleAutoArchive)

  const cardStyle: CSSProperties | undefined =
    activeDraw?.state === 'low_battery'
      ? ({
          '--lb-saturation': lowBatteryFade.saturation.toFixed(3),
          '--lb-paper-tint': lowBatteryFade.paperTintProgress.toFixed(3),
        } as CSSProperties)
      : undefined

  return (
    <div className="breather-shell">
      <header className="breather-header">
        <h1 className="breather-title">Pocket Breather</h1>
        <p className="breather-subtitle">
          A quiet minute away. Nothing is tracked.
        </p>
      </header>

      <main className="breather-main">
        {activeDraw && activeMeta ? (
          <article
            key={`${activeDraw.card.id}-${activeDraw.drawnAt}`}
            className={`break-card${isDismissing ? ' break-card--dismissing' : ''}`}
            data-fatigue-state={activeDraw.state}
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
            <span className="break-card-badge">{activeMeta.label}</span>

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

            <div className="break-card-actions">
              <button
                type="button"
                className="btn btn-dismiss"
                onClick={handleDismiss}
                disabled={isDismissing}
              >
                Done / Dismiss
              </button>
            </div>
          </article>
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
