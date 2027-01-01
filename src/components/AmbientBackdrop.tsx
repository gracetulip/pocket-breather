import { useEffect, useState } from 'react'
import { computeSkyCloudPositions, type FatigueState } from '../domain'

export interface AmbientBackdropProps {
  readonly activeState: FatigueState | null
}

const CLOUD_REFRESH_MS = 60_000

export function AmbientBackdrop({ activeState }: AmbientBackdropProps) {
  const [clouds, setClouds] = useState(() => computeSkyCloudPositions())

  useEffect(() => {
    const id = window.setInterval(() => {
      setClouds(computeSkyCloudPositions())
    }, CLOUD_REFRESH_MS)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div
      className="ambient-scene"
      data-active-state={activeState ?? undefined}
      aria-hidden="true"
    >
      <div className="ambient-orb ambient-orb--1" />
      <div className="ambient-orb ambient-orb--2" />
      <div className="ambient-orb ambient-orb--3" />

      <svg
        className="ambient-clouds"
        viewBox="0 0 560 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g
          className="ambient-cloud-track"
          transform={`translate(${clouds.primary.x}, ${clouds.primary.y})`}
        >
          <g className="ambient-cloud ambient-cloud--1">
            <path
              d="M16 42h62a14 14 0 0 0 2-27.8A18 18 0 0 0 46 10a15 15 0 0 0-30 32Z"
              fill="#FFFDF9"
              stroke="#E5DAC8"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>

        <g
          className="ambient-cloud-track"
          transform={`translate(${clouds.secondary.x}, ${clouds.secondary.y})`}
        >
          <g className="ambient-cloud ambient-cloud--2">
            <path
              d="M14 38h56a12 12 0 0 0 1.8-23.8A15.5 15.5 0 0 0 42 11a13 13 0 0 0-28 27Z"
              fill="#FFFDF9"
              stroke="#E5DAC8"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </svg>

      <svg
        className="ambient-horizon"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 92C260 44 520 52 820 84C1080 112 1280 78 1440 58V140H0V92Z"
          fill="var(--horizon-back)"
        />
        <path
          d="M0 108C320 72 640 124 1020 88C1210 70 1350 76 1440 88V140H0V108Z"
          fill="var(--horizon-fill)"
        />
      </svg>

      <div className="ambient-grain" />
    </div>
  )
}
