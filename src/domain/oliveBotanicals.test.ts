import { describe, expect, it } from 'vitest'
import {
  OLIVE_BOTANICAL_COMPOSITIONS,
  pickOliveBotanicalComposition,
} from './oliveBotanicals'

describe('Nordic olive-leaf botanical compositions', () => {
  it('places every composition in opposite asymmetric corners so edges stay uncluttered', () => {
    expect(OLIVE_BOTANICAL_COMPOSITIONS.length).toBeGreaterThanOrEqual(4)
    for (const comp of OLIVE_BOTANICAL_COMPOSITIONS) {
      expect(comp.primary.corner).not.toBe(comp.secondary.corner)
      const isOppositeDiagonal =
        (comp.primary.corner === 'tl' && comp.secondary.corner === 'br') ||
        (comp.primary.corner === 'tr' && comp.secondary.corner === 'bl')
      expect(isOppositeDiagonal).toBe(true)
    }
  })

  it('picks valid compositions deterministically across [0, 1)', () => {
    expect(pickOliveBotanicalComposition(() => 0)).toBe(
      OLIVE_BOTANICAL_COMPOSITIONS[0],
    )
    expect(pickOliveBotanicalComposition(() => 0.999)).toBe(
      OLIVE_BOTANICAL_COMPOSITIONS[OLIVE_BOTANICAL_COMPOSITIONS.length - 1],
    )
  })
})
