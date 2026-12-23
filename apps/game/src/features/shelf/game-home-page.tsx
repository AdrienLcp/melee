import { isShelfCard, type ShelfCard } from '@melee/core/room/shelf-cards'

import { JoinWithCode } from '@/features/join/join-with-code'
import { NotFoundPage } from '@/features/not-found/not-found-page'
import { homePathFor, useGameParam } from '@/infrastructure/router/navigation'
import { JoinCard } from '@/presentation/components/join-card'
import { Link } from '@/presentation/components/link'
import { Main } from '@/presentation/components/main'
import { TextLink } from '@/presentation/components/text-link'
import { Travelling } from '@/presentation/components/travelling'
import { PAGE_HEADS } from '@/presentation/head/document-head'
import { DocumentTitle } from '@/presentation/head/document-title'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import {
  gameDescriptionKey,
  gameNameKey,
  gameTaglineKey
} from '@/presentation/i18n/translation'

import { GameDoors } from './game-doors'
import { GameIndex } from './game-index'
import { GameRules } from './game-rules'

import './game-home-page.sass'

/**
 * A game's own front door, and a shortcut rather than the way in: the room is
 * opened here *for* this game, so a host who already knows what they came to
 * play lands on a console with the question answered.
 *
 * It is a page with a button rather than a link that opens a room, because a
 * GET that mutates is a link preview in a group chat opening rooms.
 *
 * The product's masthead first, because a search or a shared link lands here
 * without the home page: the wordmark is the way to it, and the code box the
 * way into a table for whoever was told four characters. Then the lid of that
 * game's box, banded in its colour the way the spine on the shelf is, the
 * rules folded inside it and the way to every other box.
 *
 * One component for every game, because they have the same shape: a name, a
 * pitch, its doors and its rules. Split it when one genuinely needs something the others
 * do not, and not to pre-empt that.
 */
export const GameHomePage: React.FC = () => {
  const game = useGameParam()

  return game === null || !isShelfCard(game) ? (
    <NotFoundPage />
  ) : (
    <GameHome game={game} />
  )
}

const GameHome: React.FC<{ game: ShelfCard }> = ({ game }) => {
  const { locale } = useI18n()
  const translate = useTranslate()

  return (
    <Main className='game-home-page' style={spineStyle(game)}>
      <DocumentTitle>{PAGE_HEADS[locale][game].title}</DocumentTitle>

      <header className='masthead'>
        <TextLink className='home-mark' href={homePathFor(locale)}>
          {translate('home.title')}
          <span aria-hidden='true' className='dot'>
            .
          </span>
        </TextLink>
        <JoinCard>
          <div className='join-box'>
            <JoinWithCode />
          </div>
        </JoinCard>
      </header>

      <Travelling game={game} part='box'>
        <section className='lid'>
          <Travelling game={game} part='band'>
            <span aria-hidden='true' className='band' />
          </Travelling>
          <Travelling game={game} part='name'>
            <p className='wordmark'>{translate(gameNameKey(game))}</p>
          </Travelling>
          <Travelling game={game} part='tagline'>
            <h1>{translate(gameTaglineKey(game))}</h1>
          </Travelling>
          <p className='pitch'>{translate(gameDescriptionKey(game))}</p>

          <GameDoors game={game} />
        </section>
      </Travelling>

      <GameRules game={game} />

      <GameIndex current={game} title={translate('gamePage.otherGames')} />

      <Link className='back-home' href={homePathFor(locale)} variant='outlined'>
        {translate('navigation.back')}
      </Link>
    </Main>
  )
}

const spineStyle = (game: ShelfCard): React.CSSProperties => ({
  '--spine': `var(--spine-${game})`,
  '--spine-ink': `var(--on-spine-${game})`
})
