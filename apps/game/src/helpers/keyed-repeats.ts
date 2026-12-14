/** Each value with a key that tells it from its repeats: which of them it is. */
export const keyedRepeats = <T extends string | number>(values: readonly T[]) =>
  values.map((value, index) => ({
    key: `${value}:${values.slice(0, index).filter((other) => other === value).length}`,
    value
  }))
