import { useState } from 'react'

import type { OpenableGame } from '@melee/protocol/game'
import type { TableDoor } from '@melee/protocol/http'

import { createRoom } from '@/infrastructure/api/melee-api'
import { isDrivenByProgram } from '@/infrastructure/browser'
import {
  type HostArrival,
  hostPathFor,
  usePageNavigation
} from '@/infrastructure/router/navigation'
import { readOwnDevice } from '@/infrastructure/storage/own-device-storage'
import { readRecentContent } from '@/infrastructure/storage/recent-content-storage'
import { writeHostToken } from '@/infrastructure/storage/session-storage'
import { useI18n } from '@/presentation/i18n/i18n-provider'
import {
  apiErrorKey,
  type PlainTranslationKey
} from '@/presentation/i18n/translation'

const isOwnDevice = (): boolean => {
  const own = readOwnDevice()

  return own.status === 'success' && own.data
}

/** What the new-table page opens, read off the link it was reached by. */
export type TableOpening = {
  /** The line-up the console lays out, handed over in the history state. */
  arrival?: HostArrival
  /** The front door the link came from, for the table's row in `tables`. */
  door: TableDoor
  games: readonly OpenableGame[]
}

type RoomOpening =
  | { error: PlainTranslationKey; status: 'refused' }
  | { status: 'opening' }

/**
 * The one trip to the network every front door makes, and the console it
 * lands on. The console's address replaces the new-table page's, so a reload
 * or a step back reaches the table opened rather than opening another.
 */
export const useCreateRoom = () => {
  const navigate = usePageNavigation()
  const { locale } = useI18n()
  const [opening, setOpening] = useState<RoomOpening>({ status: 'opening' })

  const open = async ({
    arrival,
    door,
    games
  }: TableOpening): Promise<void> => {
    setOpening({ status: 'opening' })

    const created = await createRoom({
      door,
      games,
      isDriven: isDrivenByProgram(),
      isOwnDevice: isOwnDevice(),
      locale,
      recentContentIds: readRecentContent()
    })

    if (created.status === 'failure') {
      if (created.error !== 'aborted') {
        setOpening({ error: apiErrorKey(created.error), status: 'refused' })
      }

      return
    }

    writeHostToken({
      hostToken: created.data.hostToken,
      roomCode: created.data.code
    })

    await navigate(hostPathFor(created.data.code), {
      replace: true,
      state: arrival
    })
  }

  return {
    open,
    /** Why the last opening was refused, or `null` while one is on its way. */
    refusal: opening.status === 'refused' ? opening.error : null
  }
}
