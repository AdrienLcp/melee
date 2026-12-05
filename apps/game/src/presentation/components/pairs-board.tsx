import type React from 'react'
import { useEffect, useState } from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import type { PlayerId } from '@melee/protocol/identifiers'
import type {
  PairsBrawlRoundContent,
  PairsCardView,
  PairsPicture as PictureIndex
} from '@melee/protocol/pairs-brawl'
import type { PublicPlayer } from '@melee/protocol/room'

import { type ClockEstimate, serverNow } from '@melee/core/time/clock-sync'

import { nowMs } from '@/infrastructure/clock'
import {
  PairsCardBack,
  PairsPicture,
  pairsPictureNameOf
} from '@/presentation/components/pairs-picture'
import { Pawn } from '@/presentation/components/pawn'
import { useSeatPawnPieces } from '@/presentation/components/pawn-pieces'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './pairs-board.sass'

/** How a card stands at this instant, on this screen's estimate of the server's clock. */
export type PairsCardState = {
  /** A lone card's share of its hold still to run, from one to nought; `null` on any other card. */
  holdLeft: number | null
  /** Who shows it now, `null` once its time is up. */
  holder: PlayerId | null
  index: number
  /** Shown beside another of its seat's that is not alike: both turn back in a moment. */
  isMiss: boolean
  /** Server time it turns back, while shown. */
  shownUntil: number | null
  view: PairsCardView
}

/**
 * Every card as it stands at server time `now`: a shown card whose time has
 * passed is face down again, though no snapshot said so — the server turns it
 * on the same clock.
 */
export const pairsCardStates = ({
  content,
  now
}: {
  content: PairsBrawlRoundContent
  now: number
}): PairsCardState[] => {
  const shownBy = new Map<PlayerId, number>()
  const isUp = (card: PairsCardView): boolean =>
    card.heldBy !== null && card.shownUntil !== null && card.shownUntil > now

  for (const card of content.cards) {
    if (isUp(card) && card.heldBy !== null) {
      shownBy.set(card.heldBy, (shownBy.get(card.heldBy) ?? 0) + 1)
    }
  }

  return content.cards.map((view, index) => {
    const holder = isUp(view) ? view.heldBy : null
    const isMiss = holder !== null && (shownBy.get(holder) ?? 0) > 1
    const holdLeft =
      holder !== null && !isMiss && view.shownUntil !== null
        ? Math.max(0, Math.min(1, (view.shownUntil - now) / content.holdMs))
        : null

    return {
      holder,
      holdLeft,
      index,
      isMiss,
      shownUntil: holder === null ? null : view.shownUntil,
      view
    }
  })
}

/**
 * The server's time on this screen, moved on as each shown card's time runs
 * out: a card turns back on every screen at once, with no frame sent for it.
 */
export const usePairsNow = ({
  clock,
  content
}: {
  clock: ClockEstimate | null
  content: PairsBrawlRoundContent
}): number => {
  const [, setTick] = useState(0)
  const now = serverNow(clock, nowMs())
  const next = Math.min(
    ...content.cards.flatMap((card) =>
      card.shownUntil !== null && card.shownUntil > now ? [card.shownUntil] : []
    )
  )

  useEffect(() => {
    if (!Number.isFinite(next)) {
      return
    }

    const timer = setTimeout(
      () => setTick((tick) => tick + 1),
      Math.max(0, next - serverNow(clock, nowMs())) + 16
    )

    return () => clearTimeout(timer)
  }, [clock, next])

  return now
}

/**
 * The last face each card showed on this screen, so a card turning back
 * keeps its picture through the turn: the snapshot that says it is down
 * no longer carries the face.
 */
const useLastFaces = (
  content: PairsBrawlRoundContent
): ReadonlyMap<number, PictureIndex> => {
  const [faces, setFaces] = useState<{
    cards: PairsBrawlRoundContent['cards'] | null
    seen: ReadonlyMap<number, PictureIndex>
  }>({ cards: null, seen: new Map() })

  useEffect(() => {
    setFaces((previous) => {
      const seen = new Map(
        previous.cards !== null &&
          previous.cards.length === content.cards.length
          ? previous.seen
          : []
      )

      content.cards.forEach((card, index) => {
        if (card.picture !== null) {
          seen.set(index, card.picture)
        }
      })

      return { cards: content.cards, seen }
    })
  }, [content.cards])

  return faces.seen
}

type PairsBoardProps = {
  /** Cards a row: four on a narrow screen, half the board's pairs on the wall. */
  columns: number
  content: PairsBrawlRoundContent
  /** Whether every face is turned up, the board as it ended. */
  isRevealed?: boolean
  now: number
  /** Set on a seat that may press: each card is then a button. */
  onFlip?: (index: number) => void
  /** The card this seat pressed that no snapshot has carried back yet, lifted already. */
  pendingIndex?: number | null
  players: readonly PublicPlayer[]
  /** The card a press of this seat met held or won, shaken once; `key` changes per press. */
  refused?: { index: number; key: number } | null
  states: readonly PairsCardState[]
  youId: PlayerId | null
}

/**
 * One board every screen draws alike, the wall's and each seat's: die-cut
 * cards face down on their socket, a card shown lifted and ringed in its
 * holder's colour with their pawn in the corner, a lone one's hold draining
 * under it, two unlike wobbling before they turn back, and a pair won lying
 * flat in its finder's colour. A seat's own shown card wears a second ring.
 */
export const PairsBoard: React.FC<PairsBoardProps> = ({
  columns,
  content,
  isRevealed = false,
  now,
  onFlip,
  pendingIndex = null,
  players,
  refused = null,
  states,
  youId
}) => {
  const translate = useTranslate()
  const pieceOf = useSeatPawnPieces()
  const lastFaces = useLastFaces(content)
  const seatOf = (playerId: PlayerId | null): number =>
    playerId === null
      ? -1
      : players.findIndex((player) => player.id === playerId)
  const nameOf = (playerId: PlayerId | null): string =>
    players[seatOf(playerId)]?.nickname ?? ''

  const labelOf = (state: PairsCardState): string => {
    const { picture, wonBy } = state.view
    const pictureName =
      picture === null
        ? ''
        : translate(`pairsbrawl.picture.${pairsPictureNameOf(picture)}`)

    if (wonBy !== null) {
      return translate('pairsbrawl.card.won', {
        index: state.index + 1,
        name: nameOf(wonBy),
        picture: pictureName
      })
    }

    return state.holder === null || picture === null
      ? translate('pairsbrawl.card.down', { index: state.index + 1 })
      : translate('pairsbrawl.card.shown', {
          index: state.index + 1,
          name: nameOf(state.holder),
          picture: pictureName
        })
  }

  return (
    <ol
      aria-label={translate('pairsbrawl.board')}
      className='pairs-board'
      style={{
        '--columns': columns,
        '--rows': Math.ceil(content.cards.length / columns)
      }}
    >
      {states.map((state) => {
        const owner = state.view.wonBy ?? state.holder
        const isPending =
          pendingIndex === state.index && owner === null && !isRevealed
        const isUp =
          owner !== null || (isRevealed && state.view.picture !== null)
        const seat = seatOf(owner ?? (isPending ? youId : null))
        const piece = seat === -1 ? null : pieceOf(seat)
        const isRefused = refused?.index === state.index
        const picture = state.view.picture ?? lastFaces.get(state.index) ?? null
        const face = (
          <span className='card-in'>
            <span className='back'>
              <PairsCardBack />
            </span>
            <span className='face'>
              <span className='picture'>
                {picture !== null && <PairsPicture picture={picture} />}
              </span>
              <span className='who'>{seat !== -1 && <Pawn seat={seat} />}</span>
              <span
                className='hold'
                key={state.shownUntil ?? 'none'}
                style={
                  state.holdLeft === null || state.shownUntil === null
                    ? undefined
                    : {
                        '--hold-from': state.holdLeft.toFixed(3),
                        '--hold-ms': `${Math.max(0, state.shownUntil - now)}ms`
                      }
                }
              />
            </span>
          </span>
        )

        return (
          <li
            className='card'
            data-first={state.holdLeft !== null || undefined}
            data-held={state.holder !== null || isPending || undefined}
            data-mine={
              (youId !== null && (owner === youId || isPending)) || undefined
            }
            data-miss={state.isMiss || undefined}
            data-refused={isRefused || undefined}
            data-up={isUp || isPending || undefined}
            data-won={state.view.wonBy !== null || undefined}
            key={`${state.index}-${isRefused ? refused?.key : 0}`}
            style={
              piece === null
                ? undefined
                : { '--pawn': `var(--pawn-${piece.colour})` }
            }
          >
            {onFlip === undefined ? (
              <span aria-label={labelOf(state)} className='press' role='img'>
                {face}
              </span>
            ) : (
              <ReactAriaButton
                aria-label={labelOf(state)}
                className='press'
                onPress={() => onFlip(state.index)}
              >
                {face}
              </ReactAriaButton>
            )}
          </li>
        )
      })}
    </ol>
  )
}
