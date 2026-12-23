import type React from 'react'

import { MAX_PLAYERS_PER_ROOM } from '@melee/protocol/room'

import { seatCapOf } from '@melee/core/room/board-waves'
import { isJudgedInEveryMode } from '@melee/core/room/game-modes'
import { launchesWithHostSeated } from '@melee/core/room/play-right-away'

import { Button } from '@/presentation/components/button'
import { PlayRightAway } from '@/presentation/components/play-right-away'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey } from '@/presentation/i18n/translation'

import { challengePickFor } from './challenge-line'
import { ChallengeLinePicker } from './challenge-line-picker'
import { ConsoleReady } from './console-ready'
import type { HostActionsProps } from './host-actions'
import { InnerclockTargetField, targetToSend } from './innerclock-target-field'
import { SeatOffer } from './seat-offer'

export const LobbyActions: React.FC<HostActionsProps> = ({
  challengeLine,
  innerclockTarget,
  isLive,
  onOpenRound,
  onPlayRightAway,
  onTakeSeat,
  send,
  slateKeys,
  view
}) => {
  const translate = useTranslate()
  const { locale } = useI18n()
  const playsAloud = view.settings.teams.kind === 'aloud'
  const isRoomEmpty = view.players.length === 0 && !playsAloud
  const hasNoGame = view.settings.game === null
  // The game first when both are missing: it is the decision the panel opens
  // on, where the roster fills itself as players arrive. The server refuses
  // either way — see `no_game_chosen`.
  //
  // Past both, an evening of several games that holds one only the host can
  // judge says so under the press that starts it: ticking every game is how
  // a table found its host sitting rounds out with nobody having said why.
  const judgedGames = [
    ...new Set(
      view.settings.lineUp
        .map((entry) => entry.kind)
        .filter((kind) => isJudgedInEveryMode(kind))
    )
  ]
  // A game whose board seats fewer than the room says so before it opens.
  const firstGame = view.settings.game?.kind ?? null
  const seatCap = firstGame === null ? null : seatCapOf(firstGame)
  const capWarning =
    seatCap !== null && view.players.length > seatCap
      ? translate('host.seatCap.warning', {
          cap: seatCap,
          seats: view.players.length
        })
      : null
  // An empty table's own launch seats its host and starts, which is the one
  // press somebody playing alone needs. It stands under the group's, there
  // from the first second and put out until a seat is taken: the moment a
  // player arrives the host's eyes are already on the press that starts them.
  const launchesAlone =
    !playsAloud &&
    launchesWithHostSeated({
      seated: view.players.length,
      settings: view.settings
    })
  // Nothing is said of the seat the group's press waits for while the press
  // under it is the answer.
  const reason = hasNoGame
    ? translate('host.needsGame')
    : launchesAlone
      ? null
      : isRoomEmpty
        ? translate('host.needsPlayer')
        : view.settings.lineUp.length > 1 && judgedGames.length > 0
          ? translate('host.judgesGames', {
              games: new Intl.ListFormat(locale, {
                style: 'long',
                type: 'conjunction'
              }).format(judgedGames.map((kind) => translate(gameNameKey(kind))))
            })
          : capWarning
  const shownReason = useLastShown(reason)

  const fields = (
    <>
      {innerclockTarget !== null && (
        <InnerclockTargetField
          isDisabled={!isLive}
          onChange={innerclockTarget.onChange}
          seconds={innerclockTarget.seconds}
        />
      )}
      {challengeLine !== null && (
        <ChallengeLinePicker isDisabled={!isLive} line={challengeLine} />
      )}
    </>
  )

  return (
    <div className='launch'>
      {!launchesAlone && fields}
      <div className='console-ready-group'>
        <ConsoleReady isDisabled={!isLive} send={send} view={view} />
        <Button
          isDisabled={!isLive || isRoomEmpty || hasNoGame}
          onPress={() => {
            onOpenRound()
            send({
              ...challengePickFor(challengeLine),
              innerclockTargetSeconds: targetToSend(innerclockTarget),
              slateKeys,
              type: 'host.startRound'
            })
          }}
          size='large'
        >
          {translate('host.startGame')}
        </Button>
      </div>
      {launchesAlone ? (
        <PlayRightAway
          isDisabled={!isLive}
          onPlay={(nickname) => {
            onOpenRound()
            onPlayRightAway(nickname)
          }}
        />
      ) : (
        <SeatOffer
          game={view.settings.game?.kind ?? null}
          isDisabled={!isLive}
          isOpen={
            view.youId === null && view.players.length < MAX_PLAYERS_PER_ROOM
          }
          onTakeSeat={onTakeSeat}
        />
      )}
      <div
        className='reason-fold'
        data-open={reason !== null || undefined}
        inert={reason === null}
      >
        <p className='reason'>{shownReason}</p>
      </div>
    </div>
  )
}
