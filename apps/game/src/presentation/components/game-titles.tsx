import type React from 'react'

import type { GameKind } from '@melee/protocol/game'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey } from '@/presentation/i18n/translation'

import { SpineMark } from './spine-mark'
import { VisuallyHidden } from './visually-hidden'

import './game-titles.sass'

/** How many marks a seat's line holds before the rest are counted. */
const SHOWN_TITLES = 3

/** How many a row of the standings holds: its name, figures and marks share one line. */
export const ROW_SHOWN_TITLES = 2

type GameTitlesProps = {
  /** The games the seat played best, in the evening's order; none draws nothing. */
  kinds: readonly GameKind[]
  /** Marks drawn before the rest are counted on `+n`. */
  shown?: number
}

/**
 * The marks a line draws before the rest are counted: a count stands in for
 * one mark at least, never for the mark it replaces.
 */
export const drawnTitlesOf = ({
  kinds,
  shown = SHOWN_TITLES
}: {
  kinds: readonly GameKind[]
  shown?: number
}): readonly GameKind[] =>
  kinds.length > shown ? kinds.slice(0, shown - 1) : kinds

/**
 * The games a seat played best, each as its spine mark beside the seat's name,
 * the game named for a screen reader alone. Past what the line holds, the
 * rest are a count, still named for a screen reader.
 */
export const GameTitles: React.FC<GameTitlesProps> = ({
  kinds,
  shown = SHOWN_TITLES
}) => {
  const translate = useTranslate()

  if (kinds.length === 0) {
    return null
  }

  const drawn = drawnTitlesOf({ kinds, shown })
  const counted = kinds.slice(drawn.length)

  // Spans rather than a list: the marks stand inside a row of the standings,
  // whose stylesheets rule every `li` under it. The names are read once, whole.
  return (
    <span className='game-titles'>
      {drawn.map((kind, at) => (
        <span
          aria-hidden
          className='title'
          key={kind}
          style={{ '--title-at': at }}
        >
          <SpineMark game={kind} />
        </span>
      ))}
      {counted.length > 0 && (
        <span
          aria-hidden
          className='title more'
          style={{ '--title-at': drawn.length }}
        >
          {translate('round.bestPerGame.more', { count: counted.length })}
        </span>
      )}
      <VisuallyHidden elementType='span'>
        {` ${translate('round.bestPerGame.topped')} ${kinds
          .map((kind) => translate(gameNameKey(kind)))
          .join(', ')}`}
      </VisuallyHidden>
    </span>
  )
}
