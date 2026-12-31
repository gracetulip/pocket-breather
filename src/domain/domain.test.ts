import { describe, expect, it } from 'vitest'
import {
  FATIGUE_STATES,
  FATIGUE_STATE_META,
  SEED_DECK,
  createInitialState,
  dismissDraw,
  isFatigueState,
  startDraw,
} from './index'

describe('Fatigue State metadata and palettes', () => {
  it('defines the five canonical Fatigue States with cream-paper pastel palettes', () => {
    expect(FATIGUE_STATES).toEqual([
      'brain_fog',
      'a_bit_lonely',
      'bored_flat',
      'do_nothing',
      'low_battery',
    ])

    expect(FATIGUE_STATE_META.brain_fog.label).toBe('Brain Fog')
    expect(FATIGUE_STATE_META.brain_fog.palette.fill).toBe('#CFE6E4')
    expect(FATIGUE_STATE_META.brain_fog.palette.fillSecondary).toBe('#DCE9F2')
    expect(FATIGUE_STATE_META.brain_fog.palette.accent).toBeUndefined()

    expect(FATIGUE_STATE_META.a_bit_lonely.label).toBe('A Bit Lonely')
    expect(FATIGUE_STATE_META.a_bit_lonely.palette.fill).toBe('#D4E0F5')
    expect(FATIGUE_STATE_META.a_bit_lonely.palette.accent).toBeUndefined()

    expect(FATIGUE_STATE_META.bored_flat.label).toBe('Bored / Flat')
    expect(FATIGUE_STATE_META.bored_flat.palette.fill).toBe('#F5D8C6')
    expect(FATIGUE_STATE_META.bored_flat.palette.accent).toBeUndefined()

    expect(FATIGUE_STATE_META.do_nothing.label).toBe('Do Nothing')
    expect(FATIGUE_STATE_META.do_nothing.palette.fill).toBe('#DCE9CF')
    expect(FATIGUE_STATE_META.do_nothing.palette.accent).toBeUndefined()

    expect(FATIGUE_STATE_META.low_battery.label).toBe('Low Battery')
    expect(FATIGUE_STATE_META.low_battery.palette.fill).toBe('#F7E3A8')
    expect(FATIGUE_STATE_META.low_battery.palette.accent).toBe('#F2A65A')
    expect(FATIGUE_STATE_META.low_battery.palette.accentSecondary).toBe(
      '#E97A8C',
    )
    expect(FATIGUE_STATE_META.low_battery.palette.fadeTarget).toBe('#F6EFE2')
  })

  it('validates Fatigue State identifiers via isFatigueState', () => {
    for (const state of FATIGUE_STATES) {
      expect(isFatigueState(state)).toBe(true)
    }
    expect(isFatigueState('mood_happy')).toBe(false)
    expect(isFatigueState('')).toBe(false)
    expect(isFatigueState(null)).toBe(false)
    expect(isFatigueState(undefined)).toBe(false)
  })
})

describe('Curated English seed deck', () => {
  it('contains 320 unique Break Cards with >= 60 per Fatigue State and >= 25% Do Nothing share', () => {
    expect(SEED_DECK).toHaveLength(320)

    const ids = new Set(SEED_DECK.map((card) => card.id))
    expect(ids.size).toBe(320)

    const uniqueTexts = new Set(
      SEED_DECK.map((card) => card.text.trim().toLowerCase()),
    )
    expect(uniqueTexts.size).toBe(320)

    const counts = new Map<string, number>()
    for (const card of SEED_DECK) {
      counts.set(card.state, (counts.get(card.state) ?? 0) + 1)
    }

    for (const state of FATIGUE_STATES) {
      expect(counts.get(state) ?? 0).toBeGreaterThanOrEqual(60)
    }

    const doNothingCount = counts.get('do_nothing') ?? 0
    expect(doNothingCount).toBe(80)
    expect(doNothingCount / SEED_DECK.length).toBeGreaterThanOrEqual(0.25)
  })

  it('populates the full MVP schema with calm, zero-social, zero-KPI copy', () => {
    const validScenes = new Set([
      'desk_stealth',
      'commute_airlock',
      'home_breather',
      'late_night_loneliness_rescue',
    ])
    const validSenses = new Set([
      'visual',
      'tactile',
      'breath',
      'posture',
      'auditory',
      'imagination',
      'stillness',
    ])
    const forbiddenPatterns = [
      /\bstreak\b/i,
      /\bkpi\b/i,
      /\bproductive\b/i,
      /\bproductivity\b/i,
      /\bbuy\b/i,
      /\bpurchase\b/i,
      /\bcall a friend\b/i,
      /\btext someone\b/i,
      /\bpost on\b/i,
      /\byou should\b/i,
      /\beat (?:a |some )?(?:sweet|candy|chocolate|sugar)\b/i,
    ]

    for (const card of SEED_DECK) {
      expect(card.id.trim().length).toBeGreaterThan(0)
      expect(isFatigueState(card.state)).toBe(true)
      expect(card.scenes.length).toBeGreaterThan(0)
      for (const scene of card.scenes) {
        expect(validScenes.has(scene)).toBe(true)
      }
      expect(card.senses.length).toBeGreaterThan(0)
      for (const sense of card.senses) {
        expect(validSenses.has(sense)).toBe(true)
      }
      expect(card.duration_sec).toBeGreaterThanOrEqual(30)
      expect(card.duration_sec).toBeLessThanOrEqual(90)
      expect(card.low_cost_zero_social).toBe(true)
      expect(card.text.trim().length).toBeGreaterThan(15)
      expect(typeof card.allow_skip).toBe('boolean')
      expect(card.source).toBe('curated_seed')

      for (const pattern of forbiddenPatterns) {
        expect(card.text).not.toMatch(pattern)
      }
    }
  })

  it('guarantees at least 30 genuinely invisible desk_stealth cards per Fatigue State and excludes visibly noticeable motions', () => {
    for (const state of FATIGUE_STATES) {
      const deskStealthCards = SEED_DECK.filter(
        (card) => card.state === state && card.scenes.includes('desk_stealth'),
      )
      expect(deskStealthCards.length).toBeGreaterThanOrEqual(30)
    }

    const noticeableIds = ['bf-05', 'lb-03', 'lb-04']
    for (const id of noticeableIds) {
      const card = SEED_DECK.find((entry) => entry.id === id)
      expect(card).toBeDefined()
      expect(card?.scenes).not.toContain('desk_stealth')
    }
  })

  it('keeps every Do Nothing prompt ultra-short (5 to 10 words) for zero cognitive demand', () => {
    const doNothingCards = SEED_DECK.filter(
      (card) => card.state === 'do_nothing',
    )
    expect(doNothingCards.length).toBe(80)

    for (const card of doNothingCards) {
      const words = card.text.trim().split(/\s+/)
      expect(words.length).toBeGreaterThanOrEqual(5)
      expect(words.length).toBeLessThanOrEqual(10)
    }
  })
})

describe('Core Draw lifecycle', () => {
  it('starts with no active Draw', () => {
    expect(createInitialState()).toEqual({ activeDraw: null })
  })

  it('draws a Break Card for the selected Fatigue State with deterministic clock and random', () => {
    const initial = createInitialState()
    const drawn = startDraw(initial, 'brain_fog', SEED_DECK, {
      now: () => 1_700_000_000_000,
      random: () => 0,
    })

    expect(initial.activeDraw).toBeNull()
    expect(drawn.activeDraw).not.toBeNull()
    expect(drawn.activeDraw?.state).toBe('brain_fog')
    expect(drawn.activeDraw?.card.state).toBe('brain_fog')
    expect(drawn.activeDraw?.card.id).toBe('bf-01')
    expect(drawn.activeDraw?.skipCount).toBe(0)
    expect(drawn.activeDraw?.isFreePassFallback).toBe(false)
    expect(drawn.activeDraw?.isLowBatteryDowngraded).toBe(false)
    expect(drawn.activeDraw?.drawnAt).toBe(1_700_000_000_000)
  })

  it('avoids repeating the immediately active Break Card when redrawing the same Fatigue State', () => {
    const first = startDraw(createInitialState(), 'do_nothing', SEED_DECK, {
      now: () => 1_000,
      random: () => 0,
    })
    const second = startDraw(first, 'do_nothing', SEED_DECK, {
      now: () => 2_000,
      random: () => 0,
    })

    expect(first.activeDraw?.card.id).toBe('dn-01')
    expect(second.activeDraw?.card.id).not.toBe('dn-01')
    expect(second.activeDraw?.card.state).toBe('do_nothing')
    expect(second.activeDraw?.drawnAt).toBe(2_000)
  })

  it('starts a fresh Draw when switching Fatigue States mid-Draw', () => {
    const first = startDraw(createInitialState(), 'a_bit_lonely', SEED_DECK, {
      now: () => 10_000,
      random: () => 0.2,
    })
    const switched = startDraw(first, 'low_battery', SEED_DECK, {
      now: () => 15_000,
      random: () => 0.5,
    })

    expect(switched.activeDraw?.state).toBe('low_battery')
    expect(switched.activeDraw?.card.state).toBe('low_battery')
    expect(switched.activeDraw?.skipCount).toBe(0)
    expect(switched.activeDraw?.isFreePassFallback).toBe(false)
    expect(switched.activeDraw?.drawnAt).toBe(15_000)
  })

  it('dismisses an active Draw back to null without mutating prior state', () => {
    const drawn = startDraw(createInitialState(), 'bored_flat', SEED_DECK, {
      now: () => 5_000,
      random: () => 0,
    })
    const dismissed = dismissDraw(drawn)

    expect(drawn.activeDraw).not.toBeNull()
    expect(dismissed.activeDraw).toBeNull()
    expect(dismissDraw(dismissed).activeDraw).toBeNull()
  })

  it('throws a descriptive error when no Break Cards exist for the requested Fatigue State', () => {
    expect(() =>
      startDraw(createInitialState(), 'brain_fog', []),
    ).toThrow(/brain_fog/)
  })
})


