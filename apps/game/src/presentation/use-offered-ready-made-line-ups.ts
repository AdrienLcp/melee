import { useEffect, useState } from 'react'

import {
  offeredReadyMadeLineUps,
  type ReadyMadeLineUp
} from '@melee/core/room/ready-made-line-ups'
import { hasGamesOnTrial } from '@melee/core/room/trial-games'

import { fetchHealth } from '@/infrastructure/api/melee-api'
import { useI18n } from '@/presentation/i18n/i18n-provider'

/**
 * What the server last said of the games on trial, kept for the tab: the home
 * page and the console both list the line-ups, and the answer is the
 * deployment's, so one question covers every page after it.
 */
let offersTrialGamesSaid: boolean | null = null

/**
 * Whether the server plays the games on trial — staging — asked of its health
 * once a tab, and never while no game is on trial.
 */
export const useOffersTrialGames = (): boolean => {
  const [offersTrialGames, setOffersTrialGames] = useState(
    offersTrialGamesSaid ?? false
  )

  useEffect(() => {
    if (!hasGamesOnTrial || offersTrialGamesSaid !== null) {
      return
    }

    const controller = new AbortController()

    void fetchHealth({ signal: controller.signal }).then((health) => {
      if (health.status === 'success') {
        offersTrialGamesSaid = health.data.offersTrialGames
        setOffersTrialGames(health.data.offersTrialGames)
      }
    })

    return () => {
      controller.abort()
    }
  }, [])

  return offersTrialGames
}

/** The ready-made line-ups a page lists, the trial one only where the server plays the games on trial. */
export const useOfferedReadyMadeLineUps = (): readonly ReadyMadeLineUp[] => {
  const { locale } = useI18n()

  return offeredReadyMadeLineUps({
    locale,
    offersTrialGames: useOffersTrialGames()
  })
}
