import { describe, expect, it } from 'vitest'
import {
  FATIGUE_STATES,
  buildCleanUrlWithoutState,
  parseDeepLinkFatigueState,
} from './index'

describe('deep-link Fatigue State parsing and URL cleaning', () => {
  it('parses every valid Fatigue State from a query string', () => {
    for (const state of FATIGUE_STATES) {
      expect(parseDeepLinkFatigueState(`?state=${state}`)).toBe(state)
      expect(parseDeepLinkFatigueState(`state=${state}`)).toBe(state)
      expect(
        parseDeepLinkFatigueState(`?utm_source=shortcut&state=${state}&foo=bar`),
      ).toBe(state)
    }
  })

  it('returns null when state is missing, empty, or invalid', () => {
    expect(parseDeepLinkFatigueState('')).toBeNull()
    expect(parseDeepLinkFatigueState('?')).toBeNull()
    expect(parseDeepLinkFatigueState('?foo=bar')).toBeNull()
    expect(parseDeepLinkFatigueState('?state=')).toBeNull()
    expect(parseDeepLinkFatigueState('?state=unknown_mood')).toBeNull()
    expect(parseDeepLinkFatigueState('?state=BRAIN_FOG')).toBeNull()
    expect(parseDeepLinkFatigueState('?state=brain_fog%20')).toBeNull()
  })

  it('strips only the state query param while preserving other params and hash', () => {
    expect(buildCleanUrlWithoutState('/', '?state=brain_fog', '')).toBe('/')
    expect(
      buildCleanUrlWithoutState('/', '?state=brain_fog', '#section'),
    ).toBe('/#section')
    expect(
      buildCleanUrlWithoutState(
        '/breather',
        '?utm_source=pwa&state=low_battery&ref=home',
        '#top',
      ),
    ).toBe('/breather?utm_source=pwa&ref=home#top')
    expect(
      buildCleanUrlWithoutState('/', '?state=brain_fog&state=do_nothing', ''),
    ).toBe('/')
    expect(buildCleanUrlWithoutState('/', '?foo=bar', '#keep')).toBe(
      '/?foo=bar#keep',
    )
    expect(buildCleanUrlWithoutState('/', '', '')).toBe('/')
  })
})
