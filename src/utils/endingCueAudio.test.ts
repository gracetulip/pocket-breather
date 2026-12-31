import { describe, expect, it } from 'vitest'
import { playEndingCue, primeEndingCueAudio } from './endingCueAudio'

describe('Ending Cue audio and haptic utility', () => {
  it('no-ops safely when Web Audio and Vibration APIs are unavailable', () => {
    expect(() => primeEndingCueAudio()).not.toThrow()
    expect(() => playEndingCue()).not.toThrow()
    expect(() => playEndingCue({ includeHaptic: false })).not.toThrow()
  })
})
