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

interface CommitDrawParams {
  readonly state: FatigueState
  readonly excludeCardId?: string
  readonly skipCount: number
  readonly isFreePassFallback: boolean
  readonly isLowBatteryDowngraded: boolean
}

function commitDraw(
  engineState: DrawEngineState,
  deck: readonly BreakCard[],
  options: DrawOptions,
  params: CommitDrawParams,
): DrawEngineState {
  const now = options.now ?? Date.now
  const { card, bags } = drawCardFromShuffleBag(params.state, deck, {
    storage: options.storage,
    bags: engineState.shuffleBags,
    random: options.random,
    excludeCardId: params.excludeCardId,
    deskStealthOnly: options.deskStealthOnly,
  })

  const nextDraw: Draw = {
    state: params.state,
    card,
    skipCount: params.skipCount,
    isFreePassFallback: params.isFreePassFallback,
    isLowBatteryDowngraded: params.isLowBatteryDowngraded,
    drawnAt: now(),
  }

  return {
    ...engineState,
    activeDraw: nextDraw,
    shuffleBags: bags,
    lastCardByState: {
      ...engineState.lastCardByState,
      [params.state]: card.id,
    },
  }
}

export function startDraw(
  engineState: DrawEngineState,
  state: FatigueState,
  deck: readonly BreakCard[] = SEED_DECK,
  options: DrawOptions = {},
): DrawEngineState {
  const excludeCardId =
    engineState.activeDraw?.state === state
      ? engineState.activeDraw.card.id
      : engineState.lastCardByState?.[state]

  return commitDraw(engineState, deck, options, {
    state,
    excludeCardId,
    skipCount: 0,
    isFreePassFallback: false,
    isLowBatteryDowngraded:
      state === 'low_battery' ? Boolean(options.isLowBatteryDowngraded) : false,
  })
}

export function quietlySkip(
  engineState: DrawEngineState,
  deck: readonly BreakCard[] = SEED_DECK,
  options: DrawOptions = {},
): DrawEngineState {
  const currentDraw = engineState.activeDraw
  if (
    currentDraw === null ||
    currentDraw.isFreePassFallback ||
    !currentDraw.card.allow_skip
  ) {
    return engineState
  }

  const isFallback = currentDraw.skipCount >= MAX_QUIET_SKIPS
  const targetState: FatigueState = isFallback
    ? 'do_nothing'
    : currentDraw.state

  const excludeCardId =
    currentDraw.card.state === targetState
      ? currentDraw.card.id
      : engineState.lastCardByState?.[targetState]

  return commitDraw(engineState, deck, options, {
    state: targetState,
    excludeCardId,
    skipCount: isFallback ? MAX_QUIET_SKIPS : currentDraw.skipCount + 1,
    isFreePassFallback: isFallback,
    isLowBatteryDowngraded: isFallback
      ? false
      : currentDraw.isLowBatteryDowngraded,
  })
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
