import type React from 'react'

import { PUZZLE_BOARD_COUNT } from '@melee/protocol/puzzles'

import { CheckIcon } from '@/presentation/components/icons'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './puzzle-steps.sass'

const STEPS = Array.from({ length: PUZZLE_BOARD_COUNT }, (_, step) => step)

type PuzzleStepsProps = {
  /** How many boards are cleared, which is also the board in hand. */
  cleared: number
}

/**
 * The round's three boards as printed steps: the one in hand lifted off the
 * tray, a cleared one turned green with its check, the ones to come sunk in.
 */
export const PuzzleSteps: React.FC<PuzzleStepsProps> = ({ cleared }) => {
  const translate = useTranslate()

  return (
    <ol className='puzzle-steps'>
      {STEPS.map((step) => {
        const state =
          step < cleared ? 'done' : step === cleared ? 'now' : 'later'

        return (
          <li
            aria-label={translate(`puzzles.step.${state}`, {
              number: step + 1
            })}
            className='step'
            data-state={state}
            key={step}
          >
            <span aria-hidden='true' className='number'>
              {step + 1}
            </span>
            <CheckIcon aria-hidden='true' className='check' />
          </li>
        )
      })}
    </ol>
  )
}
