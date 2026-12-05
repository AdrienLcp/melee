import type React from 'react'
import { useEffect, useRef, useState } from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PairsBrawlRoundContent } from '@melee/protocol/pairs-brawl'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { pairsBrawlContent } from '@/helpers/round-content'
import { buzzFeedback } from '@/infrastructure/browser'
import { nowMs } from '@/infrastructure/clock'
import {
  PairsBoard,
  pairsCardStates,
  usePairsNow
} from '@/presentation/components/pairs-board'
import {
  PairsPicture,
  pairsPictureNameOf
} from '@/presentation/components/pairs-picture'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './pairs-seat.sass'

/** A press no snapshot has carried back past this was dropped by the server: the card goes back down. */
const UNCONFIRMED_PRESS_MS = 1_500

/** How long what happened to a press stays said before the line goes back to the seat's state. */
const NOTICE_MS = 1_600

/** Cards a row on a seat's screen, under the thumb. */
const SEAT_COLUMNS = 4

type Notice = {
  /** Who held or won the card. */
  by: PlayerId | null
  index: number
  key: number
  kind: 'held' | 'late' | 'pair' | 'won'
}

type PairsSeatProps = {
  clock: ClockEstimate | null
  /** `false` from the socket means the frame was never written. */
  onFlip: (flip: { card: number; roundId: string }) => boolean
  players: readonly PublicPlayer[]
  round: RoundView
  youId: PlayerId
}

/**
 * A seat's screen through a board: the rule on its card, one line saying what
 * just happened in the seat's own words, the whole board — the cards the
 * others show are where the pairs are remembered — and at the foot the pairs
 * this seat won and how many are left. A press lifts its card at once; a card
 * somebody else shows or won shakes and the line says who. A seat whose table
 * plays another round watches the same board, untouchable.
 */
export const PairsSeat: React.FC<PairsSeatProps> = (props) => {
  const content = pairsBrawlContent(props.round)

  return content === null ? null : <SeatBoard {...props} content={content} />
}

const SeatBoard: React.FC<
  PairsSeatProps & { content: PairsBrawlRoundContent }
> = ({ clock, content, onFlip, players, round, youId }) => {
  const translate = useTranslate()
  const now = usePairsNow({ clock, content })
  const states = pairsCardStates({ content, now })
  const [pending, setPending] = useState<{
    at: number
    index: number
    roundId: string
  } | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const wonBefore = useRef<number | null>(null)

  const isOnBoard = content.seatIds.includes(youId)
  const nameOf = (playerId: PlayerId | null): string =>
    players.find((player) => player.id === playerId)?.nickname ?? ''
  const mine = states.filter((state) => state.holder === youId)
  const wonPictures = [
    ...new Set(
      content.cards.flatMap((card) =>
        card.wonBy === youId && card.picture !== null ? [card.picture] : []
      )
    )
  ]
  const pairsLeft =
    content.cards.filter((card) => card.wonBy === null).length / 2

  // The press the server answered: kept, or met somebody faster.
  const pendingState =
    pending === null || pending.roundId !== round.id
      ? null
      : (states[pending.index] ?? null)
  const owner =
    pendingState === null
      ? null
      : (pendingState.view.wonBy ?? pendingState.holder)

  useEffect(() => {
    if (pending === null || pendingState === null) {
      return
    }

    if (owner !== null) {
      if (owner !== youId) {
        setNotice({
          by: owner,
          index: pending.index,
          key: nowMs(),
          kind: pendingState.view.wonBy === null ? 'held' : 'late'
        })
      }

      setPending(null)

      return
    }

    const timer = setTimeout(
      () => setPending(null),
      Math.max(0, UNCONFIRMED_PRESS_MS - (nowMs() - pending.at))
    )

    return () => clearTimeout(timer)
  }, [owner, pending, pendingState, youId])

  // A pair this seat just won is said once.
  const wonCount = wonPictures.length

  useEffect(() => {
    if (wonBefore.current !== null && wonCount > wonBefore.current) {
      setNotice({ by: youId, index: -1, key: nowMs(), kind: 'pair' })
    }

    wonBefore.current = wonCount
  }, [wonCount, youId])

  useEffect(() => {
    if (notice === null) {
      return
    }

    const timer = setTimeout(() => setNotice(null), NOTICE_MS)

    return () => clearTimeout(timer)
  }, [notice])

  const flip = (index: number): void => {
    const state = states[index]

    if (
      state === undefined ||
      !isOnBoard ||
      content.isCleared ||
      pending !== null ||
      mine.length > 1
    ) {
      return
    }

    const taker = state.view.wonBy ?? state.holder

    if (taker === youId) {
      return
    }

    if (taker !== null) {
      buzzFeedback('lost')
      setNotice({
        by: taker,
        index,
        key: nowMs(),
        kind: state.view.wonBy === null ? 'held' : 'won'
      })

      return
    }

    buzzFeedback('press')
    setPending({ at: nowMs(), index, roundId: round.id })
    onFlip({ card: index, roundId: round.id })
  }

  const status = ((): { text: string; tone: string } => {
    if (content.isCleared) {
      return { text: translate('pairsbrawl.status.done'), tone: 'done' }
    }

    if (notice?.kind === 'pair') {
      return { text: translate('pairsbrawl.status.pair'), tone: 'yes' }
    }

    if (notice !== null) {
      return {
        text: translate(`pairsbrawl.status.${notice.kind}`, {
          name: nameOf(notice.by)
        }),
        tone: 'no'
      }
    }

    if (mine.length > 1) {
      return { text: translate('pairsbrawl.status.miss'), tone: 'miss' }
    }

    const held = mine[0]?.view.picture

    if (held != null) {
      return {
        text: translate('pairsbrawl.status.find', {
          picture: translate(`pairsbrawl.picture.${pairsPictureNameOf(held)}`)
        }),
        tone: 'hold'
      }
    }

    return { text: translate('pairsbrawl.status.idle'), tone: 'idle' }
  })()

  return (
    <section
      aria-label={translate('pairsbrawl.name')}
      className='player-round pairs-seat'
      data-state={isOnBoard ? 'in' : 'watching'}
    >
      <p className='rule'>
        {translate(isOnBoard ? 'pairsbrawl.rule' : 'pairsbrawl.watching')}
      </p>
      {isOnBoard && (
        <p className='status' data-tone={status.tone} role='status'>
          <span className='status-text' key={status.text}>
            {status.text}
          </span>
        </p>
      )}
      <div className='board-room'>
        <PairsBoard
          columns={SEAT_COLUMNS}
          content={content}
          now={now}
          onFlip={isOnBoard ? flip : undefined}
          pendingIndex={pending?.roundId === round.id ? pending.index : null}
          players={players}
          refused={
            notice === null || notice.index < 0 || notice.kind === 'pair'
              ? null
              : { index: notice.index, key: notice.key }
          }
          states={states}
          youId={youId}
        />
      </div>
      <footer className='foot'>
        <span className='mine'>
          <span className='foot-label'>{translate('pairsbrawl.mine')}</span>
          <span className='tiles'>
            {wonPictures.length === 0 ? (
              <span className='none'>{translate('pairsbrawl.noPair')}</span>
            ) : (
              wonPictures.map((picture) => (
                <span className='tile' key={picture}>
                  <PairsPicture picture={picture} />
                </span>
              ))
            )}
          </span>
        </span>
        <span className='left'>
          {translate('pairsbrawl.left', { count: pairsLeft })}
        </span>
      </footer>
    </section>
  )
}
