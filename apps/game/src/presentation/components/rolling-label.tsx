import type React from 'react'
import { useState } from 'react'

import './rolling-label.sass'

type RollingLabelProps = {
  /** The word the press says now. */
  children: string
}

/**
 * A press's label that another takes the place of while the press stands: the
 * word leaving rolls up and the next one rolls in from below, both in one
 * cell, so the press never shows two words nor none. The first word is simply
 * there.
 */
export const RollingLabel: React.FC<RollingLabelProps> = ({ children }) => {
  const [face, setFace] = useState({ rolledIn: false, word: children })
  const [leaving, setLeaving] = useState<string | null>(null)

  if (face.word !== children) {
    setLeaving(face.word)
    setFace({ rolledIn: true, word: children })
  }

  return (
    <span className='rolling-label'>
      <span
        className='control-label'
        data-rolled-in={face.rolledIn || undefined}
        key={children}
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
