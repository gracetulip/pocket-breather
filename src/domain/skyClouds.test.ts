import { describe, expect, it } from 'vitest'
import { computeSkyCloudPositions } from './skyClouds'

describe('Time-of-day ambient sky cloud drift', () => {
  it('places both clouds safely inside the 560x120 sky viewBox across all 24 hours without overlapping', () => {
    for (let hour = 0; hour < 24; hour += 1) {
      const date = new Date(2027, 0, 1, hour, 30, 0)
      const { primary, secondary } = computeSkyCloudPositions(date)

      expect(primary.x).toBeGreaterThanOrEqual(20)
      expect(primary.x).toBeLessThanOrEqual(420)
      expect(primary.y).toBeGreaterThanOrEqual(4)
      expect(primary.y).toBeLessThanOrEqual(34)

      expect(secondary.x).toBeGreaterThanOrEqual(20)
      expect(secondary.x).toBeLessThanOrEqual(445)
      expect(secondary.y).toBeGreaterThanOrEqual(36)
      expect(secondary.y).toBeLessThanOrEqual(72)

      // Upper and lower sky bands stay cleanly separated
      expect(secondary.y - primary.y).toBeGreaterThanOrEqual(10)
    }
  })

  it('moves clouds to distinct positions across morning, noon, evening, and night', () => {
    const morning = computeSkyCloudPositions(new Date(2027, 0, 1, 7, 0))
    const noon = computeSkyCloudPositions(new Date(2027, 0, 1, 12, 0))
    const evening = computeSkyCloudPositions(new Date(2027, 0, 1, 18, 0))
    const night = computeSkyCloudPositions(new Date(2027, 0, 1, 23, 0))

    const signatures = new Set(
      [morning, noon, evening, night].map(
        (pos) =>
          `${pos.primary.x},${pos.primary.y}|${pos.secondary.x},${pos.secondary.y}`,
      ),
    )
    expect(signatures.size).toBe(4)
  })
})
