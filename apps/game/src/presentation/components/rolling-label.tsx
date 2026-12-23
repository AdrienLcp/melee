import type React from 'react'
import { useState } from 'react'

import './rolling-label.sass'

type RollingLabelProps = {
  /** What the label shows now: a word, or a mark beside one. */
  children: React.ReactNode
  /** Names what is shown, so that a change of it is what rolls. */
  face: string
}

/**
 * A label that another takes the place of while what carries it stands — a
 * press's word, the name at the head of a lobby: the one leaving rolls up and
 * the next rolls in from below, both in one cell, so it never shows two nor
 * none. The first is simply there.
 */
export const RollingLabel: React.FC<RollingLabelProps> = ({
  children,
  face
}) => {
  const [shown, setShown] = useState({ children, face, rolledIn: false })
  const [leaving, setLeaving] = useState<React.ReactNode>(null)

  if (shown.face !== face) {
    setLeaving(shown.children)
    setShown({ children, face, rolledIn: true })
  }

  return (
    <span className='rolling-label'>
      <span
        className='control-label'
        data-rolled-in={shown.rolledIn || undefined}
        key={face}
      >
        {children}
      </span>
      {leaving !== null && (
        <span
          aria-hidden
          className='control-label'
          data-leaving
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) {
              setLeaving(null)
            }
          }}
        >
          {leaving}
        </span>
      )}
    </span>
  )
}
