import { useEffect } from 'react'
import { SOFT_CUE_CADENCES, type SoftCueCadence } from '../domain'

const CADENCE_LABELS: Record<SoftCueCadence, string> = {
  '20m': '20m',
  '35m': '35m',
  off: 'Off',
}

export interface SettingsSheetProps {
  readonly isOpen: boolean
  readonly softCueCadence: SoftCueCadence
  readonly isSoftCueReady: boolean
  readonly quietAtDesk: boolean
  readonly endingCue: boolean
  readonly showDescriptions: boolean
  readonly onClose: () => void
  readonly onSelectSoftCueCadence: (cadence: SoftCueCadence) => void
  readonly onToggleQuietAtDesk: () => void
  readonly onToggleEndingCue: () => void
  readonly onToggleShowDescriptions: () => void
}

export function SettingsSheet({
  isOpen,
  softCueCadence,
  isSoftCueReady,
  quietAtDesk,
  endingCue,
  showDescriptions,
  onClose,
  onSelectSoftCueCadence,
  onToggleQuietAtDesk,
  onToggleEndingCue,
  onToggleShowDescriptions,
}: SettingsSheetProps) {
  useEffect(() => {
    if (!isOpen) {
      return
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) {
    return null
  }

  return (
    <div
      className="sheet-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-sheet-title"
      >
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-header">
          <h2 id="settings-sheet-title" className="sheet-title">
            Settings
          </h2>
          <button type="button" className="sheet-done" onClick={onClose}>
            Done
          </button>
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <strong id="setting-soft-cue-label">Soft Cue</strong>
            <span>
              {isSoftCueReady
                ? 'Ready for a breather'
                : 'Gentle edge glow reminder'}
            </span>
          </div>
          <div
            className="setting-segmented"
            role="group"
            aria-labelledby="setting-soft-cue-label"
          >
            {SOFT_CUE_CADENCES.map((option) => {
              const isSelected = softCueCadence === option
              return (
                <button
                  key={option}
                  type="button"
                  className={`setting-seg-btn${isSelected ? ' setting-seg-btn--active' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectSoftCueCadence(option)}
                >
                  {CADENCE_LABELS[option]}
                </button>
              )
            })}
          </div>
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <strong id="setting-desk-label">Quiet at desk</strong>
            <span>Stay-at-desk cards only</span>
          </div>
          <button
            type="button"
            className="candy-switch"
            aria-pressed={quietAtDesk}
            aria-labelledby="setting-desk-label"
            onClick={onToggleQuietAtDesk}
          />
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <strong id="setting-chime-label">Ending cue</strong>
            <span>Soft chime when card dissolves</span>
          </div>
          <button
            type="button"
            className="candy-switch"
            aria-pressed={endingCue}
            aria-labelledby="setting-chime-label"
            onClick={onToggleEndingCue}
          />
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <strong id="setting-desc-label">Show descriptions</strong>
            <span>Short hints on the 5 break buttons</span>
          </div>
          <button
            type="button"
            className="candy-switch"
            aria-pressed={showDescriptions}
            aria-labelledby="setting-desc-label"
            onClick={onToggleShowDescriptions}
          />
        </div>
      </div>
    </div>
  )
}
