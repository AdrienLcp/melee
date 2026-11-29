import type React from 'react'
import { useId } from 'react'

import { isShelfCard, type ShelfCard } from '@melee/core/room/shelf-cards'
import { familyGames, hostTools } from '@melee/core/room/shelf-families'

import { gameHomePathFor } from '@/infrastructure/router/navigation'
import { Link } from '@/presentation/components/link'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey } from '@/presentation/i18n/translation'

import './game-index.sass'

type GameIndexProps = {
  /** The game whose own page holds the list, left out of it. */
  current?: ShelfCard
  /** The heading over the list. */
  title: string
}

/** Every card in the order the shelf stands them: families, then the host's tools. */
const shelfOrder: readonly ShelfCard[] = [...familyGames, ...hostTools].filter(
  isShelfCard
)

const spineStyle = (game: ShelfCard): React.CSSProperties => ({
  '--spine': `var(--spine-${game})`
})

/**
 * A link to every game's own page, each name beside a chip of its spine. The
 * shelf's spines tick a game rather than open its page, so this list is how a
 * reader — and a crawler — reaches the rules from the front door, and from one
 * game's page to the next.
 */
export const GameIndex: React.FC<GameIndexProps> = ({ current, title }) => {
  const { locale } = useI18n()
  const translate = useTranslate()
  const titleId = useId()

  return (
    <nav aria-labelledby={titleId} className='game-index'>
      <h2 className='index-title' id={titleId}>
        {title}
      </h2>
      <ul className='index-list'>
        {shelfOrder
          .filter((game) => game !== current)
          .map((game) => (
            <li key={game} style={spineStyle(game)}>
              <Link
                href={gameHomePathFor({ game, locale })}
                size='small'
                variant='underlined'
              >
                <span aria-hidden='true' className='index-spine' />
                {translate(gameNameKey(game))}
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  )
}
