import { useState, type CSSProperties } from 'react'
import { CozyDoodle } from './components/CozyDoodle'
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt'
import { SettingsSheet } from './components/SettingsSheet'
import {
  FATIGUE_STATES,
  FATIGUE_STATE_META,
  getTimeOfDaySolidarity,
  pickDoodleVariant,
  type FatigueState,
} from './domain'
import { useInstallPrompt } from './hooks/useInstallPrompt'
import { usePocketBreather } from './hooks/usePocketBreather'
import { useQuietPreferences } from './hooks/useQuietPreferences'
import { useSoftCue } from './hooks/useSoftCue'

const HOME_GRID_ORDER: readonly FatigueState[] = [
  'brain_fog',
  'a_bit_lonely',
  'bored_flat',
  'low_battery',
  'do_nothing',
]

export default function App() {
  const { canInstall, promptInstall } = useInstallPrompt()
  const {
    cadence: softCueCadence,
    isReady: isSoftCueReady,
    selectCadence: handleSelectSoftCueCadence,
    resetOnDismiss: resetSoftCueOnComplete,
  } = useSoftCue()
  const {
    quietAtDesk,
    endingCue,
    showDescriptions,
    toggleQuietAtDesk,
    toggleEndingCue,
    toggleShowDescriptions,
  } = useQuietPreferences()
  const {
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
  } = usePocketBreather({
    quietAtDesk,
    endingCue,
    onComplete: resetSoftCueOnComplete,
  })

  const [switcherOpenForDrawAt, setSwitcherOpenForDrawAt] = useState<
    number | null
  >(null)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const isSwitcherOpen =
    activeDraw !== null && switcherOpenForDrawAt === activeDraw.drawnAt
  const activeMeta = activeDraw ? FATIGUE_STATE_META[activeDraw.state] : null
  const showSoftCueGlow =
    activeDraw === null && !isClosureMoment && isSoftCueReady
  const hasActiveSetting =
    softCueCadence !== 'off' || quietAtDesk || endingCue || showDescriptions
  const canSkip = activeDraw
    ? !activeDraw.isFreePassFallback && activeDraw.card.allow_skip
    : false
  const isCardBusy = isExitingEarly || cardDissolve.isDissolving
  const solidarityWhisper =
    activeDraw?.state === 'a_bit_lonely'
      ? getTimeOfDaySolidarity(new Date(activeDraw.drawnAt).getHours())
      : null

  const cardStyle: CSSProperties | undefined = activeDraw
    ? ({
        '--remaining-progress': cardDissolve.remainingProgress.toFixed(4),
        '--dissolve-progress': cardDissolve.dissolveProgress.toFixed(3),
        ...(activeDraw.state === 'low_battery'
          ? {
              '--lb-saturation': lowBatteryFade.saturation.toFixed(3),
              '--lb-paper-tint': lowBatteryFade.paperTintProgress.toFixed(3),
            }
          : {}),
      } as CSSProperties)
    : undefined

  const handleToggleSwitcher = () => {
    if (!activeDraw || isCardBusy) {
      return
    }
    setSwitcherOpenForDrawAt((prev) =>
      prev === activeDraw.drawnAt ? null : activeDraw.drawnAt,
    )
  }

  const handlePickSwitchState = (stateId: FatigueState) => {
    setSwitcherOpenForDrawAt(null)
    handleSwitchState(stateId)
  }

  const handleDrawFromHome = (stateId: FatigueState) => {
    setIsSettingsOpen(false)
    handleSelectState(stateId)
  }

  return (
    <div
      className="breather-shell"
      data-soft-cue-ready={showSoftCueGlow ? 'true' : undefined}
    >
      <header className="breather-topbar">
        <div aria-hidden="true" />
        <div className="breather-header">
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
        </div>

        {!activeDraw && !isClosureMoment ? (
          <button
            type="button"
            className="settings-trigger-btn"
            aria-label="Settings"
            aria-expanded={isSettingsOpen}
            onClick={() => setIsSettingsOpen(true)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 17h16" />
              <circle cx="9" cy="7" r="2.5" fill="#FFFDF9" />
              <circle cx="15" cy="17" r="2.5" fill="#FFFDF9" />
            </svg>
            {(hasActiveSetting || showSoftCueGlow) && (
              <span
                className={`settings-trigger-dot${showSoftCueGlow ? ' settings-trigger-dot--cue' : ''}`}
                aria-hidden="true"
              />
            )}
          </button>
        ) : (
          <div aria-hidden="true" />
        )}
      </header>

      <main className="breather-main">
        {activeDraw && activeMeta ? (
          <div className="draw-stage">
            <div className="state-switcher-shell">
              <button
                type="button"
                className="state-switcher-toggle"
                aria-expanded={isSwitcherOpen}
                aria-controls="state-switcher-panel"
                onClick={handleToggleSwitcher}
                disabled={isCardBusy}
              >
                {isSwitcherOpen ? 'Hide states' : 'Switch state'}
              </button>

              {isSwitcherOpen && (
                <nav
                  id="state-switcher-panel"
                  className="state-switcher"
                  aria-label="Switch Fatigue State"
                >
                  {FATIGUE_STATES.map((stateId) => {
                    const meta = FATIGUE_STATE_META[stateId]
                    const isCurrent =
                      !activeDraw.isFreePassFallback &&
                      activeDraw.state === stateId
                    return (
                      <button
                        key={stateId}
                        type="button"
                        className={`state-switcher-pill${isCurrent ? ' state-switcher-pill--active' : ''}`}
                        data-fatigue-state={stateId}
                        aria-current={isCurrent ? 'true' : undefined}
                        onClick={() => handlePickSwitchState(stateId)}
                        disabled={isCardBusy}
                      >
                        {meta.label}
                      </button>
                    )
                  })}
                </nav>
              )}
            </div>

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
                  aria-label={`About ${activeDraw.card.duration_sec} seconds`}
                >
                  ~{activeDraw.card.duration_sec}s
                </span>
              </div>

              <div className="break-card-doodle-wrap">
                <CozyDoodle
                  state={activeDraw.state}
                  variant={pickDoodleVariant(activeDraw.card)}
                  size={64}
                  downgraded={activeDraw.isLowBatteryDowngraded}
                />
              </div>

              <p className="break-card-text">{activeDraw.card.text}</p>

              {solidarityWhisper && (
                <p className="break-card-solidarity">{solidarityWhisper}</p>
              )}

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
        ) : isClosureMoment ? (
          <button
            type="button"
            className="closure-moment"
            role="status"
            aria-live="polite"
            aria-label={`${closureLine} Tap anywhere to return to Fatigue States.`}
            onClick={handleLeaveClosure}
          >
            <span className="closure-moment-line">{closureLine}</span>
          </button>
        ) : (
          <section
            className="selector-panel"
            aria-label="Choose a break"
          >
            {showSoftCueGlow && (
              <p className="soft-cue-banner" role="status" aria-live="polite">
                <span className="soft-cue-dot" aria-hidden="true" />
                Time for a breather
              </p>
            )}

            <div className="candy-grid">
              {HOME_GRID_ORDER.map((stateId) => {
                const meta = FATIGUE_STATE_META[stateId]
                const isWide = stateId === 'do_nothing'
                return (
                  <button
                    key={stateId}
                    type="button"
                    className={`candy-tile${isWide ? ' candy-tile--wide' : ''}`}
                    data-fatigue-state={stateId}
                    onClick={() => handleDrawFromHome(stateId)}
                  >
                    <span className="candy-tile-doodle">
                      <CozyDoodle state={stateId} size={40} />
                    </span>
                    <span className="candy-tile-copy">
                      <span className="candy-tile-label">{meta.label}</span>
                      {showDescriptions && (
                        <span className="candy-tile-whisper">
                          {meta.whisper}
                        </span>
                      )}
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

      <SettingsSheet
        isOpen={isSettingsOpen && !activeDraw && !isClosureMoment}
        softCueCadence={softCueCadence}
        isSoftCueReady={isSoftCueReady}
        quietAtDesk={quietAtDesk}
        endingCue={endingCue}
        showDescriptions={showDescriptions}
        onClose={() => setIsSettingsOpen(false)}
        onSelectSoftCueCadence={handleSelectSoftCueCadence}
        onToggleQuietAtDesk={toggleQuietAtDesk}
        onToggleEndingCue={toggleEndingCue}
        onToggleShowDescriptions={toggleShowDescriptions}
      />
    </div>
  )
}
