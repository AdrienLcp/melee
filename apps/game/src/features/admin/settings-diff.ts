/** A setting as a table's sheet lists it: what it says, and what the host did to it. */
export type MarkedWord = {
  /** `changed` is not what the line-up loaded; `dropped` is what it loaded and the table no longer played. */
  status: 'changed' | 'dropped' | 'kept'
  word: string
}

/** A line-up entry as the words its settings are said in. */
export type EntryWords = {
  kind: string
  /**
   * How it is answered, `null` where nobody set it: an entry takes a mode as
   * it is first drawn, which is no change of the host's, so a mode is set
   * against the loaded one only when both hold one.
   */
  mode: string | null
  words: readonly string[]
}

export type MarkedEntry = {
  kind: string
  /** `added` and `removed` against the ready-made line-up the table loaded. */
  status: 'added' | 'kept' | 'removed'
  words: MarkedWord[]
}

const modeOf = (mode: string | null): string[] => (mode === null ? [] : [mode])

const kept = ({ mode, words }: EntryWords): MarkedWord[] =>
  [...modeOf(mode), ...words].map((word) => ({
    status: 'kept',
    word
  }))

/**
 * Each word played, `changed` where nothing loaded said it, and each word
 * loaded that was no longer played set right after the first change, which is
 * most often what replaced it — at the end where nothing changed.
 */
export const markedWords = ({
  loaded,
  played
}: {
  loaded: readonly string[]
  played: readonly string[]
}): MarkedWord[] => {
  const words = played.map((word): MarkedWord => ({
    status: loaded.includes(word) ? 'kept' : 'changed',
    word
  }))
  const dropped = loaded
    .filter((word) => !played.includes(word))
    .map((word): MarkedWord => ({ status: 'dropped', word }))
  const firstChange = words.findIndex(({ status }) => status === 'changed')
  const at = firstChange === -1 ? words.length : firstChange + 1

  return [...words.slice(0, at), ...dropped, ...words.slice(at)]
}

/**
 * The entries a table closed on, each set against the entry of the same game
 * it loaded — the one at its own place first, then the first left of that
 * game — and the loaded entries nothing matched, last, as removed. With
 * nothing loaded, every word is kept: there is nothing to have changed.
 */
export const markedEntries = ({
  loaded,
  played
}: {
  loaded: readonly EntryWords[] | null
  played: readonly EntryWords[]
}): MarkedEntry[] => {
  if (loaded === null) {
    return played.map((entry) => ({
      kind: entry.kind,
      status: 'kept',
      words: kept(entry)
    }))
  }

  const unmatched = new Set(loaded.keys())
  const matchOf = (entry: EntryWords, at: number): number | undefined => {
    if (unmatched.has(at) && loaded[at]?.kind === entry.kind) {
      return at
    }

    return [...unmatched].find((index) => loaded[index]?.kind === entry.kind)
  }

  const rows = played.map((entry, at): MarkedEntry => {
    const match = matchOf(entry, at)
    const twin = match === undefined ? undefined : loaded[match]

    if (match === undefined || twin === undefined) {
      return { kind: entry.kind, status: 'added', words: kept(entry) }
    }

    unmatched.delete(match)

    return {
      kind: entry.kind,
      status: 'kept',
      words: markedWords({
        loaded: [...modeOf(twin.mode ?? entry.mode), ...twin.words],
        played: [...modeOf(entry.mode ?? twin.mode), ...entry.words]
      })
    }
  })

  return [
    ...rows,
    ...[...unmatched].flatMap((index): MarkedEntry[] => {
      const entry = loaded[index]

      return entry === undefined
        ? []
        : [{ kind: entry.kind, status: 'removed', words: kept(entry) }]
    })
  ]
}
