import { getBrowserStorage, type StorageAdapter } from './storage'
import type { Draw, FatigueState } from './types'

export const LOW_BATTERY_FULL_END_MS = 8_000
export const LOW_BATTERY_EASE_END_MS = 30_000
export const LOW_BATTERY_ARCHIVE_MS = 60_000
export const LOW_BATTERY_AUTO_ARCHIVE_FADE_MS = 300

export const SESSION_STORAGE_KEY = 'pocket_breather.session.v1'
export const SESSION_INACTIVITY_MS = 5 * 60 * 1000
export const LOW_BATTERY_DOWNGRADE_THRESHOLD = 3

export type LowBatteryFadePhase =
  | 'inactive'
  | 'full'
  | 'easing'
  | 'fading'
  | 'archiving'

export interface LowBatteryFadeSnapshot {
  readonly phase: LowBatteryFadePhase
  readonly elapsedMs: number
  readonly saturation: number
  readonly paperTintProgress: number
  readonly showDismissCue: boolean
  readonly shouldAutoArchive: boolean
}

export interface SessionState {
  readonly consecutiveLowBatteryCount: number
  readonly lastActivityAt: number | null
}

export interface SessionDrawResult {
  readonly session: SessionState
  readonly isLowBatteryDowngraded: boolean
}

const INACTIVE_FADE_SNAPSHOT: LowBatteryFadeSnapshot = {
  phase: 'inactive',
  elapsedMs: 0,
  saturation: 0,
  paperTintProgress: 0,
  showDismissCue: false,
  shouldAutoArchive: false,
}

function smoothstep(t: number): number {
  const clamped = Math.min(Math.max(t, 0), 1)
  return clamped * clamped * (3 - 2 * clamped)
}

export function evaluateLowBatteryFade(
  draw:
    | (Pick<Draw, 'state' | 'drawnAt' | 'isLowBatteryDowngraded'> & {
        readonly card?: Pick<Draw['card'], 'duration_sec'>
      })
    | null,
  nowMs: number,
): LowBatteryFadeSnapshot {
  if (draw === null || draw.state !== 'low_battery') {
    return INACTIVE_FADE_SNAPSHOT
  }

  const totalMs =
    draw.card && draw.card.duration_sec > 0
      ? draw.card.duration_sec * 1_000
      : LOW_BATTERY_ARCHIVE_MS
  const scale = totalMs / LOW_BATTERY_ARCHIVE_MS
  const fullEndMs = LOW_BATTERY_FULL_END_MS * scale
  const easeEndMs = LOW_BATTERY_EASE_END_MS * scale
  const archiveMs = totalMs

  const elapsedMs = Math.max(0, nowMs - draw.drawnAt)
  const isDowngraded = draw.isLowBatteryDowngraded

  if (elapsedMs >= archiveMs) {
    return {
      phase: 'archiving',
      elapsedMs,
      saturation: 0,
      paperTintProgress: 1,
      showDismissCue: true,
      shouldAutoArchive: true,
    }
  }

  if (elapsedMs >= easeEndMs) {
    const progress = (elapsedMs - easeEndMs) / (archiveMs - easeEndMs)
    const rawSaturation = 0.6 - 0.4 * progress

    return {
      phase: 'fading',
      elapsedMs,
      saturation: isDowngraded ? 0 : rawSaturation,
      paperTintProgress: progress,
      showDismissCue: true,
      shouldAutoArchive: false,
    }
  }

  if (elapsedMs >= fullEndMs) {
    const progress = (elapsedMs - fullEndMs) / (easeEndMs - fullEndMs)
    const rawSaturation = 1 - 0.4 * smoothstep(progress)

    return {
      phase: 'easing',
      elapsedMs,
      saturation: isDowngraded ? 0 : rawSaturation,
      paperTintProgress: 0,
      showDismissCue: false,
      shouldAutoArchive: false,
    }
  }

  return {
    phase: 'full',
    elapsedMs,
    saturation: isDowngraded ? 0 : 1,
    paperTintProgress: 0,
    showDismissCue: false,
    shouldAutoArchive: false,
  }
}

export function createInitialSessionState(): SessionState {
  return {
    consecutiveLowBatteryCount: 0,
    lastActivityAt: null,
  }
}

export function loadSessionState(
  storage: StorageAdapter | null = getBrowserStorage(),
): SessionState {
  if (!storage) {
    return createInitialSessionState()
  }

  try {
    const raw = storage.getItem(SESSION_STORAGE_KEY)
    if (!raw) {
      return createInitialSessionState()
    }
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) {
      return createInitialSessionState()
    }

    const record = parsed as Record<string, unknown>
    const count = record.consecutiveLowBatteryCount
    const lastActivityAt = record.lastActivityAt

    const validCount =
      typeof count === 'number' &&
      Number.isInteger(count) &&
      count >= 0
        ? count
        : 0
    const validLastActivityAt =
      typeof lastActivityAt === 'number' && Number.isFinite(lastActivityAt)
        ? lastActivityAt
        : null

    return {
      consecutiveLowBatteryCount: validCount,
      lastActivityAt: validLastActivityAt,
    }
  } catch {
    return createInitialSessionState()
  }
}

export function saveSessionState(
  session: SessionState,
  storage: StorageAdapter | null = getBrowserStorage(),
): void {
  if (!storage) {
    return
  }

  try {
    storage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        consecutiveLowBatteryCount: session.consecutiveLowBatteryCount,
        lastActivityAt: session.lastActivityAt,
      }),
    )
  } catch {
    // Ignore storage write errors (e.g. private browsing quota)
  }
}

function getActiveConsecutiveCount(
  session: SessionState,
  nowMs: number,
): number {
  if (
    session.lastActivityAt !== null &&
    nowMs - session.lastActivityAt > SESSION_INACTIVITY_MS
  ) {
    return 0
  }
  return session.consecutiveLowBatteryCount
}

export function recordSessionDraw(
  session: SessionState,
  state: FatigueState,
  nowMs: number,
  storage: StorageAdapter | null = getBrowserStorage(),
): SessionDrawResult {
  const activeCount = getActiveConsecutiveCount(session, nowMs)
  const nextCount = state === 'low_battery' ? activeCount + 1 : 0
  const nextSession: SessionState = {
    consecutiveLowBatteryCount: nextCount,
    lastActivityAt: nowMs,
  }

  saveSessionState(nextSession, storage)

  return {
    session: nextSession,
    isLowBatteryDowngraded:
      state === 'low_battery' && nextCount >= LOW_BATTERY_DOWNGRADE_THRESHOLD,
  }
}

export function recordSessionActivity(
  session: SessionState,
  nowMs: number,
  storage: StorageAdapter | null = getBrowserStorage(),
): SessionState {
  const nextSession: SessionState = {
    consecutiveLowBatteryCount: getActiveConsecutiveCount(session, nowMs),
    lastActivityAt: nowMs,
  }

  saveSessionState(nextSession, storage)
  return nextSession
}
