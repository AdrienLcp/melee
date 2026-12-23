import type { PublicPlayer } from '@melee/protocol/room'

import { useTranslate } from './i18n-provider'

/**
 * A room's view with every guest seat named in this screen's language —
 * *Guest 3* here, the French or Portuguese for it on the phone beside it.
 * The wire carries the seat's number and the server's own wording of it;
 * from here down a guest's `nickname` reads like any other seat's.
 */
export const useGuestsNamed = <View extends { players: PublicPlayer[] }>(
  view: View | null
): View | null => {
  const translate = useTranslate()

  if (
    view === null ||
    view.players.every((player) => player.guestNumber === undefined)
  ) {
    return view
  }

  return {
    ...view,
    players: view.players.map((player) =>
      player.guestNumber === undefined
        ? player
        : {
            ...player,
            nickname: translate('player.guest.name', {
              number: player.guestNumber
            })
          }
    )
  }
}
