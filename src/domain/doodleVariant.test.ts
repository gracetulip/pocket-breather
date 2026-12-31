import { describe, expect, it } from 'vitest'
import {
  DOODLE_VARIANTS_PER_STATE,
  DOODLE_VARIANT_NAMES,
  FATIGUE_STATES,
  SEED_DECK,
  pickDoodleVariant,
} from './index'

describe('CozyDoodle card variant picker', () => {
  it('defines 5 named doodle variants for each of the 5 Fatigue States', () => {
    for (const state of FATIGUE_STATES) {
      expect(DOODLE_VARIANT_NAMES[state]).toHaveLength(DOODLE_VARIANTS_PER_STATE)
      expect(new Set(DOODLE_VARIANT_NAMES[state]).size).toBe(
        DOODLE_VARIANTS_PER_STATE,
      )
    }
  })

  it('deterministically maps every Break Card to a valid variant and exercises all 25 variants across the seed deck', () => {
    const seenByState = new Map<string, Set<number>>()

    for (const card of SEED_DECK) {
      const first = pickDoodleVariant(card)
      const second = pickDoodleVariant(card)
      expect(first).toBe(second)
      expect(first).toBeGreaterThanOrEqual(0)
      expect(first).toBeLessThan(DOODLE_VARIANTS_PER_STATE)

      let bucket = seenByState.get(card.state)
      if (!bucket) {
        bucket = new Set<number>()
        seenByState.set(card.state, bucket)
      }
      bucket.add(first)
    }

    for (const state of FATIGUE_STATES) {
      const bucket = seenByState.get(state)
      expect(bucket?.size).toBe(DOODLE_VARIANTS_PER_STATE)
    }
  })

  it('matches signature themed cards to their fitting CozyDoodle variant', () => {
    const seaOtterCard = SEED_DECK.find((c) => c.id === 'fl-03')
    const routerCatCard = SEED_DECK.find((c) => c.id === 'al-03')
    const outOfOfficeCard = SEED_DECK.find((c) => c.id === 'dn-08')
    const waterSipCard = SEED_DECK.find((c) => c.id === 'lb-01')

    expect(seaOtterCard).toBeDefined()
    expect(routerCatCard).toBeDefined()
    expect(outOfOfficeCard).toBeDefined()
    expect(waterSipCard).toBeDefined()

    expect(pickDoodleVariant(seaOtterCard!)).toBe(1) // floating_otter
    expect(pickDoodleVariant(routerCatCard!)).toBe(1) // sleepy_cat
    expect(pickDoodleVariant(outOfOfficeCard!)).toBe(3) // do_not_disturb_tag
    expect(pickDoodleVariant(waterSipCard!)).toBe(2) // cool_water_glass
  })
})
