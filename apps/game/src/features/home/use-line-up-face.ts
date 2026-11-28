import type { ShelvedGame } from '@melee/protocol/game'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey } from '@/presentation/i18n/translation'

/** Under this many days a play is told in days, then in weeks. */
const DAYS_IN_A_WEEK = 7
/** Under this many days a play is told in weeks, then in months. */
const DAYS_TOLD_IN_WEEKS = 35
const DAYS_IN_A_MONTH = 30

/** How many games a played line-up's name spells out before _and N more_. */
const GAMES_NAMED_IN_FULL = 3

/** The fewest games _and N more_ may stand for: one more is shorter named. */
const FEWEST_GAMES_LEFT_UNNAMED = 2

/** How long a line-up runs, as a saved line-up's page prints it. */
export const useRoundsText = () => {
  const translate = useTranslate()

  return (roundCount: number | null): string =>
    roundCount === null
      ? translate('host.roundCount.open')
      : translate('readyMade.rounds', { count: roundCount })
}

/** What a ticket of the host's own says about the line-up and when it was last played. */
export const useLineUpFace = () => {
  const translate = useTranslate()

  const gamesText = (games: readonly ShelvedGame[]): string =>
    games.map((game) => translate(gameNameKey(game))).join(' · ')

  return {
    /**
     * A played line-up's name: its games, or past a few of them the first
     * ones and how many more, so a ticket holds a name rather than the shelf.
     */
    gamesName: (games: readonly ShelvedGame[]): string =>
      games.length - GAMES_NAMED_IN_FULL < FEWEST_GAMES_LEFT_UNNAMED
        ? gamesText(games)
        : translate('home.yourLineUps.gamesAndMore', {
            count: games.length - GAMES_NAMED_IN_FULL,
            games: gamesText(games.slice(0, GAMES_NAMED_IN_FULL))
          }),
    /** The games, named in the order they first come up. */
    gamesText,
    /** When it was last played, `daysAgo` whole calendar days back. */
    playedAgo: (daysAgo: number): string => {
      if (daysAgo < DAYS_IN_A_WEEK) {
        return translate('home.played.days', { when: -daysAgo })
      }

      return daysAgo < DAYS_TOLD_IN_WEEKS
        ? translate('home.played.weeks', {
            when: -Math.round(daysAgo / DAYS_IN_A_WEEK)
          })
        : translate('home.played.months', {
            when: -Math.round(daysAgo / DAYS_IN_A_MONTH)
          })
    }
  }
}
