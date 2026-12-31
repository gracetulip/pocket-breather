import { SEED_DECK } from './seedDeck'
import type {
  BreakCard,
  Draw,
  DrawEngineState,
  DrawOptions,
  FatigueState,
} from './types'

export function createInitialState(): DrawEngineState {
  return {
    activeDraw: null,
  }
}

function pickCardIndex(length: number, random: () => number): number {
  const value = random()
  const clamped = Number.isFinite(value)
    ? Math.min(Math.max(value, 0), 0.999999999999)
    : 0
  return Math.floor(clamped * length)
}

export function startDraw(
  engineState: DrawEngineState,
  state: FatigueState,
  deck: readonly BreakCard[] = SEED_DECK,
  options: DrawOptions = {},
): DrawEngineState {
  const now = options.now ?? Date.now
  const random = options.random ?? Math.random

  const matchingCards = deck.filter((card) => card.state === state)
  if (matchingCards.length === 0) {
    throw new Error(`No Break Cards available for Fatigue State "${state}".`)
  }

  const currentCardId = engineState.activeDraw?.card.id
  const candidates =
    matchingCards.length > 1 && currentCardId
      ? matchingCards.filter((card) => card.id !== currentCardId)
      : matchingCards

  const card = candidates[pickCardIndex(candidates.length, random)]

  const nextDraw: Draw = {
    state,
    card,
    skipCount: 0,
    isFreePassFallback: false,
    isLowBatteryDowngraded:
      state === 'low_battery' ? Boolean(options.isLowBatteryDowngraded) : false,
    drawnAt: now(),
  }

  return {
    ...engineState,
    activeDraw: nextDraw,
  }
}

export function dismissDraw(engineState: DrawEngineState): DrawEngineState {
  if (engineState.activeDraw === null) {
    return engineState
  }

  return {
    ...engineState,
    activeDraw: null,
  }
}
