import { describe, expect, it } from 'vitest'
import {
  createInitialState,
  quietlySkip,
  startDraw,
  switchFatigueState,
} from './engine'
import {
  QUIET_PREFERENCES_STORAGE_KEY,
  createInitialQuietPreferences,
  loadQuietPreferences,
  saveQuietPreferences,
} from './preferences'
import { SEED_DECK } from './seedDeck'
import { SHUFFLE_BAG_STORAGE_KEY } from './shuffleBag'
import { createMemoryStorage } from './testHelpers'
import type { BreakCard } from './types'

describe('Quiet Preferences (Quiet at Desk, Ending Cue & Show Descriptions)', () => {
  it('defaults quietAtDesk, endingCue, and showDescriptions to false when storage is empty or unavailable', () => {
    expect(createInitialQuietPreferences()).toEqual({
      quietAtDesk: false,
      endingCue: false,
      showDescriptions: false,
    })
    expect(loadQuietPreferences(null)).toEqual({
      quietAtDesk: false,
      endingCue: false,
      showDescriptions: false,
    })
    expect(loadQuietPreferences(createMemoryStorage())).toEqual({
      quietAtDesk: false,
      endingCue: false,
      showDescriptions: false,
    })
  })

  it('persists quietAtDesk, endingCue, and showDescriptions cleanly and recovers from corrupt storage', () => {
    const storage = createMemoryStorage()
    saveQuietPreferences(
      { quietAtDesk: true, endingCue: true, showDescriptions: true },
      storage,
    )

    expect(loadQuietPreferences(storage)).toEqual({
      quietAtDesk: true,
      endingCue: true,
      showDescriptions: true,
    })

    storage.setItem(QUIET_PREFERENCES_STORAGE_KEY, '{not-valid-json')
    expect(loadQuietPreferences(storage)).toEqual({
      quietAtDesk: false,
      endingCue: false,
      showDescriptions: false,
    })

    storage.setItem(
      QUIET_PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        quietAtDesk: 'yes',
        endingCue: true,
        showDescriptions: 1,
      }),
    )
    expect(loadQuietPreferences(storage)).toEqual({
      quietAtDesk: false,
      endingCue: true,
      showDescriptions: false,
    })
  })
})

describe('Quiet at Desk filtering across Draw, Skip, Free Pass Fallback, and Shuffle Bag', () => {
  it('restricts Draws, Skips, Free Pass Fallbacks, and silent refills to desk_stealth cards without back-to-back repeats or history', () => {
    const storage = createMemoryStorage()
    let engine = createInitialState()
    let previousId: string | undefined

    // Draw across 10 cycles for a_bit_lonely (3 desk_stealth cards -> multiple refills)
    for (let i = 0; i < 10; i++) {
      engine = startDraw(engine, 'a_bit_lonely', SEED_DECK, {
        storage,
        deskStealthOnly: true,
        random: () => 0,
      })
      const drawn = engine.activeDraw?.card
      expect(drawn?.scenes).toContain('desk_stealth')
      if (previousId !== undefined) {
        expect(drawn?.id).not.toBe(previousId)
      }
      previousId = drawn?.id
    }

    // Skip twice -> Free Pass Fallback from do_nothing must also be desk_stealth
    engine = quietlySkip(engine, SEED_DECK, {
      storage,
      deskStealthOnly: true,
      random: () => 0,
    })
    expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')
    expect(engine.activeDraw?.card.id).not.toBe(previousId)

    const afterFirstSkipId = engine.activeDraw?.card.id
    engine = quietlySkip(engine, SEED_DECK, {
      storage,
      deskStealthOnly: true,
      random: () => 0,
    })
    expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')
    expect(engine.activeDraw?.card.id).not.toBe(afterFirstSkipId)

    engine = quietlySkip(engine, SEED_DECK, {
      storage,
      deskStealthOnly: true,
      random: () => 0,
    })
    expect(engine.activeDraw?.isFreePassFallback).toBe(true)
    expect(engine.activeDraw?.state).toBe('do_nothing')
    expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')

    // Switch Fatigue State preserves desk_stealth filter
    engine = switchFatigueState(engine, 'low_battery', SEED_DECK, {
      storage,
      deskStealthOnly: true,
      random: () => 0,
    })
    expect(engine.activeDraw?.state).toBe('low_battery')
    expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')

    // Verify Shuffle Bag storage holds only unseen IDs per state, zero completion history
    const persistedRaw = storage.getItem(SHUFFLE_BAG_STORAGE_KEY)
    expect(persistedRaw).not.toBeNull()
    const persisted = JSON.parse(persistedRaw!) as Record<string, unknown>
    expect(Object.keys(persisted).every((k) => k !== 'history' && k !== 'completed')).toBe(true)
    for (const value of Object.values(persisted)) {
      expect(Array.isArray(value)).toBe(true)
    }
  })

  it('avoids back-to-back repeats cleanly when toggling Quiet at Desk on and off between Draws', () => {
    const storage = createMemoryStorage()
    let engine = startDraw(createInitialState(), 'low_battery', SEED_DECK, {
      storage,
      deskStealthOnly: true,
      random: () => 0,
    })
    const firstId = engine.activeDraw?.card.id
    expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')

    // Turn filter off
    engine = startDraw(engine, 'low_battery', SEED_DECK, {
      storage,
      deskStealthOnly: false,
      random: () => 0,
    })
    const secondId = engine.activeDraw?.card.id
    expect(secondId).not.toBe(firstId)

    // Turn filter back on
    engine = startDraw(engine, 'low_battery', SEED_DECK, {
      storage,
      deskStealthOnly: true,
      random: () => 0,
    })
    expect(engine.activeDraw?.card.scenes).toContain('desk_stealth')
    expect(engine.activeDraw?.card.id).not.toBe(secondId)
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
})
