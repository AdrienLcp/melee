import { durationReadingOf } from '@/helpers/duration-reading'

import type { Translate } from './translation'

/** How long something took as the locale prints it: `37,6 s`, `2 min 37 s`, `5 min`. */
export const durationFigure = ({
  milliseconds,
  translate
}: {
  milliseconds: number
  translate: Translate
}): string => {
  const reading = durationReadingOf(milliseconds)

  if (reading.kind === 'seconds') {
    return translate('round.duration.seconds', { seconds: reading.seconds })
  }

  return reading.seconds === 0
    ? translate('round.duration.minutes', { minutes: reading.minutes })
    : translate('round.duration.minutesSeconds', {
        minutes: reading.minutes,
        seconds: reading.seconds
      })
}
