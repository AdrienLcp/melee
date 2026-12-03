import { createHash } from 'node:crypto'

import type { SecretDigest } from '@/domain/room/secret-digest'

/**
 * What the room keeps of a secret a screen presents — the host token, a
 * session id, a wall key, a pairing secret — so that whatever reads its
 * storage holds nothing a screen could present back. SHA-256 with no salt,
 * because every one of these is drawn at random and long enough that a
 * precomputed table buys nothing — save the host token, typed by hand at 38
 * bits, which the routes and the room throttle instead.
 *
 * `node:crypto` rather than `crypto.subtle` because it answers synchronously:
 * a room checks a claim inside the frame that makes it, and both runtimes
 * serve it (`nodejs_compat` on the Worker).
 */
export const digestOf = (secret: string): SecretDigest =>
  createHash('sha256').update(secret).digest('hex')
