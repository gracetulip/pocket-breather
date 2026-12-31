import { FATIGUE_STATE_META, type FatigueState } from '../domain'

const INK_PRIMARY = 'var(--ink-primary, #3A332D)'
const INK_SECONDARY = 'var(--ink-secondary, #756B62)'

export interface CozyDoodleProps {
  state: FatigueState
  size?: number
  downgraded?: boolean
  className?: string
}

export function CozyDoodle({
  state,
  size = 64,
  downgraded = false,
  className,
}: CozyDoodleProps) {
  const { palette } = FATIGUE_STATE_META[state]
  const sharedProps = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    'aria-hidden': true as const,
    className,
  }

  switch (state) {
    case 'brain_fog':
      return (
        <svg {...sharedProps}>
          {/* Soft mist cloud with gentle clearing wisp */}
          <path
            d="M17 41h29a9 9 0 0 0 1.4-17.9A12 12 0 0 0 24.5 21a10 10 0 0 0-7.5 20Z"
            fill={palette.fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22 47c4 2 8 2 12 0s8-2 12 0"
            stroke={INK_SECONDARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle
            cx="48"
            cy="18"
            r="3"
            fill={palette.fillSecondary ?? palette.fill}
            stroke={INK_PRIMARY}
            strokeWidth="1.5"
          />
        </svg>
      )

    case 'a_bit_lonely':
      return (
        <svg {...sharedProps}>
          {/* Warm steaming mug beside a quiet crescent */}
          <path
            d="M17 29h22v11a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9V29Z"
            fill={palette.fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M39 32h4a4 4 0 0 1 0 8h-4"
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 23c0-2.5 2-3 2-5.5M31 23c0-2.5 2-3 2-5.5"
            stroke={INK_SECONDARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M49 16a5.5 5.5 0 1 0 4.5 8.5A4.5 4.5 0 0 1 49 16Z"
            fill={palette.fill}
            stroke={INK_PRIMARY}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'bored_flat':
      return (
        <svg {...sharedProps}>
          {/* Little paper plane with a playful loop trail */}
          <path
            d="M15 34 49 18 39 45l-9-8-15-3Z"
            fill={palette.fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M49 18 30 37v8l5-4"
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 46c4 3 10 3 13-1"
            stroke={INK_SECONDARY}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeDasharray="3 3"
          />
        </svg>
      )

    case 'do_nothing':
      return (
        <svg {...sharedProps}>
          {/* Cozy floating leaf resting on a calm curve */}
          <path
            d="M18 38c2-13 14-22 28-21-1 14-10 25-23 26-2.5.2-5.4-1.8-5-5Z"
            fill={palette.fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 42c7-6 15-13 24-19"
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M20 49c8 2 16 2 24 0"
            stroke={INK_SECONDARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'low_battery':
      return (
        <svg {...sharedProps}>
          {/* Gentle lemon-cream lantern sun with optional subtle candy dot */}
          <circle
            cx="32"
            cy="33"
            r="12"
            fill={palette.fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
          />
          <path
            d="M32 14v4M32 48v4M13 33h4M47 33h4M18.5 19.5l2.8 2.8M42.7 43.7l2.8 2.8M45.5 19.5l-2.8 2.8M21.3 43.7l-2.8 2.8"
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {!downgraded && palette.accent && (
            <circle cx="32" cy="33" r="4" fill={palette.accent} opacity="0.85" />
          )}
        </svg>
      )
  }
}
