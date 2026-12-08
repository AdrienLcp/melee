import type React from 'react'
import {
  type FormEvent,
  Suspense,
  use,
  useCallback,
  useEffect,
  useState
} from 'react'
import { Form } from 'react-aria-components'
import { flushSync } from 'react-dom'

import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import { NICKNAME_MAX_LENGTH, type RoomCode } from '@melee/protocol/identifiers'

import { NotFoundPage } from '@/features/not-found/not-found-page'
import { replaceScreen } from '@/infrastructure/browser'
import { lazyModule } from '@/infrastructure/lazy-module'
import { usePlayerConnection } from '@/infrastructure/messaging/use-player-connection'
import { useRoomCodeParam } from '@/infrastructure/router/navigation'
import {
  readStoredNickname,
  writeStoredNickname
} from '@/infrastructure/storage/preferences-storage'
import { forgetSessionId } from '@/infrastructure/storage/session-storage'
import { Button } from '@/presentation/components/button'
import { TextField } from '@/presentation/components/text-field'
import { RoomDocumentTitle } from '@/presentation/head/room-document-title'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { protocolErrorKey } from '@/presentation/i18n/translation'
import {
  NOBODY,
  useReportRoomActions
} from '@/presentation/room-actions/room-actions-provider'
import { useSeatPawn } from '@/presentation/room-actions/use-seat-pawn'

import { fadeOffTheCountdown } from './countdown-leaving-copy'
import { SeatSkeleton } from './seat-skeleton'
import type { SeatedScreenProps } from './seated-screen'

import './player-page.sass'

import { JoinCard } from '@/presentation/components/join-card'
import { Main } from '@/presentation/components/main'

const seatedScreenModule = lazyModule(() => import('./seated-screen'))

const LoadedSeatedScreen: React.FC<SeatedScreenProps> = (props) => {
  const { SeatedScreen } = use(seatedScreenModule.load())

  return <SeatedScreen {...props} />
}

/** What the seated screen shows until its view arrives, drawn while its module is still on the way. */
const SeatingWait: React.FC<{ nickname: string; roomCode: RoomCode }> = ({
  nickname,
  roomCode
}) => (
  <Main className='player-page playing'>
    <SeatSkeleton isPageReplaced nickname={nickname} roomCode={roomCode} />
  </Main>
)

export const PlayerPage: React.FC = () => {
  const roomCode = useRoomCodeParam()

  return roomCode === null ? (
    <NotFoundPage />
  ) : (
    <PlayerScreen roomCode={roomCode} />
  )
}

const PlayerScreen: React.FC<{ roomCode: RoomCode }> = ({ roomCode }) => {
  // A device that has played before has already answered this, so it goes
  // straight to the table. The form is what remains for a screen with nothing
  // stored, and for the one case a stored name cannot settle: a refusal.
  const [nickname, setNickname] = useState<string | null>(() => {
    const stored = readStoredNickname()

    return stored.status === 'success' ? stored.data : null
  })
  const [requestedNickname, setRequestedNickname] = useState<string | null>(
    null
  )
  // Said on the form once the room answered that the name is an away seat's:
  // the next hello asks for that seat, and any other name asks for a new one.
  const [takesBackAwaySeat, setTakesBackAwaySeat] = useState(false)
  const connection = usePlayerConnection({
    fadeOffTheCountdown,
    nickname,
    roomCode,
    takesBackAwaySeat
  })
  const { clearError, send, view } = connection

  // Offered to the menu above, which owns the only way off this screen. The
  // frame goes first: navigating away closes the socket, and a seat given up
  // after that is a seat nobody was told about.
  const leave = useCallback(() => {
    send({ type: 'player.leave' })
    forgetSessionId({ role: 'player', roomCode })
  }, [roomCode, send])

  // Skipping the form means never seeing the name you arrived under, so the
  // menu is where it becomes visible and editable. A frame rather than a new
  // `hello`, which would drop the socket and the round with it.
  const rename = useCallback(
    (next: string) => {
      clearError()
      setRequestedNickname(next)
      send({ nickname: next, type: 'player.rename' })
    },
    [clearError, send]
  )

  const seatNickname =
    view?.players.find((player) => player.id === view.youId)?.nickname ?? null

  // The device remembers the name the room *accepted*, never the one that was
  // typed. Storing it on submit is what filled the next room's form in with a
  // name that had just been refused.
  useEffect(() => {
    if (seatNickname !== null) {
      writeStoredNickname(seatNickname)
    }
  }, [seatNickname])

  const pawn = useSeatPawn({
    clearError,
    error: connection.error,
    role: 'player',
    send,
    view
  })

  useReportRoomActions({
    adjustScore: null,
    changeGame: null,
    closeRoom: null,
    endGame: null,
    handOver: null,
    invitation:
      nickname === null ||
      view === null ||
      view.phase === 'lobby' ||
      view.settings.teams.kind === 'aloud'
        ? null
        : roomCode,
    leaveSeat: nickname === null ? null : leave,
    pauseRound: null,
    ...pawn,
    isTestingSound: false,
    refusedNickname:
      requestedNickname !== null && connection.error?.code === 'nickname_taken'
        ? requestedNickname
        : null,
    rename: seatNickname === null ? null : rename,
    revealRound: null,
    roomVolume: null,
    scoredPlayers: NOBODY,
    scoredTeams: NOBODY,
    seatNickname,
    setRoomVolume: null,
    setSoundtrack: null,
    soundtrack: null,
    testSound: null,
    trackLength: null
  })

  // A refused join is non-fatal, so the socket stays open and the form comes
  // back with the reason rather than stranding the player on a dead screen.
  // Once a seat is held the same code answers a rename instead, and the menu is
  // where it belongs — a player bounced back to the join form mid-round would
  // have lost the game to a name clash.
  const rejection =
    seatNickname === null &&
    (connection.error?.code === 'nickname_of_away_seat' ||
      connection.error?.code === 'nickname_taken' ||
      connection.error?.code === 'room_full')
      ? connection.error.code
      : null

  return (
    <>
      <RoomDocumentTitle settings={view?.settings ?? null} />
      {nickname === null || rejection !== null ? (
        <NicknameForm
          onSubmit={(submitted) => {
            replaceScreen(() => {
              flushSync(() => {
                setTakesBackAwaySeat(false)
                setNickname(submitted)
              })
            }, 'seat-asked')
          }}
          onTakeBack={() => {
            replaceScreen(() => {
              flushSync(() => {
                setTakesBackAwaySeat(true)
              })
            })
          }}
          refusedNickname={nickname}
          rejection={rejection}
          roomCode={roomCode}
        />
      ) : (
        <Suspense
          fallback={<SeatingWait nickname={nickname} roomCode={roomCode} />}
        >
          <LoadedSeatedScreen
            connection={connection}
            nickname={nickname}
            roomCode={roomCode}
          />
        </Suspense>
      )}
    </>
  )
}

const NicknameForm: React.FC<{
  onSubmit: (nickname: string) => void
  /** Takes the away seat the refused name holds, its score with it. */
  onTakeBack: () => void
  /** The name the refusal was given for, or `null` where none was tried yet. */
  refusedNickname: string | null
  rejection: ProtocolErrorCode | null
  roomCode: RoomCode
}> = ({ onSubmit, onTakeBack, refusedNickname, rejection, roomCode }) => {
  const translate = useTranslate()
  // A second refusal mounts the form again: read from storage alone, the
  // field came back with the last accepted name and the refusal unsaid.
  const [draft, setDraft] = useState(() => {
    if (refusedNickname !== null) {
      return refusedNickname
    }

    const stored = readStoredNickname()

    return stored.status === 'success' ? (stored.data ?? '') : ''
  })
  // The refusal belongs to the name it was given for, and holding `isInvalid`
  // past that is not a cosmetic slip: the field's native validity stays false,
  // so the form refuses to submit, the button looks alive and nothing is
  // logged. A stored name refused on arrival made that the first thing a
  // returning screen met.
  const isRefused = rejection !== null && draft.trim() === refusedNickname
  // Only the name the room said is an away seat's can take that seat back.
  const isAwaySeat = isRefused && rejection === 'nickname_of_away_seat'

  const submit = (event: FormEvent): void => {
    event.preventDefault()

    const trimmed = draft.trim()

    if (trimmed.length === 0) {
      return
    }

    onSubmit(trimmed)
  }

  return (
    <Main className='player-page nickname-form'>
      <JoinCard>
        <div className='lid'>
          <header>
            <h1>{translate('player.nickname.title')}</h1>
            <p className='room'>
              {translate('player.room', { code: roomCode })}
            </p>
          </header>
          <Form onSubmit={submit}>
            <TextField
              autoComplete='nickname'
              errorMessage={
                isRefused && rejection !== null
                  ? translate(protocolErrorKey(rejection))
                  : undefined
              }
              isInvalid={isRefused}
              label={translate('player.nickname.label')}
              maxLength={NICKNAME_MAX_LENGTH}
              name='nickname'
              onChange={(next) => {
                setDraft(next)
                void seatedScreenModule.load()
              }}
              value={draft}
            />
            <div
              className='take-back'
              data-open={isAwaySeat || undefined}
              inert={!isAwaySeat}
            >
              <div>
                <p>{translate('player.nickname.takeBack.question')}</p>
                <Button onPress={onTakeBack} size='large'>
                  {translate('player.nickname.takeBack.action')}
                </Button>
              </div>
            </div>
            <Button
              isDisabled={draft.trim().length === 0 || isAwaySeat}
              size='large'
              type='submit'
            >
              {translate('player.nickname.action')}
            </Button>
          </Form>
        </div>
      </JoinCard>
    </Main>
  )
}
