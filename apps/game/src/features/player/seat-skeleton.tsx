import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'

import type { RoomCode } from '@melee/protocol/identifiers'

import { EmptySockets } from '@/presentation/components/empty-sockets'
import { Pawn } from '@/presentation/components/pawn'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useFadesOffWhenReplaced } from '@/presentation/use-fades-off-when-replaced'

// The lobby's own rules, which lay the skeleton out: drawn before the seated
// screen's chunk has landed, it cannot count on that chunk to have brought them.
import '@/presentation/components/round-chrome.sass'
import './player-round.sass'
import './seat-skeleton.sass'

type SeatSkeletonProps = {
  /** Drawn by a page the seated screen replaces whole, rather than inside it. */
  isPageReplaced?: boolean
  /** Asked for by this screen, so written before the room answers; `null` for a guest, whose name the room deals. */
  nickname: string | null
  roomCode: RoomCode
}

/**
 * A seat's lobby before the room's first view: the chrome with its pawn, the
 * name asked for and the table's code, the lid of what comes next and the
 * seats, built from the lobby's own classes so the two cannot drift apart. The
 * game and the seats the room has not sent yet are sockets a sheen crosses,
 * as is the name of a guest, which the room deals; a name asked for and the
 * code are this screen's own, so they are written.
 *
 * Drawn while the seated screen's chunk loads and while it waits for its
 * first snapshot, and faded off a still copy over what that snapshot draws.
 */
export const SeatSkeleton: React.FC<SeatSkeletonProps> = ({
  isPageReplaced = false,
  nickname,
  roomCode
}) => {
  const translate = useTranslate()
  const skeleton = useFadesOffWhenReplaced<HTMLDivElement>({
    isPageReplaced
  })

  return (
    <>
      <div aria-hidden='true' className='seat-skeleton' ref={skeleton}>
        <header className='round-chrome'>
          <p className='you'>
            <Pawn seat={0} />
            <span className='name'>
              {nickname ?? <span className='bone' />}
            </span>
          </p>
          <p className='room'>{translate('player.room', { code: roomCode })}</p>
        </header>
        <section className='player-round lobby'>
          <div className='up-next undecided'>
            <p className='game-name'>
              <span className='bone' />
            </p>
          </div>
          <div className='table'>
            <div className='seats'>
              <EmptySockets seated={0} />
            </div>
          </div>
        </section>
      </div>
      <WaitingStatus label={translate('player.seating')} />
    </>
  )
}
