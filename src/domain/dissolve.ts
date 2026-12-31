import type { Draw } from './types'

export const CARD_DISSOLVE_MS = 2_500

export type CardDissolvePhase =
  | 'inactive'
  | 'active'
  | 'dissolving'
  | 'completed'

export interface CardDissolveSnapshot {
  readonly phase: CardDissolvePhase
  readonly durationMs: number
  readonly elapsedMs: number
  readonly remainingSec: number
  readonly remainingProgress: number
  readonly dissolveProgress: number
  readonly isDissolving: boolean
  readonly isCompleted: boolean
}

export interface CardDissolveOptions {
  readonly reducedMotion?: boolean
}

const INACTIVE_DISSOLVE_SNAPSHOT: CardDissolveSnapshot = {
  phase: 'inactive',
  durationMs: 0,
  elapsedMs: 0,
  remainingSec: 0,
  remainingProgress: 0,
  dissolveProgress: 0,
  isDissolving: false,
  isCompleted: false,
}

export function evaluateCardDissolve(
  draw: Pick<Draw, 'drawnAt' | 'card'> | null,
  nowMs: number,
  options: CardDissolveOptions = {},
): CardDissolveSnapshot {
  if (draw === null) {
    return INACTIVE_DISSOLVE_SNAPSHOT
  }

  const durationMs = Math.max(0, draw.card.duration_sec * 1_000)
  const elapsedMs = Math.max(0, nowMs - draw.drawnAt)

  if (elapsedMs < durationMs) {
    const remainingMs = durationMs - elapsedMs
    return {
      phase: 'active',
      durationMs,
      elapsedMs,
      remainingSec: Math.ceil(remainingMs / 1_000),
      remainingProgress: durationMs > 0 ? remainingMs / durationMs : 0,
      dissolveProgress: 0,
      isDissolving: false,
      isCompleted: false,
    }
  }

  if (options.reducedMotion || elapsedMs >= durationMs + CARD_DISSOLVE_MS) {
    return {
      phase: 'completed',
      durationMs,
      elapsedMs,
      remainingSec: 0,
      remainingProgress: 0,
      dissolveProgress: 1,
      isDissolving: false,
      isCompleted: true,
    }
  }

  const dissolveProgress = (elapsedMs - durationMs) / CARD_DISSOLVE_MS

  return {
    phase: 'dissolving',
    durationMs,
    elapsedMs,
    remainingSec: 0,
    remainingProgress: 0,
    dissolveProgress,
    isDissolving: true,
    isCompleted: false,
  }
}
