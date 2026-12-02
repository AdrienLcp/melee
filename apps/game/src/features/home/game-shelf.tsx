import type React from 'react'
import {
  GridList,
  GridListItem,
  Link as RulesLink,
  type Selection
} from 'react-aria-components'

import type { ShelvedGame } from '@melee/protocol/game'

import { isShelfCard } from '@melee/core/room/shelf-cards'
import {
  familyGames,
  gamesOfFamily,
  hostTools,
  type ShelfFamily,
  shelfFamilies
} from '@melee/core/room/shelf-families'

import { gameHomePathFor } from '@/infrastructure/router/navigation'
import { Button } from '@/presentation/components/button'
import { CheckIcon, GameIcon, RulesIcon } from '@/presentation/components/icons'
import { ToggleButton } from '@/presentation/components/toggle-button'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey, gameTaglineKey } from '@/presentation/i18n/translation'

import type { ShelfTicks } from './use-shelf-ticks'

import './game-shelf.sass'

type GameShelfProps = {
  /** The host's door, set at the shelf's foot. */
  door: React.ReactNode
  /** No tick moves while a table opens on them. */
  isDisabled: boolean
  /** The ticks the host's door opens a table on. */
  ticks: ShelfTicks
}

/** Where a family's first spine sits on the whole shelf, which staggers its arrival. */
const firstShelfIndexOf = (family: ShelfFamily): number =>
  shelfFamilies
    .slice(0, shelfFamilies.indexOf(family))
    .reduce((count, before) => count + gamesOfFamily[before].length, 0)

/**
 * The games as boxes stacked on a shelf, each seen by its spine — its colour,
 * its name, one line of what it is — and a press on one ticks it for the host's
 * door: pulled forward with a tick, and once anything is ticked the rest sit
 * back.
 *
 * The spines stand in families, each with a press that ticks the whole row,
 * and the host's tools — the games the host brings the questions to — on a
 * row of their own under them, which neither that press nor _Tick all_
 * reaches. Nothing moves when a tick does: a spine that jumped would leave
 * the next press landing on another game.
 *
 * A spine ticks rather than links to the game's own page: that page is for
 * the visitor arriving from a search or a group chat, and the link to it — its
 * rules — stands at the spine's end, beside the spine and never inside it.
 *
 * A row is one stop for Tab: the arrows walk its spines, and the right arrow
 * reaches a spine's rules — forty presses to cross the shelf was a keyboard
 * walking every box one by one.
 */
export const GameShelf: React.FC<GameShelfProps> = ({
  door,
  isDisabled,
  ticks
}) => {
  const translate = useTranslate()
  const { tick, ticked } = ticks

  return (
    <section
      aria-labelledby='game-shelf-title'
      className='game-shelf'
      data-any-ticked={ticked.length > 0 || undefined}
    >
      <div className='shelf-heading'>
        <h2 className='shelf-title' id='game-shelf-title'>
          {translate('home.shelf')}
        </h2>
      </div>
      <div className='shelf-presets'>
        <Button
          isDisabled={isDisabled}
          onPress={() => tick({ games: familyGames, isTicked: true })}
          size='small'
          variant='underlined'
        >
          {translate('home.tickAll')}
        </Button>
        <Button
          isDisabled={isDisabled}
          onPress={() => ticks.tickOnly([])}
          size='small'
          variant='underlined'
        >
          {translate('home.untickAll')}
        </Button>
      </div>
      <div className='families'>
        {shelfFamilies.map((family) => (
          <ShelfRow
            firstShelfIndex={firstShelfIndexOf(family)}
            games={gamesOfFamily[family]}
            id={`shelf-family-${family}`}
            isDisabled={isDisabled}
            key={family}
            ticks={ticks}
            ticksAsOne
            title={translate(`home.families.${family}`)}
          />
        ))}
      </div>
      <ShelfRow
        firstShelfIndex={familyGames.length}
        games={hostTools}
        id='shelf-host-tools'
        isDisabled={isDisabled}
        ticks={ticks}
        title={translate('home.hostTools')}
      />
      {door}
    </section>
  )
}

type ShelfRowProps = {
  /** Where its first spine sits on the whole shelf. */
  firstShelfIndex: number
  games: readonly ShelvedGame[]
  /** Ties the row's spines to its heading. */
  id: string
  isDisabled: boolean
  ticks: ShelfTicks
  /** Gives the row a press ticking all of it — a family's, never the host's tools'. */
  ticksAsOne?: boolean
  title: string
}

const ShelfRow: React.FC<ShelfRowProps> = ({
  firstShelfIndex,
  games,
  id,
  isDisabled,
  ticks,
  ticksAsOne = false,
  title
}) => {
  const translate = useTranslate()
  const { tick, tickOnly, ticked } = ticks
  const isWhollyTicked = games.every((game) => ticked.includes(game))

  const select = (selection: Selection): void => {
    const isNowTicked = (game: ShelvedGame): boolean =>
      selection === 'all' || selection.has(game)

    tickOnly([
      ...ticked.filter((game) => !games.includes(game) || isNowTicked(game)),
      ...games.filter((game) => isNowTicked(game) && !ticked.includes(game))
    ])
  }

  return (
    <div className='shelf-row' data-disabled={isDisabled || undefined}>
      <div className='row-heading'>
        <h3 className='row-title' id={id}>
          {title}
        </h3>
        {ticksAsOne && (
          <ToggleButton
            aria-label={translate('home.tickFamily', { family: title })}
            className='row-all'
            isDisabled={isDisabled}
            isSelected={isWhollyTicked}
            onChange={(isTicked) => tick({ games, isTicked })}
            size='small'
          >
            {translate('home.allOfFamily')}
          </ToggleButton>
        )}
      </div>
      <GridList
        aria-labelledby={id}
        className='stack'
        disabledBehavior='selection'
        disabledKeys={isDisabled ? games : []}
        onSelectionChange={select}
        selectedKeys={games.filter((game) => ticked.includes(game))}
        selectionMode='multiple'
      >
        {games.map((game, index) => (
          <ShelfSpine
            game={game}
            key={game}
            shelfIndex={firstShelfIndex + index}
          />
        ))}
      </GridList>
    </div>
  )
}

type ShelfSpineProps = {
  game: ShelvedGame
  /** Its place on the whole shelf, which staggers its arrival after the ones before it. */
  shelfIndex: number
}

/**
 * One game's spine: a row of its shelf, which a press, Space or Enter ticks.
 * The spine itself is a picture of the box — two lines on it, not a control
 * with a label — so the row carries the tick and the spine shows it.
 *
 * A game with a page of its own has its rules at the spine's end: a link laid
 * over the box's last strip, reached with the right arrow, and as tall as the
 * spine so a thumb aiming at it never ticks the game instead. A format has no
 * page, and its spine runs to the end.
 */
const ShelfSpine: React.FC<ShelfSpineProps> = ({ game, shelfIndex }) => {
  const { locale } = useI18n()
  const translate = useTranslate()
  const name = translate(gameNameKey(game))

  return (
    <GridListItem
      className='spine-slot'
      data-has-rules={isShelfCard(game) || undefined}
      id={game}
      style={{
        '--shelf-index': shelfIndex,
        '--spine': `var(--spine-${game})`,
        '--spine-ink': `var(--on-spine-${game})`
      }}
      textValue={name}
    >
      <span className='spine'>
        <span aria-hidden='true' className='tick'>
          <CheckIcon />
        </span>
        <span className='name'>
          <GameIcon game={game} />
          {name}
        </span>
        <span className='tagline'>{translate(gameTaglineKey(game))}</span>
      </span>
      {isShelfCard(game) && (
        <RulesLink
          aria-label={translate('home.rulesOf', { game: name })}
          className='spine-rules'
          href={gameHomePathFor({ game, locale })}
        >
          <RulesIcon />
          <span aria-hidden='true' className='rules-word'>
            {translate('home.rules')}
          </span>
        </RulesLink>
      )}
    </GridListItem>
  )
}
