import type { EngineClock } from './types'

export type SoftCueCadence = '20m' | '35m' | 'off'

export const SOFT_CUE_CADENCES: readonly SoftCueCadence[] = [
  '20m',
  '35m',
  'off',
] as const

export const SOFT_CUE_CADENCE_MS: Readonly<
  Record<Exclude<SoftCueCadence, 'off'>, number>
> = {
  '20m': 20 * 60 * 1_000,
  '35m': 35 * 60 * 1_000,
}

export const SOFT_CUE_STORAGE_KEY = 'pocket-breather:soft-cue'

export interface SoftCueState {
  readonly cadence: SoftCueCadence
  readonly nextCueAt: number | null
}

export interface SoftCueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function isSoftCueCadence(value: unknown): value is SoftCueCadence {
  return value === '20m' || value === '35m' || value === 'off'
}

export function createInitialSoftCueState(): SoftCueState {
  return {
    cadence: 'off',
    nextCueAt: null,
  }
}

export function setSoftCueCadence(
  _state: SoftCueState,
  cadence: SoftCueCadence,
  now: EngineClock = Date.now,
): SoftCueState {
  if (cadence === 'off') {
    return {
      cadence: 'off',
      nextCueAt: null,
    }
  }

  return {
    cadence,
    nextCueAt: now() + SOFT_CUE_CADENCE_MS[cadence],
  }
}

export function resetSoftCueAfterDismiss(
  state: SoftCueState,
  now: EngineClock = Date.now,
): SoftCueState {
  if (state.cadence === 'off') {
    return state
  }

  return {
    cadence: state.cadence,
    nextCueAt: now() + SOFT_CUE_CADENCE_MS[state.cadence],
  }
}

export function isSoftCueReady(
  state: SoftCueState,
  now: EngineClock = Date.now,
): boolean {
  if (state.cadence === 'off' || state.nextCueAt === null) {
    return false
  }
  return now() >= state.nextCueAt
}

function getDefaultStorage(): SoftCueStorage | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadSoftCueState(
  storage: SoftCueStorage | null = getDefaultStorage(),
): SoftCueState {
  if (!storage) {
    return createInitialSoftCueState()
  }

  try {
    const raw = storage.getItem(SOFT_CUE_STORAGE_KEY)
    if (!raw) {
      return createInitialSoftCueState()
    }

    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) {
      return createInitialSoftCueState()
    }

    const candidate = parsed as { cadence?: unknown; nextCueAt?: unknown }
    if (!isSoftCueCadence(candidate.cadence)) {
      return createInitialSoftCueState()
    }

    if (candidate.cadence === 'off') {
      return createInitialSoftCueState()
    }

    if (
      typeof candidate.nextCueAt !== 'number' ||
      !Number.isFinite(candidate.nextCueAt)
    ) {
      return createInitialSoftCueState()
    }

    return {
      cadence: candidate.cadence,
      nextCueAt: candidate.nextCueAt,
    }
  } catch {
    return createInitialSoftCueState()
  }
}

export function saveSoftCueState(
  state: SoftCueState,
  storage: SoftCueStorage | null = getDefaultStorage(),
): void {
  if (!storage) {
    return
  }

  try {
    storage.setItem(
      SOFT_CUE_STORAGE_KEY,
      JSON.stringify({
        cadence: state.cadence,
        nextCueAt: state.nextCueAt,
      }),
    )
  } catch {
    // Ignore storage write errors (e.g. private browsing or disabled storage)
  }
}
