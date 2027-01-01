import { useRef, useState, type CSSProperties, type TouchEvent } from 'react'
import { AmbientBackdrop } from './components/AmbientBackdrop'
import { CozyDoodle } from './components/CozyDoodle'
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt'
import { SettingsSheet } from './components/SettingsSheet'
import {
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

const SWIPE_SKIP_THRESHOLD_PX = 54
const MAX_SWIPE_FOLLOW_PX = 28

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

  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [swipeOffsetPx, setSwipeOffsetPx] = useState(0)
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null)
  const swipeTriggeredRef = useRef(false)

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

  const bodySwipeStyle: CSSProperties | undefined =
    swipeOffsetPx > 0
      ? ({
          transform: `translateX(${swipeOffsetPx}px)`,
          transition: 'none',
        } as CSSProperties)
      : undefined

  const handleDrawFromHome = (stateId: FatigueState) => {
    setIsSettingsOpen(false)
    handleSelectState(stateId)
  }

  const handleCardTouchStart = (event: TouchEvent<HTMLElement>) => {
    if (!canSkip || isCardBusy || event.touches.length !== 1) {
      swipeStartRef.current = null
      return
    }
    const target = event.target as HTMLElement | null
    if (target?.closest('button')) {
      swipeStartRef.current = null
      return
    }
    const touch = event.touches[0]
    swipeStartRef.current = { x: touch.clientX, y: touch.clientY }
    swipeTriggeredRef.current = false
  }

  const handleCardTouchMove = (event: TouchEvent<HTMLElement>) => {
    const start = swipeStartRef.current
    if (!start || !canSkip || isCardBusy || event.touches.length !== 1) {
      return
    }
    const touch = event.touches[0]
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 12) {
      swipeStartRef.current = null
      setSwipeOffsetPx(0)
      return
    }
    if (dx > 6) {
      const clamped = Math.min(MAX_SWIPE_FOLLOW_PX, dx * 0.45)
      setSwipeOffsetPx(clamped)
      if (dx >= SWIPE_SKIP_THRESHOLD_PX) {
        swipeTriggeredRef.current = true
      }
    } else if (swipeOffsetPx !== 0) {
      setSwipeOffsetPx(0)
    }
  }

  const handleCardTouchEnd = () => {
    const shouldSkip = swipeTriggeredRef.current && canSkip && !isCardBusy
    swipeStartRef.current = null
    swipeTriggeredRef.current = false
    setSwipeOffsetPx(0)
    if (shouldSkip) {
      handleSkip()
    }
  }

  return (
    <>
      <AmbientBackdrop activeState={activeDraw?.state ?? null} />

      <div
        className="breather-shell"
        data-soft-cue-ready={showSoftCueGlow ? 'true' : undefined}
      >
        {activeDraw ? (
          <header className="breather-topbar breather-topbar--break">
            <button
              type="button"
              className="back-home-btn"
              onClick={handleEarlyExit}
              disabled={isCardBusy}
              aria-label="Back to home"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M14.5 9H4M8 4.75 3.75 9 8 13.25"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Home</span>
            </button>
            <div aria-hidden="true" />
            <div aria-hidden="true" />
          </header>
        ) : !isClosureMoment ? (
          <header className="breather-topbar">
            <div aria-hidden="true" />
            <div className="breather-header">
              <h1 className="nordic-brand" aria-label="One Minute Pause">
                <span className="nordic-brand-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <rect
                      x="4.5"
                      y="4.5"
                      width="5.5"
                      height="15"
                      rx="2.75"
                      fill="#C4D4C8"
                      stroke="#36332F"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="14"
                      y="4.5"
                      width="5.5"
                      height="15"
                      rx="2.75"
                      fill="#E6CFC0"
                      stroke="#36332F"
                      strokeWidth="1.5"
                    />
                  </svg>
                </span>
                <span className="nordic-brand-text">One Minute Pause</span>
              </h1>
            </div>

            <button
              type="button"
              className="settings-trigger-btn"
              aria-label="Settings"
              aria-expanded={isSettingsOpen}
              onClick={() => setIsSettingsOpen(true)}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 17h16" />
                <circle cx="9" cy="7" r="2.2" fill="#FCFAF5" />
                <circle cx="15" cy="17" r="2.2" fill="#FCFAF5" />
              </svg>
              {(hasActiveSetting || showSoftCueGlow) && (
                <span
                  className={`settings-trigger-dot${showSoftCueGlow ? ' settings-trigger-dot--cue' : ''}`}
                  aria-hidden="true"
                />
              )}
            </button>
          </header>
        ) : null}

        <main className="breather-main">
          {activeDraw && activeMeta ? (
            <div className="draw-stage">
              <nav className="state-rail" aria-label="Switch Fatigue State">
                {HOME_GRID_ORDER.map((stateId) => {
                  const meta = FATIGUE_STATE_META[stateId]
                  const isCurrent =
                    !activeDraw.isFreePassFallback &&
                    activeDraw.state === stateId
                  return (
                    <button
                      key={stateId}
                      type="button"
                      className={`state-chip${isCurrent ? ' state-chip--active' : ''}`}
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
                onTouchStart={handleCardTouchStart}
                onTouchMove={handleCardTouchMove}
                onTouchEnd={handleCardTouchEnd}
                onTouchCancel={handleCardTouchEnd}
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

                <div
                  key={`${activeDraw.card.id}-${activeDraw.drawnAt}`}
                  className="break-card-body"
                  style={bodySwipeStyle}
                >
                  <div className="break-card-doodle-wrap">
                    <CozyDoodle
                      state={activeDraw.state}
                      variant={pickDoodleVariant(activeDraw.card)}
                      size={56}
                      downgraded={activeDraw.isLowBatteryDowngraded}
                    />
                  </div>

                  <p className="break-card-text">{activeDraw.card.text}</p>

                  {solidarityWhisper && (
                    <p className="break-card-solidarity">{solidarityWhisper}</p>
                  )}
                </div>

                <div className="break-card-actions break-card-actions--single">
                  {canSkip && (
                    <button
                      type="button"
                      className="btn btn-skip"
                      onClick={handleSkip}
                      disabled={isCardBusy}
                    >
                      <span>Skip</span>
                      <svg
                        className="btn-skip-arrow"
                        width="15"
                        height="15"
                        viewBox="0 0 18 18"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 9h10.5M10 4.75 14.25 9 10 13.25"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  )}
                </div>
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
            <section className="selector-panel" aria-label="Choose a break">
              {showSoftCueGlow && (
                <p className="soft-cue-banner" role="status" aria-live="polite">
                  <span className="soft-cue-dot" aria-hidden="true" />
                  Time for a pause
                </p>
              )}

              <div className="nordic-grid">
                {HOME_GRID_ORDER.map((stateId) => {
                  const meta = FATIGUE_STATE_META[stateId]
                  const isWide = stateId === 'do_nothing'
                  return (
                    <button
                      key={stateId}
                      type="button"
                      className={`nordic-tile${isWide ? ' nordic-tile--wide' : ''}`}
                      data-fatigue-state={stateId}
                      onClick={() => handleDrawFromHome(stateId)}
                    >
                      <span className="nordic-tile-doodle">
                        <CozyDoodle state={stateId} size={36} />
                      </span>
                      <span className="nordic-tile-copy">
                        <span className="nordic-tile-label">{meta.label}</span>
                        {showDescriptions && (
                          <span className="nordic-tile-whisper">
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
              Install One Minute Pause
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
    </>
  )
}
