import { isFatigueState } from './states'
import type { StorageAdapter } from './storage'
import type { BreakCard, FatigueState, ShuffleBagMap } from './types'

export const SHUFFLE_BAG_STORAGE_KEY = 'pocket-breather:shuffle-bag:v1'

export type { ShuffleBagMap, StorageAdapter }

export interface ShuffleBagDrawOptions {
  readonly storage?: StorageAdapter | null
  readonly bags?: ShuffleBagMap
  readonly random?: () => number
  readonly excludeCardId?: string
  readonly deskStealthOnly?: boolean
}

export interface ShuffleBagDrawResult {
  readonly card: BreakCard
  readonly bags: ShuffleBagMap
}

function pickIndex(length: number, random: () => number): number {
  const value = random()
  const clamped = Number.isFinite(value)
    ? Math.min(Math.max(value, 0), 0.999999999999)
    : 0
  return Math.floor(clamped * length)
}

export function readShuffleBags(
  storage?: StorageAdapter | null,
): ShuffleBagMap {
  if (!storage) {
    return {}
  }

  try {
    const raw = storage.getItem(SHUFFLE_BAG_STORAGE_KEY)
    if (!raw) {
      return {}
    }
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {}
    }

    const result: Partial<Record<FatigueState, readonly string[]>> = {}
    for (const [key, value] of Object.entries(parsed)) {
      if (isFatigueState(key) && Array.isArray(value)) {
        result[key] = value.filter(
          (entry): entry is string => typeof entry === 'string',
        )
      }
    }
    return result
  } catch {
    return {}
  }
}

export function writeShuffleBags(
  bags: ShuffleBagMap,
  storage?: StorageAdapter | null,
): void {
  if (!storage) {
    return
  }

  const sanitized: Partial<Record<FatigueState, readonly string[]>> = {}
  for (const [key, value] of Object.entries(bags)) {
    if (isFatigueState(key) && Array.isArray(value)) {
      sanitized[key] = [...value]
    }
  }

  try {
    storage.setItem(SHUFFLE_BAG_STORAGE_KEY, JSON.stringify(sanitized))
  } catch {
    // Ignore storage write errors (e.g. private browsing quota restrictions).
  }
}

export function drawCardFromShuffleBag(
  state: FatigueState,
  deck: readonly BreakCard[],
  options: ShuffleBagDrawOptions = {},
): ShuffleBagDrawResult {
  const stateCards = deck.filter((card) => card.state === state)
  if (stateCards.length === 0) {
    throw new Error(`No Break Cards available for Fatigue State "${state}".`)
  }

  const deskStealthCards = options.deskStealthOnly
    ? stateCards.filter((card) => card.scenes.includes('desk_stealth'))
    : stateCards
  const matchingCards =
    deskStealthCards.length > 0 ? deskStealthCards : stateCards

  const cardById = new Map(matchingCards.map((card) => [card.id, card]))
  const random = options.random ?? Math.random
  const baseBags = options.bags ?? readShuffleBags(options.storage)

  const persistedIds = baseBags[state]
  const seenInBag = new Set<string>()
  let unseenIds: string[] = []
  if (persistedIds) {
    for (const id of persistedIds) {
      if (cardById.has(id) && !seenInBag.has(id)) {
        seenInBag.add(id)
        unseenIds.push(id)
      }
    }
  }

  if (unseenIds.length === 0) {
    unseenIds = matchingCards.map((card) => card.id)
  }

  const excludeCardId = options.excludeCardId
  if (
    excludeCardId &&
    matchingCards.length > 1 &&
    unseenIds.length === 1 &&
    unseenIds[0] === excludeCardId
  ) {
    unseenIds = matchingCards.map((card) => card.id)
  }

  const candidates =
    excludeCardId && unseenIds.length > 1
      ? unseenIds.filter((id) => id !== excludeCardId)
      : unseenIds

  const chosenId = candidates[pickIndex(candidates.length, random)]
  const chosenCard = cardById.get(chosenId)
  if (!chosenCard) {
    throw new Error(`No Break Cards available for Fatigue State "${state}".`)
  }

  const remainingIds = unseenIds.filter((id) => id !== chosenId)
  const nextBags: ShuffleBagMap = {
    ...baseBags,
    [state]: remainingIds,
  }

  writeShuffleBags(nextBags, options.storage)

  return {
    card: chosenCard,
    bags: nextBags,
  }
}
