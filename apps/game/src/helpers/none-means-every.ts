/**
 * A choice whose empty list deals everything — the quiz's subjects, the blind
 * test's genres and decades — drawn the way it plays: every option ticked.
 */
export const tickedShown = <T>({
  every,
  ticked
}: {
  every: readonly T[]
  ticked: readonly T[]
}): readonly T[] => (ticked.length === 0 ? every : ticked)

/**
 * What a press on such a choice stores, in the options' own order: every
 * option ticked is stored as none, and unticking the last one is no change.
 */
export const tickedStored = <T>({
  every,
  keys
}: {
  every: readonly T[]
  keys: ReadonlySet<unknown>
}): T[] | null => {
  const ticked = every.filter((option) => keys.has(option))

  if (ticked.length === 0) {
    return null
  }

  return ticked.length === every.length ? [] : ticked
}
