import type React from 'react'

import { Spinner } from './spinner'

import './pending-glyph.sass'

type PendingGlyphProps = {
  /** The glyph a link shows until its page is on its way — an arrow, mostly. */
  children: React.ReactNode
}

/**
 * A link's glyph, traded for a spinner in the same box while the link waits
 * on its page. The router marks the link `data-pending` on the DOM, so the
 * spinner is always mounted and the stylesheet alone swaps the two.
 */
export const PendingGlyph: React.FC<PendingGlyphProps> = ({ children }) => (
  <span className='pending-glyph'>
    {children}
    <Spinner />
  </span>
)
