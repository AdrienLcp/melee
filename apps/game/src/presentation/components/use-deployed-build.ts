import { useEffect, useState } from 'react'

import { fetchHealth } from '@/infrastructure/api/melee-api'

/** What the server says it was deployed from. */
export type DeployedBuild = {
  /** The deployed commit, short; `dev` from a checkout. */
  commit: string
  /** When that commit was made, in epoch milliseconds; `null` from a checkout. */
  committedAt: number | null
}

/**
 * The build the menu's foot names, asked for once `isWanted` turns true and
 * never before: nobody needs it during a game, and a player waking a sleeping
 * instance would spend their first request on this instead of on joining.
 */
export const useDeployedBuild = (isWanted: boolean): DeployedBuild | null => {
  const [build, setBuild] = useState<DeployedBuild | null>(null)

  useEffect(() => {
    if (!isWanted || build !== null) {
      return
    }

    const controller = new AbortController()

    void fetchHealth({ signal: controller.signal }).then((health) => {
      if (health.status === 'success') {
        setBuild({
          commit: health.data.build,
          committedAt: health.data.committedAt
        })
      }
    })

    return () => {
      controller.abort()
    }
  }, [build, isWanted])

  return build
}
