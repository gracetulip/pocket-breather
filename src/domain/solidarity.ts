export type TimeOfDayWindow =
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'late_night'

const SOLIDARITY_WHISPERS: Readonly<Record<TimeOfDayWindow, string>> = {
  morning:
    'Quiet morning — plenty of people are easing into the day right alongside you.',
  afternoon:
    'Mid-afternoon lull — others are pausing at their desks this same minute.',
  evening:
    'Evening settling in — across town, windows are glowing and people are exhaling.',
  late_night:
    'Late hours feel quiet, yet you are far from the only one still awake tonight.',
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
