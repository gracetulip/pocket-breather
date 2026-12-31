export type TimeOfDayWindow =
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'late_night'

const SOLIDARITY_WHISPERS: Readonly<Record<TimeOfDayWindow, string>> = {
  morning:
    'Morning shift — kettles are boiling and people everywhere are easing into the day with you.',
  afternoon:
    'Mid-afternoon lull — someone a few streets over is staring blankly at their mug right now too.',
  evening:
    'Evening glow — across town, lamps are flicking on and shoes are finally coming off.',
  late_night:
    'Night-owl hours — you are in very good company with fellow quiet minds still up tonight.',
}

export function getTimeOfDayWindow(hour: number): TimeOfDayWindow {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24
  if (normalized >= 5 && normalized <= 11) {
    return 'morning'
  }
  if (normalized >= 12 && normalized <= 17) {
    return 'afternoon'
  }
  if (normalized >= 18 && normalized <= 21) {
    return 'evening'
  }
  return 'late_night'
}

export function getTimeOfDaySolidarity(
  hour: number = new Date().getHours(),
): string {
  return SOLIDARITY_WHISPERS[getTimeOfDayWindow(hour)]
}
