import { SOFT_CUE_CADENCES, type SoftCueCadence } from '../domain'

const CADENCE_LABELS: Readonly<Record<SoftCueCadence, string>> = {
  '20m': '20m',
  '35m': '35m',
  off: 'Off',
}

interface SoftCueToggleProps {
  readonly cadence: SoftCueCadence
  readonly isReady: boolean
  readonly onSelectCadence: (cadence: SoftCueCadence) => void
}

export function SoftCueToggle({
  cadence,
  isReady,
  onSelectCadence,
}: SoftCueToggleProps) {
  return (
    <div
      className="soft-cue-bar"
      data-soft-cue-ready={isReady ? 'true' : 'false'}
    >
      <div className="soft-cue-row">
        <span className="soft-cue-label" id="soft-cue-label">
          Soft Cue
        </span>
        <div
          className="soft-cue-options"
          role="group"
          aria-labelledby="soft-cue-label"
        >
          {SOFT_CUE_CADENCES.map((option) => {
            const isSelected = cadence === option
            return (
              <button
                key={option}
                type="button"
                className={`soft-cue-option${isSelected ? ' soft-cue-option--active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onSelectCadence(option)}
              >
                {CADENCE_LABELS[option]}
              </button>
            )
          })}
        </div>
      </div>

      {isReady && (
        <p className="soft-cue-badge" role="status" aria-live="polite">
          <span className="soft-cue-dot" aria-hidden="true" />
          Ready for a quiet minute
        </p>
      )}
    </div>
  )
}
