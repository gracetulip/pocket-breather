import { SEED_DECK } from './seedDeck'
import { drawCardFromShuffleBag } from './shuffleBag'
import type {
  BreakCard,
  Draw,
  DrawEngineState,
  DrawOptions,
  FatigueState,
} from './types'

export const MAX_QUIET_SKIPS = 2

export function createInitialState(): DrawEngineState {
  return {
    activeDraw: null,
  }
}

export function startDraw(
  engineState: DrawEngineState,
  state: FatigueState,
  deck: readonly BreakCard[] = SEED_DECK,
  options: DrawOptions = {},
): DrawEngineState {
  const now = options.now ?? Date.now
  const excludeCardId =
    engineState.activeDraw?.state === state
      ? engineState.activeDraw.card.id
      : engineState.lastCardByState?.[state]

  const { card, bags } = drawCardFromShuffleBag(state, deck, {
    storage: options.storage,
    bags: engineState.shuffleBags,
    random: options.random,
    excludeCardId,
  })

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
    shuffleBags: bags,
    lastCardByState: {
      ...engineState.lastCardByState,
      [state]: card.id,
    },
  }
}

export function quietlySkip(
  engineState: DrawEngineState,
  deck: readonly BreakCard[] = SEED_DECK,
  options: DrawOptions = {},
): DrawEngineState {
  const currentDraw = engineState.activeDraw
  if (currentDraw === null || currentDraw.isFreePassFallback) {
    return engineState
  }

  const now = options.now ?? Date.now
  const isFallback = currentDraw.skipCount >= MAX_QUIET_SKIPS
  const targetState: FatigueState = isFallback
    ? 'do_nothing'
    : currentDraw.state

  const excludeCardId =
    currentDraw.card.state === targetState
      ? currentDraw.card.id
      : engineState.lastCardByState?.[targetState]

  const { card, bags } = drawCardFromShuffleBag(targetState, deck, {
    storage: options.storage,
    bags: engineState.shuffleBags,
    random: options.random,
    excludeCardId,
  })

  const nextDraw: Draw = {
    state: targetState,
    card,
    skipCount: isFallback ? MAX_QUIET_SKIPS : currentDraw.skipCount + 1,
    isFreePassFallback: isFallback,
    isLowBatteryDowngraded: isFallback
      ? false
      : currentDraw.isLowBatteryDowngraded,
    drawnAt: now(),
  }

  return {
    ...engineState,
    activeDraw: nextDraw,
    shuffleBags: bags,
    lastCardByState: {
      ...engineState.lastCardByState,
      [targetState]: card.id,
    },
  }
}

export function switchFatigueState(
  engineState: DrawEngineState,
  nextState: FatigueState,
  deck: readonly BreakCard[] = SEED_DECK,
  options: DrawOptions = {},
): DrawEngineState {
  const currentDraw = engineState.activeDraw
  if (
    currentDraw !== null &&
    !currentDraw.isFreePassFallback &&
    currentDraw.state === nextState
  ) {
    return engineState
  }

  return startDraw(engineState, nextState, deck, options)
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
