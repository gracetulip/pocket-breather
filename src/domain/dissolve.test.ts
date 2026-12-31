import { describe, expect, it } from 'vitest'
import {
  CARD_DISSOLVE_MS,
  evaluateCardDissolve,
} from './dissolve'
import { SEED_DECK } from './seedDeck'
import type { Draw } from './types'

function makeDraw(durationSec: number, drawnAt = 10_000): Draw {
  const baseCard = SEED_DECK[0]
  return {
    state: baseCard.state,
    card: { ...baseCard, duration_sec: durationSec },
    skipCount: 0,
    isFreePassFallback: false,
    isLowBatteryDowngraded: false,
    drawnAt,
  }
}

describe('Break Card duration badge and slow dissolve', () => {
  it('returns an inactive snapshot when no Draw is active', () => {
    const snap = evaluateCardDissolve(null, 50_000)
    expect(snap).toEqual({
      phase: 'inactive',
      durationMs: 0,
      elapsedMs: 0,
      remainingSec: 0,
      remainingProgress: 0,
      dissolveProgress: 0,
      isDissolving: false,
      isCompleted: false,
    })
  })

  it('counts down remaining seconds calmly from real elapsed wall-clock time', () => {
    const draw = makeDraw(45, 1_000)

    const atStart = evaluateCardDissolve(draw, 1_000)
    expect(atStart.phase).toBe('active')
    expect(atStart.remainingSec).toBe(45)
    expect(atStart.dissolveProgress).toBe(0)
    expect(atStart.isDissolving).toBe(false)
    expect(atStart.isCompleted).toBe(false)

    // Still 45s until a full second has passed
    expect(evaluateCardDissolve(draw, 1_500).remainingSec).toBe(45)

    // After 1.001s elapsed, 44s remain
    expect(evaluateCardDissolve(draw, 2_001).remainingSec).toBe(44)

    // 200ms before duration ends, 1s remains
    const nearEnd = evaluateCardDissolve(draw, 45_800)
    expect(nearEnd.phase).toBe('active')
    expect(nearEnd.remainingSec).toBe(1)
    expect(nearEnd.dissolveProgress).toBe(0)
  })

  it('transitions into slow dissolve once duration_sec elapses and completes after CARD_DISSOLVE_MS', () => {
    const draw = makeDraw(45, 1_000)
    const durationEnd = 1_000 + 45_000

    const dissolveStart = evaluateCardDissolve(draw, durationEnd)
    expect(dissolveStart.phase).toBe('dissolving')
    expect(dissolveStart.remainingSec).toBe(0)
    expect(dissolveStart.dissolveProgress).toBe(0)
    expect(dissolveStart.isDissolving).toBe(true)
    expect(dissolveStart.isCompleted).toBe(false)

    const dissolveMid = evaluateCardDissolve(
      draw,
      durationEnd + CARD_DISSOLVE_MS / 2,
    )
    expect(dissolveMid.phase).toBe('dissolving')
    expect(dissolveMid.dissolveProgress).toBeCloseTo(0.5, 5)
    expect(dissolveMid.isDissolving).toBe(true)

    const completed = evaluateCardDissolve(draw, durationEnd + CARD_DISSOLVE_MS)
    expect(completed.phase).toBe('completed')
    expect(completed.remainingSec).toBe(0)
    expect(completed.dissolveProgress).toBe(1)
    expect(completed.isDissolving).toBe(false)
    expect(completed.isCompleted).toBe(true)
  })

  it('completes immediately on background/lock-screen return past duration + dissolve', () => {
    const draw = makeDraw(30, 5_000)
    const afterBackground = evaluateCardDissolve(draw, 5_000 + 120_000)

    expect(afterBackground.phase).toBe('completed')
    expect(afterBackground.remainingSec).toBe(0)
    expect(afterBackground.dissolveProgress).toBe(1)
    expect(afterBackground.isCompleted).toBe(true)
  })

  it('skips the dissolve animation under prefers-reduced-motion once duration elapses', () => {
    const draw = makeDraw(45, 2_000)
    const durationEnd = 2_000 + 45_000

    const beforeEnd = evaluateCardDissolve(draw, durationEnd - 100, {
      reducedMotion: true,
    })
    expect(beforeEnd.phase).toBe('active')
    expect(beforeEnd.remainingSec).toBe(1)

    const atEnd = evaluateCardDissolve(draw, durationEnd, {
      reducedMotion: true,
    })
    expect(atEnd.phase).toBe('completed')
    expect(atEnd.dissolveProgress).toBe(1)
    expect(atEnd.isDissolving).toBe(false)
    expect(atEnd.isCompleted).toBe(true)
  })

  it('clamps negative elapsed time safely if system clock steps backward', () => {
    const draw = makeDraw(45, 10_000)
    const snap = evaluateCardDissolve(draw, 9_000)

    expect(snap.elapsedMs).toBe(0)
    expect(snap.remainingSec).toBe(45)
    expect(snap.phase).toBe('active')
  })

  it('computes peripheral remainingProgress receding from 1 to 0 across duration_sec', () => {
    expect(evaluateCardDissolve(null, 0).remainingProgress).toBe(0)

    const draw = makeDraw(40, 1_000)
    expect(evaluateCardDissolve(draw, 1_000).remainingProgress).toBe(1)
    expect(evaluateCardDissolve(draw, 21_000).remainingProgress).toBeCloseTo(
      0.5,
      5,
    )
    expect(evaluateCardDissolve(draw, 31_000).remainingProgress).toBeCloseTo(
      0.25,
      5,
    )
    expect(evaluateCardDissolve(draw, 41_000).remainingProgress).toBe(0)
    expect(
      evaluateCardDissolve(draw, 41_000 + CARD_DISSOLVE_MS).remainingProgress,
    ).toBe(0)
  })
})
