import { describe, expect, it } from 'vitest'
import {
  MAX_QUIET_SKIPS,
  createInitialState,
  dismissDraw,
  quietlySkip,
  startDraw,
  switchFatigueState,
} from './engine'
import { SEED_DECK } from './seedDeck'
import {
  SHUFFLE_BAG_STORAGE_KEY,
  drawCardFromShuffleBag,
} from './shuffleBag'
import { createMemoryStorage } from './testHelpers'

describe('Shuffle Bag', () => {
  const brainFogIds = SEED_DECK.filter((card) => card.state === 'brain_fog').map(
    (card) => card.id,
  )
  const boredFlatIds = SEED_DECK.filter(
    (card) => card.state === 'bored_flat',
  ).map((card) => card.id)

  it('draws every Break Card for a Fatigue State once before refilling and persists only unseen card IDs', () => {
    const storage = createMemoryStorage()
    const drawnIds: string[] = []
    let bags = undefined

    for (let i = 0; i < brainFogIds.length; i += 1) {
      const result = drawCardFromShuffleBag('brain_fog', SEED_DECK, {
        storage,
        bags,
        random: () => 0,
      })
      drawnIds.push(result.card.id)
      bags = result.bags
    }

    expect(drawnIds).toEqual(brainFogIds)

    const raw = storage.getItem(SHUFFLE_BAG_STORAGE_KEY)
    expect(raw).not.toBeNull()
    const parsed = JSON.parse(raw!) as Record<string, unknown>
    expect(Object.keys(parsed)).toEqual(['brain_fog'])
    expect(parsed.brain_fog).toEqual([])
  })

  it('refills silently when empty and avoids back-to-back repeats across refills', () => {
    const storage = createMemoryStorage()
    let bags = undefined
    let lastCardId: string | undefined
    const expectedLastId = brainFogIds[brainFogIds.length - 1]

    // Exhaust all brain_fog cards; the final card is expectedLastId.
    for (let i = 0; i < brainFogIds.length; i += 1) {
      const result = drawCardFromShuffleBag('brain_fog', SEED_DECK, {
        storage,
        bags,
        excludeCardId: lastCardId,
        random: () => 0,
      })
      bags = result.bags
      lastCardId = result.card.id
    }
    expect(lastCardId).toBe(expectedLastId)

    // Next draw refills silently; even with random() => 0.9999 (which would pick expectedLastId),
    // excludeCardId prevents an immediate back-to-back repeat while keeping expectedLastId in the refilled bag.
    const refilled = drawCardFromShuffleBag('brain_fog', SEED_DECK, {
      storage,
      bags,
      excludeCardId: lastCardId,
      random: () => 0.9999,
    })

    expect(refilled.card.id).not.toBe(expectedLastId)
    expect(refilled.bags.brain_fog).toContain(expectedLastId)
    expect(refilled.bags.brain_fog).toHaveLength(brainFogIds.length - 1)
  })

  it('resumes from persisted unseen IDs across reloads and stores zero counts, timestamps, or history', () => {
    const storage = createMemoryStorage()

    const first = drawCardFromShuffleBag('bored_flat', SEED_DECK, {
      storage,
      random: () => 0,
    })
    expect(first.card.id).toBe(boredFlatIds[0])

    // Simulate reload: no in-memory bags passed, reads directly from storage
    const second = drawCardFromShuffleBag('bored_flat', SEED_DECK, {
      storage,
      random: () => 0,
    })
    expect(second.card.id).toBe(boredFlatIds[1])

    const raw = storage.getItem(SHUFFLE_BAG_STORAGE_KEY)!
    expect(raw).not.toMatch(/count|completed|history|timestamp|drawnAt|last/i)
    expect(JSON.parse(raw)).toEqual({
      bored_flat: boredFlatIds.slice(2),
    })
  })

  it('tracks Shuffle Bags independently per Fatigue State and recovers from corrupted or stale storage', () => {
    const storage = createMemoryStorage()
    storage.setItem(SHUFFLE_BAG_STORAGE_KEY, '{not-valid-json')

    const first = drawCardFromShuffleBag('a_bit_lonely', SEED_DECK, {
      storage,
      random: () => 0,
    })
    expect(first.card.id).toBe('al-01')

    // Inject stale ID alongside a valid ID
    storage.setItem(
      SHUFFLE_BAG_STORAGE_KEY,
      JSON.stringify({
        a_bit_lonely: ['stale-id-999', 'al-04', 'al-04'],
        do_nothing: ['dn-07'],
      }),
    )

    const lonelyDraw = drawCardFromShuffleBag('a_bit_lonely', SEED_DECK, {
      storage,
      random: () => 0,
    })
    expect(lonelyDraw.card.id).toBe('al-04')
    expect(lonelyDraw.bags.do_nothing).toEqual(['dn-07'])
  })
})

describe('Quietly Skip cap, Free Pass Fallback, and mid-Draw state switching', () => {
  it('allows up to 2 Quietly Skips per Draw and surfaces a Do Nothing Free Pass Fallback on the 3rd attempt', () => {
    const storage = createMemoryStorage()
    const opts = { storage, random: () => 0 }

    const initial = startDraw(createInitialState(), 'brain_fog', SEED_DECK, {
      ...opts,
      now: () => 1_000,
    })
    expect(MAX_QUIET_SKIPS).toBe(2)
    expect(initial.activeDraw?.card.id).toBe('bf-01')
    expect(initial.activeDraw?.skipCount).toBe(0)
    expect(initial.activeDraw?.isFreePassFallback).toBe(false)

    const skip1 = quietlySkip(initial, SEED_DECK, {
      ...opts,
      now: () => 2_000,
    })
    expect(skip1.activeDraw?.state).toBe('brain_fog')
    expect(skip1.activeDraw?.card.id).toBe('bf-02')
    expect(skip1.activeDraw?.skipCount).toBe(1)
    expect(skip1.activeDraw?.isFreePassFallback).toBe(false)
    expect(skip1.activeDraw?.drawnAt).toBe(2_000)

    const skip2 = quietlySkip(skip1, SEED_DECK, {
      ...opts,
      now: () => 3_000,
    })
    expect(skip2.activeDraw?.state).toBe('brain_fog')
    expect(skip2.activeDraw?.card.id).toBe('bf-03')
    expect(skip2.activeDraw?.skipCount).toBe(2)
    expect(skip2.activeDraw?.isFreePassFallback).toBe(false)
    expect(skip2.activeDraw?.drawnAt).toBe(3_000)

    // 3rd attempt -> Free Pass Fallback from do_nothing
    const fallback = quietlySkip(skip2, SEED_DECK, {
      ...opts,
      now: () => 4_000,
    })
    expect(fallback.activeDraw?.state).toBe('do_nothing')
    expect(fallback.activeDraw?.card.state).toBe('do_nothing')
    expect(fallback.activeDraw?.card.id).toBe('dn-01')
    expect(fallback.activeDraw?.skipCount).toBe(2)
    expect(fallback.activeDraw?.isFreePassFallback).toBe(true)
    expect(fallback.activeDraw?.isLowBatteryDowngraded).toBe(false)
    expect(fallback.activeDraw?.drawnAt).toBe(4_000)

    // Further quietlySkip attempts on a Free Pass Fallback are no-ops
    const afterFallback = quietlySkip(fallback, SEED_DECK, {
      ...opts,
      now: () => 5_000,
    })
    expect(afterFallback).toBe(fallback)
  })

  it('is a no-op when quietlySkip is called with no active Draw', () => {
    const empty = createInitialState()
    expect(quietlySkip(empty, SEED_DECK)).toBe(empty)
  })

  it('is a no-op when quietlySkip is called on a Break Card with allow_skip: false', () => {
    const lockedDeck = SEED_DECK.map((card) =>
      card.id === 'bf-01' ? { ...card, allow_skip: false } : card,
    )
    const storage = createMemoryStorage()
    const drawn = startDraw(createInitialState(), 'brain_fog', lockedDeck, {
      storage,
      now: () => 1_000,
      random: () => 0,
    })

    expect(drawn.activeDraw?.card.id).toBe('bf-01')
    expect(drawn.activeDraw?.card.allow_skip).toBe(false)

    const afterSkip = quietlySkip(drawn, lockedDeck, {
      storage,
      now: () => 2_000,
      random: () => 0,
    })
    expect(afterSkip).toBe(drawn)
    expect(afterSkip.activeDraw?.skipCount).toBe(0)
  })

  it('switches Fatigue States mid-Draw into a fresh Draw with skipCount reset to 0 and clears Free Pass Fallback', () => {
    const storage = createMemoryStorage()
    const opts = { storage, random: () => 0 }

    const s0 = startDraw(createInitialState(), 'brain_fog', SEED_DECK, {
      ...opts,
      now: () => 1_000,
    })
    const s1 = quietlySkip(s0, SEED_DECK, { ...opts, now: () => 2_000 })
    const s2 = quietlySkip(s1, SEED_DECK, { ...opts, now: () => 3_000 })
    expect(s2.activeDraw?.skipCount).toBe(2)

    // Tapping the already-active non-fallback state does not bypass the skip cap
    const sameState = switchFatigueState(s2, 'brain_fog', SEED_DECK, {
      ...opts,
      now: () => 3_500,
    })
    expect(sameState).toBe(s2)

    // Switching to another Fatigue State resets skipCount to 0 without consuming a skip
    const switched = switchFatigueState(s2, 'a_bit_lonely', SEED_DECK, {
      ...opts,
      now: () => 4_000,
    })
    expect(switched.activeDraw?.state).toBe('a_bit_lonely')
    expect(switched.activeDraw?.card.state).toBe('a_bit_lonely')
    expect(switched.activeDraw?.skipCount).toBe(0)
    expect(switched.activeDraw?.isFreePassFallback).toBe(false)
    expect(switched.activeDraw?.drawnAt).toBe(4_000)

    // Switching from a Free Pass Fallback also starts a fresh Draw
    const fallback = quietlySkip(s2, SEED_DECK, { ...opts, now: () => 5_000 })
    expect(fallback.activeDraw?.isFreePassFallback).toBe(true)

    const outOfFallback = switchFatigueState(fallback, 'bored_flat', SEED_DECK, {
      ...opts,
      now: () => 6_000,
    })
    expect(outOfFallback.activeDraw?.state).toBe('bored_flat')
    expect(outOfFallback.activeDraw?.skipCount).toBe(0)
    expect(outOfFallback.activeDraw?.isFreePassFallback).toBe(false)
  })

  it('uses the persisted Shuffle Bag across dismiss + redraw cycles without back-to-back repeats across refills', () => {
    const storage = createMemoryStorage()
    let state = createInitialState()
    const seen: string[] = []

    for (let i = 0; i < 6; i += 1) {
      state = startDraw(state, 'low_battery', SEED_DECK, {
        storage,
        now: () => (i + 1) * 1_000,
        random: () => (i === 5 ? 0.9999 : 0),
      })
      seen.push(state.activeDraw!.card.id)
      state = dismissDraw(state)
    }

    // First 5 draws exhaust all 5 unique low_battery cards
    expect(seen.slice(0, 5)).toEqual([
      'lb-01',
      'lb-02',
      'lb-03',
      'lb-04',
      'lb-05',
    ])
    // 6th draw refills silently and must not repeat lb-05 back-to-back
    expect(seen[5]).not.toBe('lb-05')
  })

  it('avoids repeating the just-shown Do Nothing card when a Do Nothing Draw resolves into a Free Pass Fallback', () => {
    const storage = createMemoryStorage()
    const opts = { storage, random: () => 0 }

    const s0 = startDraw(createInitialState(), 'do_nothing', SEED_DECK, {
      ...opts,
      now: () => 1_000,
    })
    const s1 = quietlySkip(s0, SEED_DECK, { ...opts, now: () => 2_000 })
    const s2 = quietlySkip(s1, SEED_DECK, { ...opts, now: () => 3_000 })
    const fallback = quietlySkip(s2, SEED_DECK, { ...opts, now: () => 4_000 })

    expect(fallback.activeDraw?.isFreePassFallback).toBe(true)
    expect(fallback.activeDraw?.state).toBe('do_nothing')
    expect(fallback.activeDraw?.card.id).not.toBe(s2.activeDraw?.card.id)
    expect(
      new Set([
        s0.activeDraw?.card.id,
        s1.activeDraw?.card.id,
        s2.activeDraw?.card.id,
        fallback.activeDraw?.card.id,
      ]).size,
    ).toBe(4)
  })
})
