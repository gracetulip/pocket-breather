import {
  FATIGUE_STATE_META,
  type DoodleVariantIndex,
  type FatigueState,
} from '../domain'

const INK_PRIMARY = 'var(--ink-primary, #3A332D)'
const INK_SECONDARY = 'var(--ink-secondary, #756B62)'

export interface CozyDoodleProps {
  state: FatigueState
  variant?: DoodleVariantIndex
  size?: number
  downgraded?: boolean
  className?: string
}

function renderBrainFog(
  variant: DoodleVariantIndex,
  fill: string,
  fillSecondary: string,
) {
  switch (variant) {
    case 0:
      return (
        <>
          {/* Soft mist cloud with gentle clearing wisp */}
          <path
            d="M17 41h29a9 9 0 0 0 1.4-17.9A12 12 0 0 0 24.5 21a10 10 0 0 0-7.5 20Z"
            fill={fill}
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
            fill={fillSecondary}
            stroke={INK_PRIMARY}
            strokeWidth="1.5"
          />
        </>
      )
    case 1:
      return (
        <>
          {/* Open arched window with soft fresh breeze */}
          <path
            d="M18 48V28a14 14 0 0 1 28 0v20H18Z"
            fill={fillSecondary}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 14v34M18 32h28M14 48h36"
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M12 24c6-2 11 2 16 0s9-2 14 0"
            stroke={INK_SECONDARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M24 39c5-2 10 2 16 0s8-2 12 0"
            stroke={INK_SECONDARY}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )
    case 2:
      return (
        <>
          {/* Smooth river pebble resting on calm water ripples */}
          <ellipse
            cx="32"
            cy="41"
            rx="20"
            ry="8"
            fill={fillSecondary}
            stroke={INK_SECONDARY}
            strokeWidth="1.7"
          />
          <ellipse
            cx="32"
            cy="41"
            rx="13"
            ry="4.8"
            stroke={INK_PRIMARY}
            strokeWidth="1.6"
            strokeDasharray="3 3"
          />
          <path
            d="M22 33c0-6 5-10 11-10s10 4 10 9c0 3-4 5-10 5s-11-1.5-11-4Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M27 28c2-1.5 5-2 8-1.5"
            stroke={INK_SECONDARY}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )
    case 3:
      return (
        <>
          {/* Soft rolling horizon hills with calm mist sun */}
          <circle
            cx="42"
            cy="24"
            r="7"
            fill={fillSecondary}
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
          />
          <path
            d="M11 45c7-11 16-14 25-9 6 3 11 2 17-3v14H11v-2Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 25c4-1.5 8-1.5 12 0"
            stroke={INK_SECONDARY}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )
    case 4:
      return (
        <>
          {/* Weightless floating feather drifting down */}
          <path
            d="M45 15c-11 2-20 10-25 22 9 1 18-4 24-13 2-3 2.5-6.5 1-9Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M44 16C34 25 25 35 16 47"
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M24 49c6-2 12 2 19-1"
            stroke={INK_SECONDARY}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeDasharray="3 3"
          />
        </>
      )
  }
}

function renderABitLonely(variant: DoodleVariantIndex, fill: string) {
  switch (variant) {
    case 0:
      return (
        <>
          {/* Warm steaming mug beside a quiet crescent */}
          <path
            d="M17 29h22v11a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9V29Z"
            fill={fill}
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
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )
    case 1:
      return (
        <>
          {/* Cozy curled-up sleeping cat */}
          <path
            d="M15 41c0-9 8-15 18-15s16 6 16 14c0 6-6 9-17 9-11 0-17-3-17-8Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cat ears */}
          <path
            d="M20 29l-2-8 7 4M31 26l5-5 1 8"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Happy closed eyes & tiny nose */}
          <path
            d="M23 35c1.5 1.5 3.5 1.5 5 0M32 35c1.5 1.5 3.5 1.5 5 0"
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Curled tail */}
          <path
            d="M48 41c4-2 5-6 2-9"
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M44 20c2-1 4-1 5 1"
            stroke={INK_SECONDARY}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      )
    case 2:
      return (
        <>
          {/* Warm lit neighborhood window with tiny potted plant */}
          <rect
            x="17"
            y="16"
            width="30"
            height="29"
            rx="4"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
          />
          <path
            d="M32 16v29M17 30h30M13 45h38"
            stroke={INK_PRIMARY}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {/* Tiny sill plant */}
          <path
            d="M38 45l1.5-6h5l1.5 6"
            fill="#FFFDF9"
            stroke={INK_PRIMARY}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M42 39c-2-3-4-4-6-3M42 39c2-3 4-4 6-3"
            stroke={INK_SECONDARY}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )
    case 3:
      return (
        <>
          {/* Cozy rounded table lamp */}
          <path
            d="M21 31l5-14h12l5 14H21Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 31v15M24 46h16"
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Gentle warm glow lines */}
          <path
            d="M19 36l-3 3M45 36l3 3M32 11v2"
            stroke={INK_SECONDARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )
    case 4:
      return (
        <>
          {/* Friendly origami paper boat on calm waves */}
          <path
            d="M14 38l6 7h24l6-7H14Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22 38l10-16 10 16M32 22v16"
            fill="#FFFDF9"
            stroke={INK_PRIMARY}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 50c4-2 8 2 12 0s8 2 12 0 8 2 12 0"
            stroke={INK_SECONDARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle
            cx="47"
            cy="19"
            r="2.4"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="1.5"
          />
        </>
      )
  }
}

function renderBoredFlat(variant: DoodleVariantIndex, fill: string) {
  switch (variant) {
    case 0:
      return (
        <>
          {/* Little paper plane with a playful loop trail */}
          <path
            d="M15 34 49 18 39 45l-9-8-15-3Z"
            fill={fill}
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
        </>
      )
    case 1:
      return (
        <>
          {/* Happy floating sea otter holding a tiny smooth pebble */}
          <path
            d="M15 38c1-7 7-11 17-11s16 4 17 11c-5 4-11 5-17 5s-12-1-17-5Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Little ears */}
          <circle cx="21" cy="28" r="3" fill={fill} stroke={INK_PRIMARY} strokeWidth="1.8" />
          <circle cx="29" cy="26" r="2.6" fill={fill} stroke={INK_PRIMARY} strokeWidth="1.8" />
          {/* Cozy smile + pebble */}
          <circle cx="23" cy="34" r="1.2" fill={INK_PRIMARY} />
          <ellipse
            cx="35"
            cy="35"
            rx="4.2"
            ry="3"
            fill="#FFFDF9"
            stroke={INK_PRIMARY}
            strokeWidth="1.7"
          />
          <path
            d="M12 47c5-2 9 2 14 0s9 2 14 0 8 2 12 0"
            stroke={INK_SECONDARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )
    case 2:
      return (
        <>
          {/* Whimsical little spyglass / pocket telescope */}
          <path
            d="M17 37l25-14 4 8-25 14-4-8Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 37l-5 12M32 37l7 12"
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Twinkle stars */}
          <path
            d="M49 16v5M46.5 18.5h5M53 27v3M51.5 28.5h3"
            stroke={INK_SECONDARY}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )
    case 3:
      return (
        <>
          {/* Playful diamond kite with ribbon tail */}
          <path
            d="M34 13l14 14-14 16-14-16 14-14Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M34 13v30M20 27h28"
            stroke={INK_PRIMARY}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M34 43c-3 4-10 3-13 8"
            stroke={INK_SECONDARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="24" cy="48" r="2.2" fill={fill} stroke={INK_PRIMARY} strokeWidth="1.4" />
        </>
      )
    case 4:
      return (
        <>
          {/* Charming little mini-trophy for everyday desk awards */}
          <path
            d="M21 19h22v10a11 11 0 0 1-22 0V19Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21 22h-4a3.5 3.5 0 0 0 0 7h4M43 22h4a3.5 3.5 0 0 1 0 7h-4"
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M32 40v7M24 47h16"
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M32 25v4M30 27h4"
            stroke={INK_SECONDARY}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )
  }
}

function renderDoNothing(variant: DoodleVariantIndex, fill: string) {
  switch (variant) {
    case 0:
      return (
        <>
          {/* Cozy floating leaf resting on a calm curve */}
          <path
            d="M18 38c2-13 14-22 28-21-1 14-10 25-23 26-2.5.2-5.4-1.8-5-5Z"
            fill={fill}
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
        </>
      )
    case 1:
      return (
        <>
          {/* Lazy hammock slung between two cozy posts */}
          <path
            d="M14 22v26M50 22v26"
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M14 28c10 14 26 14 36 0-6 17-30 17-36 0Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M30 18h5l-4 5h5"
            stroke={INK_SECONDARY}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )
    case 2:
      return (
        <>
          {/* Plump snoozing pillow-cloud */}
          <path
            d="M16 42h31a8.5 8.5 0 0 0 1-17 11.5 11.5 0 0 0-22-2A9.5 9.5 0 0 0 16 42Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 33c1.5 1.8 3.5 1.8 5 0M35 33c1.5 1.8 3.5 1.8 5 0"
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M46 15h4l-3.5 4.5H51"
            stroke={INK_SECONDARY}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )
    case 3:
      return (
        <>
          {/* Friendly out-of-office / pause door hanger tag */}
          <path
            d="M24 23a8 8 0 0 1 16 0v22a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V29a6 6 0 0 1 4-6Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="32"
            cy="22"
            r="3.2"
            fill="#FFFDF9"
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
          />
          {/* Pause symbol inside tag */}
          <path
            d="M29 33v8M35 33v8"
            stroke={INK_PRIMARY}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      )
    case 4:
      return (
        <>
          {/* Round resting teapot with one lazy curl of steam */}
          <path
            d="M20 35a12 11 0 1 0 24 0c0-5-5-9-12-9s-12 4-12 9Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 35l-6-3M44 31h3a3.5 3.5 0 0 1 0 7h-3M28 26a4 4 0 0 1 8 0"
            stroke={INK_PRIMARY}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 20c0-2.5 2.5-3 2.5-5.5"
            stroke={INK_SECONDARY}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )
  }
}

function renderLowBattery(
  variant: DoodleVariantIndex,
  fill: string,
  accent: string | undefined,
  downgraded: boolean,
) {
  const showAccent = !downgraded && Boolean(accent)
  switch (variant) {
    case 0:
      return (
        <>
          {/* Gentle lemon-cream lantern sun with optional subtle candy dot */}
          <circle
            cx="32"
            cy="33"
            r="12"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
          />
          <path
            d="M32 14v4M32 48v4M13 33h4M47 33h4M18.5 19.5l2.8 2.8M42.7 43.7l2.8 2.8M45.5 19.5l-2.8 2.8M21.3 43.7l-2.8 2.8"
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {showAccent && (
            <circle cx="32" cy="33" r="4" fill={accent} opacity="0.85" />
          )}
        </>
      )
    case 1:
      return (
        <>
          {/* Cheerful two-leaf sprout rising from a warm hill */}
          <path
            d="M16 47c5-4 11-6 16-6s11 2 16 6"
            stroke={INK_SECONDARY}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M32 42V27"
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M32 31c-2-8-9-11-15-9 1 7 7 11 15 9Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M32 28c2-8 9-11 15-9-1 7-7 11-15 9Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {showAccent && (
            <circle cx="32" cy="17" r="2.8" fill={accent} opacity="0.88" />
          )}
        </>
      )
    case 2:
      return (
        <>
          {/* Hand-drawn glass of cool water with tiny rising bubbles */}
          <path
            d="M20 18h24l-3 29H23l-3-29Z"
            fill="#FFFDF9"
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21.5 29c4-2 7 2 10.5 0s6.5 2 10.5 0l-1.5 18H23l-1.5-18Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="29" cy="38" r="1.8" stroke={INK_SECONDARY} strokeWidth="1.4" />
          <circle cx="35" cy="34" r="1.4" stroke={INK_SECONDARY} strokeWidth="1.4" />
          {showAccent && (
            <path
              d="M40 18a5 5 0 0 1 8 5l-5 1-3-6Z"
              fill={accent}
              opacity="0.85"
            />
          )}
        </>
      )
    case 3:
      return (
        <>
          {/* Perky little morning songbird on a twig */}
          <path
            d="M14 45h36"
            stroke={INK_SECONDARY}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M20 38c0-9 6-16 14-16 6 0 10 4 11 10l4 2-4 2c-1 6-6 9-14 9-6 0-11-3-11-7Z"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="38" cy="29" r="1.4" fill={INK_PRIMARY} />
          <path
            d="M25 36c3 2 7 2 10-1"
            stroke={INK_PRIMARY}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          {showAccent && (
            <circle cx="35" cy="33" r="2.6" fill={accent} opacity="0.8" />
          )}
        </>
      )
    case 4:
      return (
        <>
          {/* Friendly rounded pocket battery gently topping up */}
          <rect
            x="14"
            y="22"
            width="32"
            height="22"
            rx="6"
            fill="#FFFDF9"
            stroke={INK_PRIMARY}
            strokeWidth="2"
          />
          <path
            d="M46 28h3a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-3"
            stroke={INK_PRIMARY}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect
            x="18"
            y="26"
            width="18"
            height="14"
            rx="3.5"
            fill={fill}
            stroke={INK_PRIMARY}
            strokeWidth="1.6"
          />
          {showAccent && (
            <circle cx="40" cy="33" r="2.8" fill={accent} opacity="0.88" />
          )}
        </>
      )
  }
}

export function CozyDoodle({
  state,
  variant = 0,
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
          {renderBrainFog(
            variant,
            palette.fill,
            palette.fillSecondary ?? palette.fill,
          )}
        </svg>
      )

    case 'a_bit_lonely':
      return <svg {...sharedProps}>{renderABitLonely(variant, palette.fill)}</svg>

    case 'bored_flat':
      return <svg {...sharedProps}>{renderBoredFlat(variant, palette.fill)}</svg>

    case 'do_nothing':
      return <svg {...sharedProps}>{renderDoNothing(variant, palette.fill)}</svg>

    case 'low_battery':
      return (
        <svg {...sharedProps}>
          {renderLowBattery(variant, palette.fill, palette.accent, downgraded)}
        </svg>
      )
  }
}
