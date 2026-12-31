import { A_BIT_LONELY_DECK } from './decks/aBitLonelyDeck'
import { BORED_FLAT_DECK } from './decks/boredFlatDeck'
import { BRAIN_FOG_DECK } from './decks/brainFogDeck'
import { DO_NOTHING_DECK } from './decks/doNothingDeck'
import { LOW_BATTERY_DECK } from './decks/lowBatteryDeck'
import type { BreakCard } from './types'

export const SEED_DECK: readonly BreakCard[] = [
  ...BRAIN_FOG_DECK,
  ...A_BIT_LONELY_DECK,
  ...BORED_FLAT_DECK,
  ...DO_NOTHING_DECK,
  ...LOW_BATTERY_DECK,
] as const
