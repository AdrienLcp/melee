import { domMax } from 'motion/react'

/**
 * Motion's animation and layout engine, imported only through
 * `MotionProvider`'s dynamic import so it stays off the entry chunk: an `m`
 * element renders as a plain one until this arrives, and animates after.
 */
export default domMax
