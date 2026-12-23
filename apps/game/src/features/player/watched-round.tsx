import type React from 'react'

import type { RoomCode } from '@melee/protocol/identifiers'
import type { PlayerRoomView } from '@melee/protocol/room'

import { trackPawnsOf } from '@melee/core/board/track-pawns'
import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { RoomStage } from '@/features/host/room-stage'
import { Standings } from '@/features/host/standings'
import { useSlateWall } from '@/features/host/use-slate-wall'
import { asRoomScreenView } from '@/features/wall/wall-view'
import { slateLabelsOf } from '@/helpers/slate-labels'
import { BoardTrack } from '@/presentation/components/board-track'
import { DuelBadge } from '@/presentation/components/duel-badge'
import { Main } from '@/presentation/components/main'
import { RoundChrome } from '@/presentation/components/round-chrome'

import { MidRoundNotice } from './mid-round-notice'
import { SlateOnTheWall } from './slate-sheet'

import '@/features/host/host-console-page.sass'
import './watched-round.sass'

export type WatchedRoundProps = {
  clock: ClockEstimate | null
  roomCode: RoomCode
  view: PlayerRoomView
}

/**
 * The round in play on the screen of a seat that is not in it — it arrived
 * after the start, or two others are duelling, which the badge says: the stage
 * the wall draws, with nothing on it to press, beside who is at the
 * table and what they hold. The room may have no wall, or be somewhere else.
 */
export const WatchedRound: React.FC<WatchedRoundProps> = ({
  clock,
  roomCode,
  view
}) => {
  const roomView = asRoomScreenView({
    ...view,
    currentContent: null,
    isSpeaker: false,
    volume: null,
    wallCount: 1,
    wallNumber: 1
  })
  const slateWall = useSlateWall(roomView)
  const duel = view.round?.duel ?? null

  return (
    <>
      <Main className='host-console-page watched-round'>
        <RoundChrome
          lineUp={view.settings.lineUp}
          players={view.players}
          round={view.round}
          roundCount={view.settings.roundCount}
          roundIndex={view.round?.index ?? null}
          teams={view.teams}
          youId={view.youId}
        />
        {duel === null ? (
          <MidRoundNotice />
        ) : (
          <DuelBadge
            duel={duel}
            players={view.players}
            seatId={view.youId}
            teams={view.teams}
          />
        )}
        {/* The pile of papers being marked is sent to the wall alone, so a
            slate is the item on it, as every seat's own screen says it. */}
        {view.round?.content.kind === 'slate' && !view.isPaused ? (
          <div className='stage solo'>
            <SlateOnTheWall
              isCompact={false}
              labels={slateLabelsOf(view.settings)}
              round={view.round}
            />
          </div>
        ) : (
          <RoomStage
            clock={clock}
            controls={null}
            isBoardAround
            roomCode={roomCode}
            slateWall={slateWall}
            view={roomView}
          />
        )}
        <Standings
          board={view.settings.board}
          isRuled
          players={view.players}
          teams={view.teams}
          youId={view.youId}
        />
      </Main>
      <BoardTrack board={view.settings.board} pawns={trackPawnsOf(view)} />
    </>
  )
}
