import type React from 'react'

import {
  type BoardSettings,
  DEFAULT_BOARD_LENGTH,
  DEFAULT_BOARD_SETTINGS,
  DEFAULT_TRACK_SETTINGS,
  MAX_BOARD_LENGTH,
  MIN_BOARD_LENGTH,
  type TrackSettings
} from '@melee/protocol/board'
import type { RoomSettings } from '@melee/protocol/room'

import { Switch } from '@/presentation/components/switch'
import { TrackRule } from '@/presentation/components/track-rule'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { NO_LIMIT, NumberChoice } from './number-choice'

import './board-setup.sass'

/** The strip's first segment: no track, the room plays for points. */
const ON_POINTS = NO_LIMIT

/**
 * A quick game, the usual evening and a marathon: by points, a round's leader
 * walks some four cases, so about three rounds, ten and twenty-five.
 */
const BOARD_LENGTHS = [
  ON_POINTS,
  MIN_BOARD_LENGTH,
  DEFAULT_BOARD_LENGTH,
  MAX_BOARD_LENGTH
] as const

/** The strip's lengths, with a track laid at another length kept selectable. */
const boardLengthsWith = (board: BoardSettings): number[] =>
  board.kind === 'track' && !BOARD_LENGTHS.some((n) => n === board.length)
    ? [...BOARD_LENGTHS, board.length].toSorted((a, b) => a - b)
    : [...BOARD_LENGTHS]

type BoardSetupProps = {
  /** The socket is closed, or the game runs and the server refuses a new track. */
  isDisabled: boolean
  onChange: (settings: RoomSettings) => void
  settings: RoomSettings
}

/**
 * What the room plays for — points, or pawns raced round a track, never both —
 * how long the track is, the one rule they walk by and the catch-up switch:
 * one strip from *Points* to the
 * longest track, whatever the teams — without them every seat walks a pawn. A
 * new length keeps the track's rules.
 */
export const BoardSetup: React.FC<BoardSetupProps> = ({
  isDisabled,
  onChange,
  settings
}) => {
  const translate = useTranslate()
  const board = settings.board
  const lengths = boardLengthsWith(board)
  const pawns = settings.teams.kind === 'off' ? 'seats' : 'teams'
  const isOnTrack = board.kind === 'track'

  const track = useLastShown(isOnTrack ? board : null) ?? DEFAULT_TRACK_SETTINGS

  const changeTrack = (track: TrackSettings) => {
    onChange({ ...settings, board: track })
  }

  return (
    <div className='board-setup'>
      <NumberChoice
        className={
          lengths.length > BOARD_LENGTHS.length
            ? 'board-length off-list'
            : 'board-length'
        }
        description={translate(
          `board.setting.hint.${board.kind === 'track' ? pawns : 'points'}`
        )}
        isDisabled={isDisabled}
        label={translate('board.setting.label')}
        onChange={(length) => {
          if (length === ON_POINTS) {
            onChange({ ...settings, board: DEFAULT_BOARD_SETTINGS })
          } else if (board.kind === 'track') {
            changeTrack({ ...board, length })
          } else {
            onChange({
              ...settings,
              board: { ...DEFAULT_TRACK_SETTINGS, length },
              endsAtFinish: true,
              roundCount: null
            })
          }
        }}
        optionLabel={(length) =>
          length === ON_POINTS
            ? translate('board.setting.points')
            : String(length)
        }
        optionMark={(length) =>
          length === ON_POINTS ? undefined : translate('board.setting.unit')
        }
        options={lengths}
        value={board.kind === 'track' ? board.length : ON_POINTS}
      />
      <div
        className='track-rules'
        data-open={isOnTrack || undefined}
        inert={!isOnTrack}
      >
        <div className='rules'>
          <TrackRule
            className='track-rule'
            paysForSpeed={settings.paysForSpeed}
          />
          <Switch
            description={translate('board.setting.catchUp.hint')}
            isDisabled={isDisabled}
            isSelected={track.catchUp}
            label={translate('board.setting.catchUp.label')}
            onChange={(catchUp) => {
              changeTrack({ ...track, catchUp })
            }}
          />
        </div>
      </div>
    </div>
  )
}
