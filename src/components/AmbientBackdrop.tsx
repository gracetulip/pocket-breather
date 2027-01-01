import { useState } from 'react'
import {
  pickOliveBotanicalComposition,
  type FatigueState,
  type OliveSprigPlacement,
} from '../domain'

export interface AmbientBackdropProps {
  readonly activeState: FatigueState | null
}

function OliveSprig({ placement }: { readonly placement: OliveSprigPlacement }) {
  const scaleTransform = `scale(${placement.flipX ? -1 : 1}, ${placement.flipY ? -1 : 1})`

  if (placement.variant === 'slender') {
    return (
      <svg
        viewBox="0 0 160 160"
        width="100%"
        height="100%"
        fill="none"
        style={{ transform: scaleTransform }}
      >
        <path
          d="M14 14C46 44 82 78 122 120"
          stroke="#9BA696"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M38 38C24 44 18 58 20 70C32 68 44 56 38 38Z"
          fill="#CED8C8"
          stroke="#9BA696"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M58 58C72 48 88 46 100 50C94 62 78 68 58 58Z"
          fill="#D7E0D1"
          stroke="#9BA696"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M80 78C64 84 56 98 58 110C72 106 84 94 80 78Z"
          fill="#C5D1BE"
          stroke="#9BA696"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M114 112C122 118 130 126 134 134C124 132 114 124 114 112Z"
          fill="#CED8C8"
          stroke="#9BA696"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 160 160"
      width="100%"
      height="100%"
      fill="none"
      style={{ transform: scaleTransform }}
    >
      <path
        d="M12 14C44 46 84 82 132 130"
        stroke="#9AA594"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M36 38C22 44 16 58 18 70C30 68 42 56 36 38Z"
        fill="#CDD7C6"
        stroke="#9AA594"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M52 54C66 44 82 42 94 46C88 58 72 64 52 54Z"
        fill="#D6DFCF"
        stroke="#9AA594"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M68 70C52 76 44 90 46 104C60 100 72 88 68 70Z"
        fill="#C4D0BD"
        stroke="#9AA594"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M88 88C104 78 120 76 132 82C126 94 110 98 88 88Z"
        fill="#CDD7C6"
        stroke="#9AA594"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M104 104C90 110 82 122 86 134C98 130 108 118 104 104Z"
        fill="#D6DFCF"
        stroke="#9AA594"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M128 126C136 132 144 140 148 148C138 146 128 138 128 126Z"
        fill="#C4D0BD"
        stroke="#9AA594"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AmbientBackdrop({ activeState }: AmbientBackdropProps) {
  const [composition] = useState(() => pickOliveBotanicalComposition())

  return (
    <div
      className="nordic-backdrop"
      data-active-state={activeState ?? undefined}
      aria-hidden="true"
    >
      <div className="nordic-wash" />
      <div
        className={`botanical-slot botanical-slot--${composition.primary.corner}`}
      >
        <OliveSprig placement={composition.primary} />
      </div>
      <div
        className={`botanical-slot botanical-slot--${composition.secondary.corner}`}
      >
        <OliveSprig placement={composition.secondary} />
      </div>
      <div className="nordic-grain" />
    </div>
  )
}
