import { describe, expect, it } from 'vitest'
import {
  QUIET_PREFERENCES_STORAGE_KEY,
  createInitialQuietPreferences,
  loadQuietPreferences,
  saveQuietPreferences,
} from './preferences'
import { createInitialState, quietlySkip, startDraw, switchFatigueState } from './engine'
import { SEED_DECK } from './seedDeck'
import { createMemoryStorage } from './testHelpers'
import type { BreakCard } from './types'

describe('Quiet Preferences (Quiet at Desk & Ending Cue)', () => {
  it('defaults both quietAtDesk and endingCue to false when storage is empty or unavailable', () => {
    expect(createInitialQuietPreferences()).toEqual({
      quietAtDesk: false,
      endingCue: false,
    })
    expect(loadQuietPreferences(null)).toEqual({
      quietAtDesk: false,
      endingCue: false,
    })
    expect(loadQuietPreferences(createMemoryStorage())).toEqual({
      quietAtDesk: false,
      endingCue: false,
    })
  })

  it('persists quietAtDesk and endingCue cleanly and recovers from corrupt storage', () => {
    const storage = createMemoryStorage()
    saveQuietPreferences({ quietAtDesk: true, endingCue: true }, storage)

    expect(loadQuietPreferences(storage)).toEqual({
      quietAtDesk: true,
      endingCue: true,
    })

    storage.setItem(QUIET_PREFERENCES_STORAGE_KEY, '{not-valid-json')
    expect(loadQuietPreferences(storage)).toEqual({
      quietAtDesk: false,
      endingCue: false,
    })

    storage.setItem(
      QUIET_PREFERENCES_STORAGE_KEY,
      JSON.stringify({ quietAtDesk: 'yes', endingCue: true }),
    )
    expect(loadQuietPreferences(storage)).toEqual({
      quietAtDesk: false,
      endingCue: true,
    })
  })
})

describe('Quiet at Desk filtering across Draw, Skip, Free Pass Fallback, and Shuffle Bag', () => {
  const mixedDeck: readonly BreakCard[] = [
    ...SEED_DECK,
  ]

  it('restricts Draws, Skips, Free Pass Fallbacks, and silent Shuffle Bag refills to desk_stealth cards', () => {
    const storage = createMemoryStorage()
    let engine = createInitialState()

    // Draw across 10 cycles for a_bit_lonely (which has both desk_stealth and non-desk_stealth cards)
    for (let i = 0; i < 10; i++) {
      engine = startDraw(engine, 'a_bit_lonely', mixedDeck, {
        storage,
        deskStealthOnly: true,
        random: () => 0,
      })
      expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')
    }

    // Skip twice -> Free Pass Fallback from do_nothing must also be desk_stealth
    engine = quietlySkip(engine, mixedDeck, {
      storage,
      deskStealthOnly: true,
      random: () => 0,
    })
    expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')

    engine = quietlySkip(engine, mixedDeck, {
      storage,
      deskStealthOnly: true,
      random: () => 0,
    })
    expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')

    engine = quietlySkip(engine, mixedDeck, {
      storage,
      deskStealthOnly: true,
      random: () => 0,
    })
    expect(engine.activeDraw?.isFreePassFallback).toBe(true)
    expect(engine.activeDraw?.state).toBe('do_nothing')
    expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')

    // Switch Fatigue State preserves desk_stealth filter
    engine = switchFatigueState(engine, 'low_battery', mixedDeck, {
      storage,
      deskStealthOnly: true,
      random: () => 0,
    })
    expect(engine.activeDraw?.state).toBe('low_battery')
    expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')
  })

  it('falls back safely to the full state pool if a custom deck has no desk_stealth cards for that state', () => {
    const nonDeskOnlyDeck: readonly BreakCard[] = [
      {
        id: 'custom-non-desk',
        state: 'brain_fog',
        scenes: ['home_breather'],
        senses: ['stillness'],
        duration_sec: 30,
        low_cost_zero_social: true,
        text: 'Rest your eyes for half a minute.',
        allow_skip: true,
        source: 'curated_seed',
      },
    ]

    const next = startDraw(createInitialState(), 'brain_fog', nonDeskOnlyDeck, {
      deskStealthOnly: true,
      storage: null,
    })
    expect(next.activeDraw?.card.id).toBe('custom-non-desk')
  })

  it('no-ops Ending Cue audio and haptic triggers safely when browser APIs are absent', async () => {
    const { playEndingCue, primeEndingCueAudio } = await import(
      '../utils/endingCueAudio'
    )
    expect(() => primeEndingCueAudio()).not.toThrow()
    expect(() => playEndingCue()).not.toThrow()
    expect(() => playEndingCue({ includeHaptic: false })).not.toThrow()
  })
})
