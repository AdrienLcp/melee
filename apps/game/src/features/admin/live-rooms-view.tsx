import type React from 'react'
import { useEffect, useState } from 'react'

import type {
  AdminLiveRoom,
  AdminLiveRoomsResponse
} from '@melee/protocol/admin'
import { roomPhases } from '@melee/protocol/room'

import { readyMadeLineUpIds } from '@melee/core/room/ready-made-line-ups'

import { fetchAdminRooms } from '@/infrastructure/api/melee-api'
import { NoticeCard } from '@/presentation/components/notice-card'
import { useLeavingRows } from '@/presentation/components/use-leaving-rows'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { useAdminFormat } from './admin-format'
import { AdminRowsSkeleton } from './admin-skeleton'
import { timeAgo } from './admin-time'
import { deviceWordsOf } from './sessions-view'
import { Unreachable } from './unreachable'

const REFRESH_MS = 10_000

/** Every open room, and the ones closed a moment ago, refreshed every ten seconds. */
export const LiveRoomsView: React.FC<{
  /** The key the server accepted. */
  adminKey: string
  /** Each device's number in the period, from `consoleNumbersOf`. */
  consoleNumbers: ReadonlyMap<string, number>
  /** Called once the server stops accepting it. */
  onRefused: () => void
}> = ({ adminKey, consoleNumbers, onRefused }) => {
  const translate = useTranslate()
  const format = useAdminFormat()
  const [listed, setListed] = useState<AdminLiveRoomsResponse | null>(null)
  const [isUnreachable, setIsUnreachable] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    let next: ReturnType<typeof setTimeout> | null = null

    const poll = async () => {
      const rooms = await fetchAdminRooms({
        adminKey,
        signal: controller.signal
      })

      if (controller.signal.aborted) {
        return
      }

      if (rooms.status === 'failure' && rooms.error === 'rejected') {
        onRefused()
        return
      }

      setIsUnreachable(rooms.status === 'failure')

      if (rooms.status === 'success') {
        setListed(rooms.data)
      }

      next = setTimeout(poll, REFRESH_MS)
    }

    void poll()

    return () => {
      controller.abort()

      if (next !== null) {
        clearTimeout(next)
      }
    }
  }, [adminKey, onRefused])

  const drawn = useLeavingRows({
    exitAnimation: 'row-closes',
    rows: (listed?.rooms ?? []).map((room) => ({ ...room, id: room.code }))
  })

  if (listed === null) {
    return isUnreachable ? (
      <Unreachable />
    ) : (
      <AdminRowsSkeleton isRoomList label={translate('admin.views.rooms')} />
    )
  }

  const isEmpty = listed.rooms.length === 0

  const agoWords = (at: number) => {
    const ago = timeAgo({ at, now: listed.now })

    return translate(ago.key, { when: ago.when })
  }

  // A room is named by its evening first, and by its game when it plays one alone.
  const titleOf = (room: AdminLiveRoom) => {
    const readyMade = readyMadeLineUpIds.find((id) => id === room.readyMade)

    if (readyMade !== undefined) {
      return translate(`readyMade.lineUps.${readyMade}.name`)
    }

    if (room.gameCount > 1) {
      return translate('admin.rooms.lineUp', { count: room.gameCount })
    }

    return room.game === null
      ? translate('admin.rooms.noGame')
      : format.game(room.game)
  }

  // A device that opened no table of the period yet has no number: its browser and system say enough.
  const deviceOf = (room: AdminLiveRoom) => {
    if (room.console === null) {
      return translate('admin.sessions.unknown')
    }

    const number = consoleNumbers.get(room.console.id)
    const words = deviceWordsOf({ device: room.console, translate })

    return number === undefined
      ? words
      : `${translate('admin.sessions.number', { number })} · ${words}`
  }

  const phaseOf = (phase: string) => {
    const known = roomPhases.find((each) => each === phase)

    return known === undefined
      ? phase
      : translate(`admin.rooms.phases.${known}`)
  }

  return (
    <div className='live-rooms'>
      <div className='fold' data-open={isEmpty || undefined} inert={!isEmpty}>
        <div>
          <NoticeCard
            detail={translate('admin.rooms.emptyDetail')}
            title={translate('admin.rooms.empty')}
          />
        </div>
      </div>
      <ul className='admin-rows'>
        {drawn.rows.map((room) => (
          <li
            className='admin-slot'
            data-arriving={room.isArriving || undefined}
            data-leaving={room.isLeaving || undefined}
            key={room.id}
            onAnimationEnd={
              room.isLeaving ? drawn.endExitOf(room.id) : undefined
            }
          >
            <div
              className='admin-row room-row'
              data-closed={room.closedAt !== null || undefined}
            >
              <span className='room-code'>{room.code}</span>
              <span className='row-title'>
                {titleOf(room)}
                <span className='row-tag'>
                  {room.closedAt === null
                    ? phaseOf(room.phase)
                    : translate('admin.rooms.closed')}
                </span>
              </span>
              <span className='row-facts'>
                {[
                  deviceOf(room),
                  room.gameCount > 1 && room.game !== null
                    ? format.game(room.game)
                    : null,
                  room.roundIndex === null
                    ? null
                    : room.roundCount === null
                      ? translate('admin.rooms.round', { n: room.roundIndex })
                      : translate('admin.rooms.roundOf', {
                          n: room.roundIndex,
                          total: room.roundCount
                        }),
                  translate('admin.rooms.seats', { count: room.seatCount }),
                  translate('admin.rooms.walls', { count: room.wallCount }),
                  translate('admin.rooms.opened', {
                    when: agoWords(room.openedAt)
                  }),
                  translate('admin.rooms.active', {
                    when: agoWords(room.updatedAt)
                  })
                ]
                  .filter((fact) => fact !== null)
                  .join(' · ')}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
