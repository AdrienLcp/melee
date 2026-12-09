/**
 * A list whose order means nothing, with the reader's own entry at its head: a
 * seat is found where the eye starts, however many have sat down. Stable —
 * everything else keeps the order it came in, so nobody jumps when someone
 * joins or leaves. A ranked list never passes through here: its order is a
 * place.
 */
export const selfFirst = <TItem>(
  items: readonly TItem[],
  isSelf: (item: TItem) => boolean
): TItem[] => [
  ...items.filter((item) => isSelf(item)),
  ...items.filter((item) => !isSelf(item))
]
