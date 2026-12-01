import { useState } from 'react'

import type { ShelvedGame } from '@melee/protocol/game'

import { familyGames, hostTools } from '@melee/core/room/shelf-families'

import {
  readStoredShelfChanges,
  type ShelfChanges,
  writeStoredShelfChanges
} from '@/infrastructure/storage/preferences-storage'

const NO_CHANGES: ShelfChanges = { ticked: [], unticked: [] }

const tickedOf = ({ ticked, unticked }: ShelfChanges): ShelvedGame[] => [
  ...familyGames.filter((game) => !unticked.includes(game)),
  ...ticked.filter((game) => hostTools.includes(game))
]

const changesOf = (ticked: readonly ShelvedGame[]): ShelfChanges => ({
  ticked: ticked.filter((game) => hostTools.includes(game)),
  unticked: familyGames.filter((game) => !ticked.includes(game))
})

/**
 * The games ticked on the home shelf, which the host's door opens a table on.
 * Every family's game is ticked — what _Tick all_ ticks, the host's tools left
 * out — until this device's hand unticks it, so a first visit reads as a rule
 * rather than a handful picked for it, and a game shipped since arrives
 * ticked. Only the hand writes them, at once and an empty shelf included: an
 * evening the console ran never does.
 */
export const useShelfTicks = () => {
  const [ticked, setTicked] = useState<readonly ShelvedGame[]>(() => {
    const stored = readStoredShelfChanges()

    return tickedOf(
      stored.status === 'success' && stored.data !== null
        ? stored.data
        : NO_CHANGES
    )
  })

  const tickOnly = (games: readonly ShelvedGame[]): void => {
    const changes = changesOf(games)

    setTicked(tickedOf(changes))
    writeStoredShelfChanges(changes)
  }

  return {
    /** Ticks or unticks `games` and leaves every other tick as it was. */
    tick: ({
      games,
      isTicked
    }: {
      games: readonly ShelvedGame[]
      isTicked: boolean
    }) =>
      tickOnly(
        isTicked
          ? [...ticked, ...games.filter((game) => !ticked.includes(game))]
          : ticked.filter((tickedGame) => !games.includes(tickedGame))
      ),
    /** Family games in shelf order, then the host's tools in the order ticked. */
    ticked,
    /** Ticks `games` and nothing else. */
    tickOnly
  }
}

/** What `useShelfTicks` hands the shelf and the host's door. */
export type ShelfTicks = ReturnType<typeof useShelfTicks>
