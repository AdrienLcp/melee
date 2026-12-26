import type { ProtocolErrorMessage } from '@melee/protocol/server-message'

/** An answer this screen sent, and what the screen knew as the frame left. */
export type SentAnswer<TValue> = {
  /**
   * The round as this screen held it when a socket opened again after the
   * send: the frame may have gone into the one that died, and only a later
   * snapshot says whether it landed. `null` while the socket never blinked.
   * Compared by identity alone.
   */
  doubtedIn: object | null
  /** How many times the socket had opened when the frame left, or was last looked at. */
  openings: number
  refusalAtSend: ProtocolErrorMessage | null
  value: TValue
}

/**
 * Whether an answer sent still stands. One the room counts always does. Until
 * then a refusal newer than the send is its answer, and so is a snapshot
 * without it after a reconnection: believed for good, an answer refused under
 * a pause left its seat locked and silent for the whole round.
 */
export const doesSentAnswerStand = <TValue>({
  isCounted,
  refusal,
  round,
  sent
}: {
  /** Whether the room's own record holds the seat's answer. */
  isCounted: boolean
  /** The server's last refusal to this screen, whatever it answered. */
  refusal: ProtocolErrorMessage | null
  round: object | null
  sent: SentAnswer<TValue>
}): boolean =>
  isCounted ||
  ((refusal === null || refusal === sent.refusalAtSend) &&
    (sent.doubtedIn === null || sent.doubtedIn === round))
