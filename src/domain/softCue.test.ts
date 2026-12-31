import { describe, expect, it } from 'vitest'
import {
  FATIGUE_STATES,
  SEED_DECK,
  SOFT_CUE_STORAGE_KEY,
  createInitialSoftCueState,
  createInitialState,
  dismissDraw,
  isSoftCueReady,
  loadSoftCueState,
  resetSoftCueAfterDismiss,
  saveSoftCueState,
  setSoftCueCadence,
  startDraw,
  type SoftCueStorage,
} from './index'

function createMemoryStorage(
  initial: Record<string, string> = {},
): SoftCueStorage {
  const data = new Map<string, string>(Object.entries(initial))
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
  }
}

describe('Soft Cue cadence and readiness', () => {
  it('defaults to off with no scheduled readiness timestamp and is never ready', () => {
    const state = createInitialSoftCueState()

    expect(state).toEqual({
      cadence: 'off',
      nextCueAt: null,
    })
    expect(isSoftCueReady(state, () => 1_700_000_000_000)).toBe(false)
  })

  it('transitions across 20m, 35m, and off cadences and detects readiness at exact timestamp boundaries', () => {
    const t0 = 1_700_000_000_000
    const twentyMinMs = 20 * 60 * 1_000
    const thirtyFiveMinMs = 35 * 60 * 1_000

    const twenty = setSoftCueCadence(createInitialSoftCueState(), '20m', () => t0)
    expect(twenty).toEqual({
      cadence: '20m',
      nextCueAt: t0 + twentyMinMs,
    })
    expect(isSoftCueReady(twenty, () => t0 + twentyMinMs - 1)).toBe(false)
    expect(isSoftCueReady(twenty, () => t0 + twentyMinMs)).toBe(true)
    expect(isSoftCueReady(twenty, () => t0 + twentyMinMs + 60_000)).toBe(true)

    const t1 = t0 + 5 * 60 * 1_000
    const thirtyFive = setSoftCueCadence(twenty, '35m', () => t1)
    expect(thirtyFive).toEqual({
      cadence: '35m',
      nextCueAt: t1 + thirtyFiveMinMs,
    })
    expect(isSoftCueReady(thirtyFive, () => t1 + thirtyFiveMinMs - 1)).toBe(false)
    expect(isSoftCueReady(thirtyFive, () => t1 + thirtyFiveMinMs)).toBe(true)

    const off = setSoftCueCadence(thirtyFive, 'off', () => t1 + thirtyFiveMinMs)
    expect(off).toEqual({
      cadence: 'off',
      nextCueAt: null,
    })
    expect(isSoftCueReady(off, () => t1 + thirtyFiveMinMs + 999_999)).toBe(false)
  })

  it('resets nextCueAt to now + cadence on Break Card dismissal without altering off state', () => {
    const t0 = 1_700_000_000_000
    const twentyMinMs = 20 * 60 * 1_000
    const thirtyFiveMinMs = 35 * 60 * 1_000

    const readyTwenty = setSoftCueCadence(
      createInitialSoftCueState(),
      '20m',
      () => t0,
    )
    const dismissAt = t0 + twentyMinMs + 45_000
    expect(isSoftCueReady(readyTwenty, () => dismissAt)).toBe(true)

    const resetTwenty = resetSoftCueAfterDismiss(readyTwenty, () => dismissAt)
    expect(resetTwenty).toEqual({
      cadence: '20m',
      nextCueAt: dismissAt + twentyMinMs,
    })
    expect(isSoftCueReady(resetTwenty, () => dismissAt)).toBe(false)
    expect(
      isSoftCueReady(resetTwenty, () => dismissAt + twentyMinMs),
    ).toBe(true)

    const activeThirtyFive = setSoftCueCadence(
      createInitialSoftCueState(),
      '35m',
      () => t0,
    )
    const earlyDismissAt = t0 + 3 * 60 * 1_000
    const resetThirtyFive = resetSoftCueAfterDismiss(
      activeThirtyFive,
      () => earlyDismissAt,
    )
    expect(resetThirtyFive).toEqual({
      cadence: '35m',
      nextCueAt: earlyDismissAt + thirtyFiveMinMs,
    })

    const offState = createInitialSoftCueState()
    expect(resetSoftCueAfterDismiss(offState, () => dismissAt)).toEqual({
      cadence: 'off',
      nextCueAt: null,
    })
  })

  it('persists cadence and nextCueAt to storage and restores readiness on return', () => {
    const storage = createMemoryStorage()
    const t0 = 1_700_000_000_000
    const state = setSoftCueCadence(createInitialSoftCueState(), '35m', () => t0)

    saveSoftCueState(state, storage)
    const restored = loadSoftCueState(storage)

    expect(restored).toEqual({
      cadence: '35m',
      nextCueAt: t0 + 35 * 60 * 1_000,
    })
    expect(isSoftCueReady(restored, () => t0 + 34 * 60 * 1_000)).toBe(false)
    expect(isSoftCueReady(restored, () => t0 + 35 * 60 * 1_000)).toBe(true)
  })

  it('falls back safely to off state when storage is empty, corrupted, or unavailable', () => {
    expect(loadSoftCueState(createMemoryStorage())).toEqual({
      cadence: 'off',
      nextCueAt: null,
    })
    expect(
      loadSoftCueState(
        createMemoryStorage({ [SOFT_CUE_STORAGE_KEY]: '{not-json' }),
      ),
    ).toEqual({
      cadence: 'off',
      nextCueAt: null,
    })
    expect(
      loadSoftCueState(
        createMemoryStorage({
          [SOFT_CUE_STORAGE_KEY]: JSON.stringify({
            cadence: '99m',
            nextCueAt: 123,
          }),
        }),
      ),
    ).toEqual({
      cadence: 'off',
      nextCueAt: null,
    })
    expect(
      loadSoftCueState(
        createMemoryStorage({
          [SOFT_CUE_STORAGE_KEY]: JSON.stringify({
            cadence: '20m',
            nextCueAt: 'invalid',
          }),
        }),
      ),
    ).toEqual({
      cadence: 'off',
      nextCueAt: null,
    })

    const throwingStorage: SoftCueStorage = {
      getItem: () => {
        throw new Error('storage disabled')
      },
      setItem: () => {
        throw new Error('quota exceeded')
      },
    }
    expect(loadSoftCueState(throwingStorage)).toEqual({
      cadence: 'off',
      nextCueAt: null,
    })
    expect(() =>
      saveSoftCueState({ cadence: '20m', nextCueAt: 1234 }, throwingStorage),
    ).not.toThrow()
  })

  it('never locks Draws for any Fatigue State whether Soft Cue is waiting, ready, or off', () => {
    const t0 = 1_700_000_000_000
    const waitingCue = setSoftCueCadence(
      createInitialSoftCueState(),
      '20m',
      () => t0,
    )
    expect(isSoftCueReady(waitingCue, () => t0 + 1_000)).toBe(false)

    let engine = createInitialState()
    for (const state of FATIGUE_STATES) {
      engine = startDraw(engine, state, SEED_DECK, {
        now: () => t0 + 1_000,
        random: () => 0,
      })
      expect(engine.activeDraw?.state).toBe(state)
      engine = dismissDraw(engine)
      expect(engine.activeDraw).toBeNull()
    }

    const afterDismiss = resetSoftCueAfterDismiss(waitingCue, () => t0 + 2_000)
    expect(afterDismiss).toEqual({
      cadence: '20m',
      nextCueAt: t0 + 2_000 + 20 * 60 * 1_000,
    })
  })
})
