import { useState } from 'react'

import type { RoundView } from '@melee/protocol/room'

import { doesSentAnswerStand, type SentAnswer } from '@/helpers/sent-answer'
import {
  useLastRefusal,
  useSocketOpenings
} from '@/presentation/connection/connection-provider'

/**
 * The one answer a seat sends in a round, held from the press until the room's
 * record says it: the round trip is 20–80 ms, and a form left live that long
 * takes a second press the server refuses. Handed back as `null` when the
 * server refused it or a dying socket lost it, so the seat answers again.
 */
export const useSentAnswer = <TValue>({
  isCounted,
  round
}: {
  /** Whether the room's own record holds the seat's answer. */
  isCounted: boolean
  round: RoundView | null
}): [sent: TValue | null, setSent: (value: TValue) => void] => {
  const [held, setHeld] = useState<SentAnswer<TValue> | null>(null)
  const openings = useSocketOpenings()
  const refusal = useLastRefusal()

  if (held !== null && held.openings !== openings) {
    setHeld({ ...held, doubtedIn: held.doubtedIn ?? round, openings })
  }

  const stands =
    held !== null &&
    doesSentAnswerStand({ isCounted, refusal, round, sent: held })

  return [
    stands ? held.value : null,
    (value) => {
      setHeld({ doubtedIn: null, openings, refusalAtSend: refusal, value })
    }
  ]
}
