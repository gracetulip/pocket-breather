import type { BreakCard, FatigueState } from './types'

export type DoodleVariantIndex = 0 | 1 | 2 | 3 | 4

export const DOODLE_VARIANTS_PER_STATE = 5

export const DOODLE_VARIANT_NAMES: Record<
  FatigueState,
  readonly [string, string, string, string, string]
> = {
  brain_fog: [
    'mist_cloud',
    'open_window',
    'water_ripple',
    'horizon_hills',
    'feather_float',
  ],
  a_bit_lonely: [
    'steaming_mug',
    'sleepy_cat',
    'warm_window',
    'cozy_lamp',
    'paper_boat',
  ],
  bored_flat: [
    'paper_plane',
    'floating_otter',
    'pocket_telescope',
    'wandering_kite',
    'desk_trophy',
  ],
  do_nothing: [
    'floating_leaf',
    'cozy_hammock',
    'snoozing_cloud',
    'do_not_disturb_tag',
    'paused_teapot',
  ],
  low_battery: [
    'lantern_sun',
    'fresh_sprout',
    'cool_water_glass',
    'morning_bird',
    'warm_spark_battery',
  ],
} as const

interface VariantRule {
  readonly variant: DoodleVariantIndex
  readonly pattern: RegExp
}

const STATE_VARIANT_RULES: Record<FatigueState, readonly VariantRule[]> = {
  brain_fog: [
    {
      variant: 1,
      pattern: /\b(window|sky|hallway|air|breeze|outside|tree|ceiling)\b/i,
    },
    {
      variant: 2,
      pattern: /\b(water|rain|sound|noise|sip|quiet spaces|murky)\b/i,
    },
    {
      variant: 3,
      pattern: /\b(far|farthest|peripheral|focus|blinks?|eyelids?|eyes|horizon|color)\b/i,
    },
    {
      variant: 4,
      pattern: /\b(jaw|shoulders?|exhale|breath|hands?|fingers?|wrists?|gravity|neck|float)\b/i,
    },
  ],
  a_bit_lonely: [
    {
      variant: 1,
      pattern: /\b(cats?|dogs?|animals?|purr|blanket|cushion|curl|socks)\b/i,
    },
    {
      variant: 2,
      pattern: /\b(windows?|baker(?:y|ies)|kitchens?|cafés?|cafes?|trains?|bookshops?|streets?|porch|houseplant)\b/i,
    },
    {
      variant: 3,
      pattern: /\b(lamps?|lighthouse|hearth|warmth|sweater|hoodie|palms?|hands?|chest|neck)\b/i,
    },
    {
      variant: 4,
      pattern: /\b(songs?|melody|laugh|smile|strangers?|friends?|movie|book|wave|time zone)\b/i,
    },
  ],
  bored_flat: [
    {
      variant: 1,
      pattern: /\b(otters?|octopus(?:es)?|penguins?|crows?|squirrels?|honeybees?|bees?|wombats?|flamingos?|pugs?|cows?|pigeons?|capybaras?|cats?|dogs?)\b/i,
    },
    {
      variant: 2,
      pattern: /\b(museum|alien|time traveler|reflection|sky|window|cloud|bench|teleport|circles?|colors?|shadows?|lines?|shades)\b/i,
    },
    {
      variant: 3,
      pattern: /\b(superpower|holiday|soundtrack|movie|treehouse|café|cafe|swatch|word|pastr(?:y|ies)|croissant|souvenir|magnet)\b/i,
    },
    {
      variant: 4,
      pattern: /\b(award|olympic|chair|desk|pen|coin|mug|hands?|fingers?|toes?|arms?|gravity|rebellion|boss)\b/i,
    },
  ],
  do_nothing: [
    {
      variant: 3,
      pattern: /\b(office|clock|tabs?|inbox|cursor|messages?|schedule|manager|deliverables|unavailable|keyboard|mouse|notebook|screen|to-do|clipboard)\b/i,
    },
    {
      variant: 1,
      pattern: /\b(slacking|slouch|chair|vacation|melt|sink|lean|loafing|lazy|unhelpful|rebel)\b/i,
    },
    {
      variant: 2,
      pattern: /\b(daydream|cloud|eyes|eyelids|blank|fuzzy|curl|drift|wander|zone out)\b/i,
    },
    {
      variant: 4,
      pattern: /\b(breathe|exhale|pause|quiet|coast|neutral|still|plan|goals|free pass|nothing)\b/i,
    },
  ],
  low_battery: [
    {
      variant: 2,
      pattern: /\b(water|sips?|cool|wrist|sink|window|fresh air|breeze)\b/i,
    },
    {
      variant: 1,
      pattern: /\b(stretch|stand|reach|lift|taller|spine|crown|shoulders?|collarbone|twist)\b/i,
    },
    {
      variant: 3,
      pattern: /\b(gaze|ceiling|daylight|blink|bright|horizon|light|look|eyes?)\b/i,
    },
    {
      variant: 4,
      pattern: /\b(breath|sigh|inhale|exhale|palms?|tap|toes?|heels?|fists?|hands?|circulation)\b/i,
    },
  ],
}

function stableHash(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0
  }
  return hash
}

/**
 * Deterministically picks one of the 5 cohesive CozyDoodle variants for a Break Card.
 * Keeps home-screen pill icons anchored on variant 0 while giving cards rich,
 * theme-matched visual variety with zero slot-machine randomness.
 */
export function pickDoodleVariant(
  card: Pick<BreakCard, 'id' | 'state' | 'text'>,
): DoodleVariantIndex {
  const hash = stableHash(card.id)
  // Keep roughly ~1 in 5 cards on the state's iconic anchor doodle (variant 0)
  // unless the card strongly evokes one of the specific themed illustrations.
  const rules = STATE_VARIANT_RULES[card.state]
  for (const rule of rules) {
    if (rule.pattern.test(card.text)) {
      // Allow iconic anchor variant 0 to still appear naturally on ~15% of cards
      // when their ID aligns cleanly, except for unmistakable animal/creature matches.
      if (card.state === 'bored_flat' && rule.variant === 1) {
        return 1
      }
      if (card.state === 'a_bit_lonely' && rule.variant === 1) {
        return 1
      }
      if (hash % 7 === 0) {
        return 0
      }
      return rule.variant
    }
  }
  return (hash % DOODLE_VARIANTS_PER_STATE) as DoodleVariantIndex
}
