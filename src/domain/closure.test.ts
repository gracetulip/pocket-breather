import { describe, expect, it } from 'vitest'
import { CLOSURE_MOMENT_LINES, pickClosureMomentLine } from './closure'

describe('Closure Moment lines', () => {
  it('picks a warm Closure Moment line and avoids repeating the previous line', () => {
    expect(CLOSURE_MOMENT_LINES.length).toBeGreaterThanOrEqual(3)

    const first = pickClosureMomentLine(null, () => 0)
    expect(CLOSURE_MOMENT_LINES).toContain(first)

    const second = pickClosureMomentLine(first, () => 0)
    expect(CLOSURE_MOMENT_LINES).toContain(second)
    expect(second).not.toBe(first)
  })
})
