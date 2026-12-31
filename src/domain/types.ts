export type FatigueState =
  | 'brain_fog'
  | 'a_bit_lonely'
  | 'bored_flat'
  | 'do_nothing'
  | 'low_battery'

export type ContextSlice =
  | 'desk_stealth'
  | 'commute_airlock'
  | 'home_breather'
  | 'late_night_loneliness_rescue'

export type SenseChannel =
  | 'visual'
  | 'tactile'
  | 'breath'
  | 'posture'
  | 'auditory'
  | 'imagination'
  | 'stillness'

export type BreakCardSource = 'curated_seed' | 'community'

export interface BreakCard {
  readonly id: string
  readonly state: FatigueState
  readonly scenes: readonly ContextSlice[]
  readonly senses: readonly SenseChannel[]
  readonly duration_sec: number
  readonly low_cost_zero_social: boolean
  readonly text: string
  readonly allow_skip: boolean
  readonly source: BreakCardSource
}

export interface FatigueStatePalette {
  readonly fill: string
  readonly fillSecondary?: string
  readonly surfaceTint: string
  readonly border: string
  readonly accent?: string
  readonly accentSecondary?: string
  readonly fadeTarget?: string
}

export interface FatigueStateMeta {
  readonly id: FatigueState
  readonly label: string
  readonly whisper: string
  readonly palette: FatigueStatePalette
}

export interface Draw {
  readonly state: FatigueState
  readonly card: BreakCard
  readonly skipCount: number
  readonly isFreePassFallback: boolean
  readonly isLowBatteryDowngraded: boolean
  readonly drawnAt: number
}

export interface DrawEngineState {
  readonly activeDraw: Draw | null
}

export type EngineClock = () => number

export interface DrawOptions {
  readonly now?: EngineClock
  readonly random?: () => number
  readonly isLowBatteryDowngraded?: boolean
}
