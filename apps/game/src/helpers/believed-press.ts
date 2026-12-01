import type { ProtocolErrorMessage } from '@melee/protocol/server-message'

/** A press this screen sent, and the last refusal it held as the frame left. */
export type SentPress = {
  refusalAtPress: ProtocolErrorMessage | null
  roundId: string
}

/**
 * Whether a press sent and not yet confirmed still counts as made. The server
 * answers a press it takes with a snapshot and one it refuses with an error
 * and no snapshot: a refusal newer than the one held at the press is that
 * answer, and the piece goes back in the hand. Believed for good, a press
 * refused while the room was held left its seat silent for the whole round.
 */
export const isPressBelieved = ({
  refusal,
  roundId,
  sent
}: {
  /** The server's last refusal to this screen, whatever it answered. */
  refusal: ProtocolErrorMessage | null
  roundId: string
  sent: SentPress | null
}): boolean =>
  sent !== null && sent.roundId === roundId && sent.refusalAtPress === refusal
