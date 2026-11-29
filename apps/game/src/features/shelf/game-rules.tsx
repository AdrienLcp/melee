import type React from 'react'

import type { ShelfCard } from '@melee/core/room/shelf-cards'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import {
  roundPointsKey,
  roundStepKey,
  roundSteps
} from '@/presentation/i18n/translation'

import './game-rules.sass'

type GameRulesProps = {
  /** The game whose rules these are. */
  game: ShelfCard
}

/**
 * The leaflet folded inside a game's box: a round in three steps, what it
 * pays, and what a table needs to play it. Written for the visitor who arrived
 * from a search with no table in front of them, which is why the last block
 * says what the room runs on where no other screen does.
 */
export const GameRules: React.FC<GameRulesProps> = ({ game }) => {
  const translate = useTranslate()

  return (
    <section aria-labelledby='game-rules-title' className='game-rules'>
      <h2 className='rules-title' id='game-rules-title'>
        {translate('gamePage.howToPlay')}
      </h2>

      <div className='rules-block'>
        <h3>{translate('gamePage.round')}</h3>
        <ol className='rules-steps'>
          {roundSteps.map((step) => (
            <li key={step}>{translate(roundStepKey({ game, step }))}</li>
          ))}
        </ol>
      </div>

      <div className='rules-notes'>
        <div className='rules-block'>
          <h3>{translate('gamePage.points')}</h3>
          <p>{translate(roundPointsKey(game))}</p>
        </div>
        <div className='rules-block'>
          <h3>{translate('gamePage.needs')}</h3>
          <p>{translate('gamePage.needsText')}</p>
        </div>
      </div>
    </section>
  )
}
