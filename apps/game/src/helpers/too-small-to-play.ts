/**
 * Between the two: the longest side of a closed Flip's cover screen, 466px at
 * most, and of the smallest phone anyone still plays on, 568px.
 */
const SHORTEST_LONG_SIDE_PX = 500

/**
 * Whether a device's screen, in CSS pixels, is too small for any game. Its
 * long side decides, so turning a phone changes nothing. Never the window's
 * size: a keyboard up leaves an ordinary phone a page as small as a cover.
 */
export const isTooSmallToPlay = ({
  height,
  width
}: {
  height: number
  width: number
}): boolean => Math.max(height, width) < SHORTEST_LONG_SIDE_PX
