export type BotanicalCorner = 'tl' | 'tr' | 'bl' | 'br'

export interface OliveSprigPlacement {
  readonly corner: BotanicalCorner
  readonly flipX: boolean
  readonly flipY: boolean
  readonly variant: 'slender' | 'full'
}

export interface OliveBotanicalComposition {
  readonly id: string
  readonly primary: OliveSprigPlacement
  readonly secondary: OliveSprigPlacement
}

/**
 * Calm, asymmetric pressed-olive-leaf compositions that frame the screen's
 * negative space without ever competing with foreground content.
 */
export const OLIVE_BOTANICAL_COMPOSITIONS: readonly OliveBotanicalComposition[] =
  [
    {
      id: 'tl_br_slender',
      primary: { corner: 'tl', flipX: false, flipY: false, variant: 'full' },
      secondary: { corner: 'br', flipX: true, flipY: true, variant: 'slender' },
    },
    {
      id: 'tr_bl_full',
      primary: { corner: 'tr', flipX: true, flipY: false, variant: 'full' },
      secondary: { corner: 'bl', flipX: false, flipY: true, variant: 'slender' },
    },
    {
      id: 'tl_br_mirror',
      primary: { corner: 'tl', flipX: false, flipY: false, variant: 'slender' },
      secondary: { corner: 'br', flipX: true, flipY: true, variant: 'full' },
    },
    {
      id: 'tr_bl_mirror',
      primary: { corner: 'tr', flipX: true, flipY: false, variant: 'slender' },
      secondary: { corner: 'bl', flipX: false, flipY: true, variant: 'full' },
    },
  ] as const

export function pickOliveBotanicalComposition(
  random: () => number = Math.random,
): OliveBotanicalComposition {
  const index = Math.min(
    OLIVE_BOTANICAL_COMPOSITIONS.length - 1,
    Math.max(0, Math.floor(random() * OLIVE_BOTANICAL_COMPOSITIONS.length)),
  )
  return OLIVE_BOTANICAL_COMPOSITIONS[index]
}
