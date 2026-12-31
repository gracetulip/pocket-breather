import type { FatigueState, FatigueStateMeta } from './types'

export const FATIGUE_STATES: readonly FatigueState[] = [
  'brain_fog',
  'a_bit_lonely',
  'bored_flat',
  'do_nothing',
  'low_battery',
] as const

export const FATIGUE_STATE_META: Readonly<
  Record<FatigueState, FatigueStateMeta>
> = {
  brain_fog: {
    id: 'brain_fog',
    label: 'Brain Fog',
    whisper: 'Unfocus the screen for a minute',
    palette: {
      fill: '#CFE6E4',
      fillSecondary: '#DCE9F2',
      surfaceTint: '#F2F8F7',
      border: '#BBD6D4',
    },
  },
  a_bit_lonely: {
    id: 'a_bit_lonely',
    label: 'A Bit Lonely',
    whisper: 'Quiet company, zero pressure',
    palette: {
      fill: '#D4E0F5',
      surfaceTint: '#F3F6FC',
      border: '#C0D0EC',
    },
  },
  bored_flat: {
    id: 'bored_flat',
    label: 'Bored / Flat',
    whisper: 'A tiny spark without the noise',
    palette: {
      fill: '#F5D8C6',
      surfaceTint: '#FDF5F0',
      border: '#E8C5AF',
    },
  },
  do_nothing: {
    id: 'do_nothing',
    label: 'Do Nothing',
    whisper: 'Legal permission to just pause',
    palette: {
      fill: '#DCE9CF',
      surfaceTint: '#F5F9F1',
      border: '#C8DAB7',
    },
  },
  low_battery: {
    id: 'low_battery',
    label: 'Low Battery',
    whisper: 'Gentle warmth that fades on its own',
    palette: {
      fill: '#F7E3A8',
      surfaceTint: '#FDF9EC',
      border: '#EBD391',
      accent: '#F2A65A',
      accentSecondary: '#E97A8C',
      fadeTarget: '#F6EFE2',
    },
  },
}

const FATIGUE_STATE_SET: ReadonlySet<string> = new Set(FATIGUE_STATES)

export function isFatigueState(value: unknown): value is FatigueState {
  return typeof value === 'string' && FATIGUE_STATE_SET.has(value)
}
