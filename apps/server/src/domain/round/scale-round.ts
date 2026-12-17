import type { PlayerId } from '@melee/protocol/identifiers'
import type { ScaleRoundContent, StatedSize } from '@melee/protocol/scale'
import type { SizeVerdict } from '@melee/protocol/scoring'

import {
  type ServedScaleFigure,
  sizeRatioOf
} from '@melee/core/scale/scale-pairs'

import type { Round } from '@/domain/room/room'

type ScaleContent = Extract<Round['content'], { kind: 'scale' }>

/** A round on one pair: the reference standing still, the target every seat resizes. */
export const scaleContent = (pair: {
  reference: ServedScaleFigure
  target: ServedScaleFigure
}): ScaleContent => ({
  kind: 'scale',
  ratio: sizeRatioOf(pair),
  reference: pair.reference,
  sent: [],
  target: pair.target
})

/** What every screen draws of a figure: the drawing, its box, its name, and never its size. */
const drawnFigure = ({ box, file, names }: ServedScaleFigure) => ({
  box,
  file,
  names
})

const statedSizeOf = ({
  heightMetres,
  stated
}: ServedScaleFigure): StatedSize =>
  stated ?? { measure: 'height', metres: heightMetres }

/** The round as a seat, the wall or the console reads it: the sizes and the truth only once revealed. */
export const scaleContentView = ({
  content,
  isRevealed,
  youId
}: {
  content: ScaleContent
  isRevealed: boolean
  youId: PlayerId | null
}): ScaleRoundContent => ({
  kind: 'scale',
  reference: drawnFigure(content.reference),
  revealedMetres: isRevealed
    ? {
        reference: statedSizeOf(content.reference),
        target: statedSizeOf(content.target)
      }
    : null,
  revealedRatio: isRevealed ? content.ratio : null,
  revealedSizes: isRevealed ? content.sent : null,
  target: drawnFigure(content.target),
  yourRatio:
    content.sent.find(({ playerId }) => playerId === youId)?.ratio ?? null
})

export const gradeSize = ({
  content,
  ratio
}: {
  content: ScaleContent
  ratio: number
}): SizeVerdict => ({ kind: 'size', ratio: ratio / content.ratio })
