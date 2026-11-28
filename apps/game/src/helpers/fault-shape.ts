/** What a report keeps of something thrown or rejected, before its lengths are capped. */
export type FaultShape = {
  message: string
  name: string
  stack: string | null
}

type ErrorLike = { message: string; name: string; stack?: unknown }

/**
 * An `Error` built in another realm fails `instanceof Error` and still
 * carries its three fields: a WebKit browser rejects one into the page from a
 * script it injected itself. Read as a bare value it came out `Error: Na`,
 * with the stack that would have named its source thrown away.
 */
const isErrorLike = (value: unknown): value is ErrorLike =>
  typeof value === 'object' &&
  value !== null &&
  typeof Reflect.get(value, 'message') === 'string' &&
  typeof Reflect.get(value, 'name') === 'string'

/** A plain object says `[object Object]` through `String`; its fields say more. */
const spokenValue = (value: unknown): string => {
  if (typeof value !== 'object' || value === null) {
    return String(value)
  }

  try {
    return JSON.stringify(value) ?? String(value)
  } catch {
    return String(value)
  }
}

/** Names what was thrown or rejected, whatever it is and wherever it was built. */
export const faultShapeOf = (thrown: unknown): FaultShape => {
  if (thrown instanceof Error || isErrorLike(thrown)) {
    const stack = Reflect.get(thrown, 'stack')

    return {
      message: thrown.message,
      name: thrown.name,
      stack: typeof stack === 'string' ? stack : null
    }
  }

  return { message: spokenValue(thrown), name: 'NonError', stack: null }
}
