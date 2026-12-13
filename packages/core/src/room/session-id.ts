import { nanoid } from 'nanoid'

import type { SessionId } from '@melee/protocol/identifiers'

/** 43 of nanoid's 64 symbols: 258 random bits. */
const SESSION_ID_LENGTH = 43

/**
 * Minted by the browser that remembers a seat and by the server for a socket
 * that arrives without one, so both draw it here at the same length.
 *
 * `nanoid` rather than `crypto.randomUUID`, which exists only in a secure
 * context: a room tried on real phones over plain HTTP on a LAN address is not
 * one, while `crypto.getRandomValues` is there in every context.
 */
export const newSessionId = (): SessionId => nanoid(SESSION_ID_LENGTH)

/** 12 symbols, 72 random bits: enough that two hosts never share one, too few to be anything but a label. */
export const CONSOLE_ID_LENGTH = 12

/** What a device opening tables calls itself in the ledger — see `tableConsoleSchema`. */
export const newConsoleId = (): string => nanoid(CONSOLE_ID_LENGTH)
