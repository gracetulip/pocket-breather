import { describe, expect, it } from 'vitest'
import {
  LOW_BATTERY_ARCHIVE_MS,
  LOW_BATTERY_AUTO_ARCHIVE_FADE_MS,
  LOW_BATTERY_DOWNGRADE_THRESHOLD,
  LOW_BATTERY_EASE_END_MS,
  LOW_BATTERY_FULL_END_MS,
  SEED_DECK,
  SESSION_INACTIVITY_MS,
  SESSION_STORAGE_KEY,
  createInitialSessionState,
  createInitialState,
  evaluateLowBatteryFade,
  loadSessionState,
  recordSessionActivity,
  recordSessionDraw,
  startDraw,
} from './index'
import { createMemoryStorage } from './testHelpers'

describe('Low Battery timestamp fade state machine', () => {
  it('returns inactive and never auto-archives for non-Low Battery Break Cards', () => {
    const draw = {
      state: 'brain_fog' as const,
      drawnAt: 1_000,
      isLowBatteryDowngraded: false,
    }

    const snapshot = evaluateLowBatteryFade(draw, 1_000 + 120_000)

    expect(snapshot.phase).toBe('inactive')
    expect(snapshot.saturation).toBe(0)
    expect(snapshot.paperTintProgress).toBe(0)
    expect(snapshot.showDismissCue).toBe(false)
    expect(snapshot.shouldAutoArchive).toBe(false)
  })

  it('holds full candy highlight saturation from 0s up to 8s', () => {
    const draw = {
      state: 'low_battery' as const,
      drawnAt: 10_000,
      isLowBatteryDowngraded: false,
    }

    const atStart = evaluateLowBatteryFade(draw, 10_000)
    expect(atStart.phase).toBe('full')
    expect(atStart.elapsedMs).toBe(0)
    expect(atStart.saturation).toBe(1)
    expect(atStart.paperTintProgress).toBe(0)
    expect(atStart.showDismissCue).toBe(false)
    expect(atStart.shouldAutoArchive).toBe(false)

    const beforeEase = evaluateLowBatteryFade(draw, 17_999)
    expect(beforeEase.phase).toBe('full')
    expect(beforeEase.saturation).toBe(1)
    expect(beforeEase.shouldAutoArchive).toBe(false)
  })

  it('smoothly eases saturation from 100% down to 60% across 8s to 30s', () => {
    const draw = {
      state: 'low_battery' as const,
      drawnAt: 10_000,
      isLowBatteryDowngraded: false,
    }

    const at8s = evaluateLowBatteryFade(draw, 18_000)
    expect(at8s.phase).toBe('easing')
    expect(at8s.saturation).toBeCloseTo(1, 5)
    expect(at8s.showDismissCue).toBe(false)

    const atMidpoint = evaluateLowBatteryFade(draw, 29_000) // 19s elapsed (halfway between 8s and 30s)
    expect(atMidpoint.phase).toBe('easing')
    expect(atMidpoint.saturation).toBeCloseTo(0.8, 5)
    expect(atMidpoint.paperTintProgress).toBe(0)
    expect(atMidpoint.shouldAutoArchive).toBe(false)

    const near30s = evaluateLowBatteryFade(draw, 39_999)
    expect(near30s.phase).toBe('easing')
    expect(near30s.saturation).toBeCloseTo(0.6, 3)
  })

  it('linearly fades from 60% to 20% with warm paper tint and subtle dismiss cue across 30s to 60s', () => {
    const draw = {
      state: 'low_battery' as const,
      drawnAt: 10_000,
      isLowBatteryDowngraded: false,
    }

    const at30s = evaluateLowBatteryFade(draw, 40_000)
    expect(at30s.phase).toBe('fading')
    expect(at30s.saturation).toBeCloseTo(0.6, 5)
    expect(at30s.paperTintProgress).toBeCloseTo(0, 5)
    expect(at30s.showDismissCue).toBe(true)
    expect(at30s.shouldAutoArchive).toBe(false)

    const at45s = evaluateLowBatteryFade(draw, 55_000)
    expect(at45s.phase).toBe('fading')
    expect(at45s.saturation).toBeCloseTo(0.4, 5)
    expect(at45s.paperTintProgress).toBeCloseTo(0.5, 5)
    expect(at45s.showDismissCue).toBe(true)
    expect(at45s.shouldAutoArchive).toBe(false)

    const near60s = evaluateLowBatteryFade(draw, 69_999)
    expect(near60s.phase).toBe('fading')
    expect(near60s.saturation).toBeCloseTo(0.2, 3)
    expect(near60s.paperTintProgress).toBeCloseTo(1, 3)
    expect(near60s.showDismissCue).toBe(true)
    expect(near60s.shouldAutoArchive).toBe(false)
  })

  it('triggers auto-archive at >= 60s and immediately handles background-return jumps', () => {
    const draw = {
      state: 'low_battery' as const,
      drawnAt: 10_000,
      isLowBatteryDowngraded: false,
    }

    const at60s = evaluateLowBatteryFade(draw, 70_000)
    expect(at60s.phase).toBe('archiving')
    expect(at60s.saturation).toBe(0)
    expect(at60s.paperTintProgress).toBe(1)
    expect(at60s.showDismissCue).toBe(true)
    expect(at60s.shouldAutoArchive).toBe(true)

    const afterBackgroundLock = evaluateLowBatteryFade(draw, 10_000 + 240_000)
    expect(afterBackgroundLock.phase).toBe('archiving')
    expect(afterBackgroundLock.shouldAutoArchive).toBe(true)
  })

  it('strips candy highlight saturation on downgraded Low Battery Draws while preserving 60s auto-archive', () => {
    const draw = {
      state: 'low_battery' as const,
      drawnAt: 10_000,
      isLowBatteryDowngraded: true,
    }

    const at2s = evaluateLowBatteryFade(draw, 12_000)
    expect(at2s.phase).toBe('full')
    expect(at2s.saturation).toBe(0)
    expect(at2s.shouldAutoArchive).toBe(false)

    const at45s = evaluateLowBatteryFade(draw, 55_000)
    expect(at45s.phase).toBe('fading')
    expect(at45s.saturation).toBe(0)
    expect(at45s.showDismissCue).toBe(true)

    const at60s = evaluateLowBatteryFade(draw, 70_000)
    expect(at60s.phase).toBe('archiving')
    expect(at60s.shouldAutoArchive).toBe(true)
  })

  it('scales fade boundaries proportionally to the Break Card duration_sec', () => {
    const draw = {
      state: 'low_battery' as const,
      drawnAt: 10_000,
      isLowBatteryDowngraded: false,
      card: { duration_sec: 30 },
    }

    // 30s card: full 0–4s, easing 4–15s, fading 15–30s, archiving >= 30s
    expect(evaluateLowBatteryFade(draw, 13_999).phase).toBe('full')
    expect(evaluateLowBatteryFade(draw, 14_000).phase).toBe('easing')
    const atHalf = evaluateLowBatteryFade(draw, 25_000)
    expect(atHalf.phase).toBe('fading')
    expect(atHalf.saturation).toBeCloseTo(0.6, 5)
    expect(evaluateLowBatteryFade(draw, 40_000).phase).toBe('archiving')
  })
})

describe('Session tracking and Low Battery Downgrade', () => {
  it('triggers Low Battery Downgrade on the 3rd+ consecutive Low Battery Draw within a Session', () => {
    const storage = createMemoryStorage()
    const initial = createInitialSessionState()

    const first = recordSessionDraw(initial, 'low_battery', 10_000, storage)
    expect(first.session).toEqual({
      consecutiveLowBatteryCount: 1,
      lastActivityAt: 10_000,
    })
    expect(first.isLowBatteryDowngraded).toBe(false)

    const second = recordSessionDraw(
      first.session,
      'low_battery',
      40_000,
      storage,
    )
    expect(second.session).toEqual({
      consecutiveLowBatteryCount: 2,
      lastActivityAt: 40_000,
    })
    expect(second.isLowBatteryDowngraded).toBe(false)

    const third = recordSessionDraw(
      second.session,
      'low_battery',
      70_000,
      storage,
    )
    expect(third.session).toEqual({
      consecutiveLowBatteryCount: 3,
      lastActivityAt: 70_000,
    })
    expect(third.isLowBatteryDowngraded).toBe(true)

    const fourth = recordSessionDraw(
      third.session,
      'low_battery',
      90_000,
      storage,
    )
    expect(fourth.session.consecutiveLowBatteryCount).toBe(4)
    expect(fourth.isLowBatteryDowngraded).toBe(true)
  })

  it('resets consecutive Low Battery count when drawing a different Fatigue State', () => {
    const storage = createMemoryStorage()
    const first = recordSessionDraw(
      createInitialSessionState(),
      'low_battery',
      1_000,
      storage,
    )
    const second = recordSessionDraw(
      first.session,
      'low_battery',
      2_000,
      storage,
    )
    const other = recordSessionDraw(
      second.session,
      'brain_fog',
      3_000,
      storage,
    )
    expect(other.session).toEqual({
      consecutiveLowBatteryCount: 0,
      lastActivityAt: 3_000,
    })
    expect(other.isLowBatteryDowngraded).toBe(false)

    const freshLowBattery = recordSessionDraw(
      other.session,
      'low_battery',
      4_000,
      storage,
    )
    expect(freshLowBattery.session.consecutiveLowBatteryCount).toBe(1)
    expect(freshLowBattery.isLowBatteryDowngraded).toBe(false)
  })

  it('resets the Session after 5 minutes of inactivity and preserves it at exactly 5 minutes', () => {
    const storage = createMemoryStorage()
    const first = recordSessionDraw(
      createInitialSessionState(),
      'low_battery',
      100_000,
      storage,
    )
    // Exactly 5 minutes later: still within the same Session
    const second = recordSessionDraw(
      first.session,
      'low_battery',
      100_000 + SESSION_INACTIVITY_MS,
      storage,
    )
    expect(second.session.consecutiveLowBatteryCount).toBe(2)
    expect(second.isLowBatteryDowngraded).toBe(false)

    // 5 minutes + 1ms later: Session expired, count resets before incrementing
    const afterExpiry = recordSessionDraw(
      second.session,
      'low_battery',
      second.session.lastActivityAt! + SESSION_INACTIVITY_MS + 1,
      storage,
    )
    expect(afterExpiry.session.consecutiveLowBatteryCount).toBe(1)
    expect(afterExpiry.isLowBatteryDowngraded).toBe(false)
  })

  it('persists only consecutiveLowBatteryCount and lastActivityAt in storage and recovers from corrupt data', () => {
    const storage = createMemoryStorage()
    const first = recordSessionDraw(
      createInitialSessionState(),
      'low_battery',
      50_000,
      storage,
    )
    const second = recordSessionDraw(
      first.session,
      'low_battery',
      80_000,
      storage,
    )

    const raw = storage.getItem(SESSION_STORAGE_KEY)
    expect(raw).not.toBeNull()
    expect(JSON.parse(raw!)).toEqual({
      consecutiveLowBatteryCount: 2,
      lastActivityAt: 80_000,
    })

    // Reloading from storage restores the Session so the next Draw downgrades
    const reloaded = loadSessionState(storage)
    expect(reloaded).toEqual(second.session)
    const third = recordSessionDraw(reloaded, 'low_battery', 100_000, storage)
    expect(third.isLowBatteryDowngraded).toBe(true)

    // Corrupt JSON gracefully falls back to initial Session state
    storage.setItem(SESSION_STORAGE_KEY, '{not-valid-json')
    expect(loadSessionState(storage)).toEqual({
      consecutiveLowBatteryCount: 0,
      lastActivityAt: null,
    })
  })

  it('updates lastActivityAt on Session activity while still honoring the 5-minute expiry', () => {
    const storage = createMemoryStorage()
    const first = recordSessionDraw(
      createInitialSessionState(),
      'low_battery',
      10_000,
      storage,
    )
    const second = recordSessionDraw(
      first.session,
      'low_battery',
      20_000,
      storage,
    )

    const touched = recordSessionActivity(second.session, 100_000, storage)
    expect(touched).toEqual({
      consecutiveLowBatteryCount: 2,
      lastActivityAt: 100_000,
    })

    const expiredTouch = recordSessionActivity(
      touched,
      100_000 + SESSION_INACTIVITY_MS + 1,
      storage,
    )
    expect(expiredTouch).toEqual({
      consecutiveLowBatteryCount: 0,
      lastActivityAt: 100_000 + SESSION_INACTIVITY_MS + 1,
    })
  })

  it('propagates Low Battery Downgrade into startDraw while keeping Low Battery prompts', () => {
    expect(LOW_BATTERY_FULL_END_MS).toBe(8_000)
    expect(LOW_BATTERY_EASE_END_MS).toBe(30_000)
    expect(LOW_BATTERY_ARCHIVE_MS).toBe(60_000)
    expect(LOW_BATTERY_AUTO_ARCHIVE_FADE_MS).toBe(300)
    expect(LOW_BATTERY_DOWNGRADE_THRESHOLD).toBe(3)

    const downgraded = startDraw(
      createInitialState(),
      'low_battery',
      SEED_DECK,
      {
        now: () => 50_000,
        random: () => 0,
        isLowBatteryDowngraded: true,
      },
    )

    expect(downgraded.activeDraw?.state).toBe('low_battery')
    expect(downgraded.activeDraw?.card.state).toBe('low_battery')
    expect(downgraded.activeDraw?.isLowBatteryDowngraded).toBe(true)

    const nonLowBattery = startDraw(
      createInitialState(),
      'brain_fog',
      SEED_DECK,
      {
        now: () => 50_000,
        random: () => 0,
        isLowBatteryDowngraded: true,
      },
    )
    expect(nonLowBattery.activeDraw?.isLowBatteryDowngraded).toBe(false)
  })
})
