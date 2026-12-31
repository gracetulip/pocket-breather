import { describe, expect, it } from 'vitest'
import {
  getTimeOfDaySolidarity,
  getTimeOfDayWindow,
} from './solidarity'

describe('Time-of-Day Solidarity', () => {
  it('maps local hours 0-23 into four daypart windows including midnight wraparound', () => {
    expect(getTimeOfDayWindow(5)).toBe('morning')
    expect(getTimeOfDayWindow(11)).toBe('morning')
    expect(getTimeOfDayWindow(12)).toBe('afternoon')
    expect(getTimeOfDayWindow(17)).toBe('afternoon')
    expect(getTimeOfDayWindow(18)).toBe('evening')
    expect(getTimeOfDayWindow(21)).toBe('evening')
    expect(getTimeOfDayWindow(22)).toBe('late_night')
    expect(getTimeOfDayWindow(23)).toBe('late_night')
    expect(getTimeOfDayWindow(0)).toBe('late_night')
    expect(getTimeOfDayWindow(4)).toBe('late_night')
  })

  it('returns distinct, calm whispers per window with zero fabricated live counts', () => {
    const morning = getTimeOfDaySolidarity(9)
    const afternoon = getTimeOfDaySolidarity(15)
    const evening = getTimeOfDaySolidarity(19)
    const lateNight = getTimeOfDaySolidarity(23)

    const all = [morning, afternoon, evening, lateNight]
    expect(new Set(all).size).toBe(4)

    for (const line of all) {
      expect(line.trim().length).toBeGreaterThan(10)
      // Must never contain digits / fabricated live counts (e.g. "1,428 people")
      expect(line).not.toMatch(/\d/)
    }

    // Midnight wraparound matches late night
    expect(getTimeOfDaySolidarity(2)).toBe(lateNight)
  })
})
