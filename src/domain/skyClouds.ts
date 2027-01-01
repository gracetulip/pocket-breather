export interface CloudCoordinate {
  readonly x: number
  readonly y: number
}

export interface SkyCloudPositions {
  readonly primary: CloudCoordinate
  readonly secondary: CloudCoordinate
}

const TWO_PI = Math.PI * 2

/**
 * Computes calm, continuous sky coordinates (inside a 560x120 viewBox) for the
 * two ambient background clouds based on local time of day.
 *
 * Uses smooth out-of-phase harmonics so the clouds drift gently across the sky
 * over 24 hours without overlapping or snapping back at midnight.
 */
export function computeSkyCloudPositions(
  date: Date = new Date(),
): SkyCloudPositions {
  const hours = date.getHours() + date.getMinutes() / 60
  const dayFraction = (((hours % 24) + 24) % 24) / 24
  const theta = dayFraction * TWO_PI

  return {
    primary: {
      x: Math.round(220 + 185 * Math.sin(theta - 0.6)),
      y: Math.round(18 + 10 * Math.cos(theta)),
    },
    secondary: {
      x: Math.round(235 + 195 * Math.sin(theta + 2.2)),
      y: Math.round(52 + 12 * Math.sin(theta + 1.1)),
    },
  }
}
