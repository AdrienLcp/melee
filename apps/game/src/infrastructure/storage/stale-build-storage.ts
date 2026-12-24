export const STALE_BUILD_RELOAD_KEY = 'melee:stale-build-reload-at'

export type StaleBuildReload = {
  at: number
  /** How many reloads in a row this one makes, itself included. */
  count: number
}

const STORED_RELOAD = /^(\d+) (\d+)$/

/**
 * This tab's last reload onto a newer build, in `sessionStorage` because the
 * guard it feeds is about this tab's loop and nothing else. A storage that
 * throws reads as never, so the worst case is one reload too many.
 */
export const readStaleBuildReload = (): StaleBuildReload | null => {
  try {
    const stored = STORED_RELOAD.exec(
      sessionStorage.getItem(STALE_BUILD_RELOAD_KEY) ?? ''
    )

    return stored === null
      ? null
      : { at: Number(stored[1]), count: Number(stored[2]) }
  } catch {
    return null
  }
}

export const writeStaleBuildReload = ({
  at,
  count
}: StaleBuildReload): void => {
  try {
    sessionStorage.setItem(STALE_BUILD_RELOAD_KEY, `${at} ${count}`)
  } catch {
    // A tab that cannot remember reloads at most once per failed chunk.
  }
}
