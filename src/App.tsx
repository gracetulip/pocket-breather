import { useCallback, useEffect, useRef, useState } from 'react'
import { CozyDoodle } from './components/CozyDoodle'
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt'
import { SoftCueToggle } from './components/SoftCueToggle'
import {
  FATIGUE_STATES,
  FATIGUE_STATE_META,
  SEED_DECK,
  createInitialState,
  dismissDraw,
  startDraw,
  type DrawEngineState,
  type FatigueState,
} from './domain'
import { useInstallPrompt } from './hooks/useInstallPrompt'
import { useSoftCue } from './hooks/useSoftCue'

const DISMISS_FADE_MS = 300

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !('matchMedia' in window)) {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function App() {
  const { canInstall, promptInstall } = useInstallPrompt()
  const {
    cadence: softCueCadence,
    isReady: isSoftCueReady,
    selectCadence: handleSelectSoftCueCadence,
    resetOnDismiss: resetSoftCueOnDismiss,
  } = useSoftCue()
  const [engineState, setEngineState] =
    useState<DrawEngineState>(createInitialState)
  const [isDismissing, setIsDismissing] = useState(false)
  const dismissTimerRef = useRef<number | null>(null)

  const clearDismissTimer = useCallback(() => {
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current)
      dismissTimerRef.current = null
    }
  }, [])

  useEffect(() => clearDismissTimer, [clearDismissTimer])

  const handleSelectState = useCallback(
    (state: FatigueState) => {
      clearDismissTimer()
      setIsDismissing(false)
      setEngineState((prev) => startDraw(prev, state, SEED_DECK))
    },
    [clearDismissTimer],
  )

  const handleDismiss = useCallback(() => {
    if (engineState.activeDraw === null || isDismissing) {
      return
    }

    resetSoftCueOnDismiss()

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
    }, DISMISS_FADE_MS)
  }, [
    clearDismissTimer,
    engineState.activeDraw,
    isDismissing,
    resetSoftCueOnDismiss,
  ])

  const activeDraw = engineState.activeDraw
  const activeMeta = activeDraw ? FATIGUE_STATE_META[activeDraw.state] : null
  const showSoftCueGlow = activeDraw === null && isSoftCueReady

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
          <article
            key={activeDraw.card.id}
            className={`break-card${isDismissing ? ' break-card--dismissing' : ''}`}
            data-fatigue-state={activeDraw.state}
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
