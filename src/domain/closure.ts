export const CLOSURE_MOMENT_LINES: readonly string[] = [
  "You're good to go.",
  'Nicely paused.',
  'All yours again.',
  'Back whenever you like.',
] as const

export function pickClosureMomentLine(
  previousLine?: string | null,
  random: () => number = Math.random,
): string {
  const candidates =
    previousLine && CLOSURE_MOMENT_LINES.length > 1
      ? CLOSURE_MOMENT_LINES.filter((line) => line !== previousLine)
      : CLOSURE_MOMENT_LINES
  const raw = random()
  const clamped = Number.isFinite(raw)
    ? Math.min(Math.max(raw, 0), 0.999999999999)
    : 0
  return candidates[Math.floor(clamped * candidates.length)]
}
