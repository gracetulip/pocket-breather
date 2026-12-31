import type { CSSProperties } from 'react'
import { CozyDoodle } from './components/CozyDoodle'
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt'
import { SoftCueToggle } from './components/SoftCueToggle'
import { FATIGUE_STATES, FATIGUE_STATE_META } from './domain'
import { useInstallPrompt } from './hooks/useInstallPrompt'
import { usePocketBreather } from './hooks/usePocketBreather'
import { useSoftCue } from './hooks/useSoftCue'

export default function App() {
  const { canInstall, promptInstall } = useInstallPrompt()
  const {
    cadence: softCueCadence,
    isReady: isSoftCueReady,
    selectCadence: handleSelectSoftCueCadence,
    resetOnDismiss: resetSoftCueOnDismiss,
  } = useSoftCue()
  const {
    activeDraw,
    isDismissing,
    lowBatteryFade,
    handleSelectState,
    handleSwitchState,
    handleQuietlySkip,
    handleDismiss,
  } = usePocketBreather({ onDismiss: resetSoftCueOnDismiss })

  const activeMeta = activeDraw ? FATIGUE_STATE_META[activeDraw.state] : null
  const showSoftCueGlow = activeDraw === null && isSoftCueReady
  const isSingleAction = activeDraw
    ? activeDraw.isFreePassFallback || !activeDraw.card.allow_skip
    : false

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
                className={`break-card-actions${isSingleAction ? ' break-card-actions--single' : ''}`}
              >
                <button
                  type="button"
                  className="btn btn-dismiss"
                  onClick={handleDismiss}
                  disabled={isDismissing}
                >
                  Done / Dismiss
                </button>
                {!isSingleAction && (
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
