type LogContext = Record<string, unknown>

/**
 * One object per line rather than JSON glued to the message, so Workers Logs
 * indexes every field — `game`, `code`, `roundId` — as a filter of its own.
 */
const lineOf = (message: string, context?: LogContext): LogContext => ({
  ...context,
  message
})

/**
 * Never pass a raw inbound frame as context. A rejected message can carry a
 * nickname, a session id or a signed audio URL — log the reason the decoder
 * produced, which names the field and the rule but not the value.
 */
export const logger = {
  error: (message: string, context?: LogContext): void => {
    console.error(lineOf(message, context))
  },
  info: (message: string, context?: LogContext): void => {
    console.info(lineOf(message, context))
  },
  warn: (message: string, context?: LogContext): void => {
    console.warn(lineOf(message, context))
  }
}
