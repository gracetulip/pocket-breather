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
    resetOnDismiss: resetSoftCueOnComplete,
  } = useSoftCue()
  const {
    activeDraw,
    isExitingEarly,
    cardDissolve,
    lowBatteryFade,
    handleSelectState,
    handleSwitchState,
    handleSkip,
    handleEarlyExit,
  } = usePocketBreather({ onComplete: resetSoftCueOnComplete })

  const activeMeta = activeDraw ? FATIGUE_STATE_META[activeDraw.state] : null
  const showSoftCueGlow = activeDraw === null && isSoftCueReady
  const canSkip = activeDraw
    ? !activeDraw.isFreePassFallback && activeDraw.card.allow_skip
    : false
  const isCardBusy = isExitingEarly || cardDissolve.isDissolving

  const cardStyle: CSSProperties | undefined = activeDraw
    ? ({
        '--dissolve-progress': cardDissolve.dissolveProgress.toFixed(3),
        ...(activeDraw.state === 'low_battery'
          ? {
              '--lb-saturation': lowBatteryFade.saturation.toFixed(3),
              '--lb-paper-tint': lowBatteryFade.paperTintProgress.toFixed(3),
            }
          : {}),
      } as CSSProperties)
    : undefined

  return (
    <div
      className="breather-shell"
      data-soft-cue-ready={showSoftCueGlow ? 'true' : undefined}
    >
      <header className="breather-header">
        {activeDraw ? (
          <h1 className="breather-title">
            <button
              type="button"
              className="breather-title-btn"
              onClick={handleEarlyExit}
              aria-label="Pocket Breather — return to Fatigue States"
            >
              Pocket Breather
            </button>
          </h1>
        ) : (
          <h1 className="breather-title">Pocket Breather</h1>
        )}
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
                    disabled={isCardBusy}
                  >
                    {meta.label}
                  </button>
                )
              })}
            </nav>

            <article
              key={`${activeDraw.card.id}-${activeDraw.drawnAt}`}
              className={`break-card${isExitingEarly ? ' break-card--dismissing' : ''}${cardDissolve.isDissolving ? ' break-card--dissolving' : ''}`}
              data-fatigue-state={activeDraw.state}
              data-free-pass-fallback={
                activeDraw.isFreePassFallback ? 'true' : 'false'
              }
              data-dissolving={cardDissolve.isDissolving ? 'true' : undefined}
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
              <div className="break-card-top">
                <span className="break-card-badge">
                  {activeDraw.isFreePassFallback
                    ? `${activeMeta.label} · Free Pass`
                    : activeMeta.label}
                </span>
                <span
                  className={`break-card-duration-badge${cardDissolve.isDissolving ? ' break-card-duration-badge--fading' : ''}`}
                  aria-label={`${cardDissolve.remainingSec} seconds remaining`}
                >
                  {cardDissolve.remainingSec}s
                </span>
              </div>

              <div className="break-card-doodle-wrap">
                <CozyDoodle
                  state={activeDraw.state}
                  size={64}
                  downgraded={activeDraw.isLowBatteryDowngraded}
                />
              </div>

              <p className="break-card-text">{activeDraw.card.text}</p>

              {canSkip && (
                <div className="break-card-actions break-card-actions--single">
                  <button
                    type="button"
                    className="btn btn-skip"
                    onClick={handleSkip}
                    disabled={isCardBusy}
                  >
                    Skip
                  </button>
                </div>
              )}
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
