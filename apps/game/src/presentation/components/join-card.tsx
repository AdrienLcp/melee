import type React from 'react'
import { ViewTransition } from 'react'

/**
 * The card a table's code is typed on, on the home page, and the card the seat
 * form is printed on, on the room's: named alike, so joining grows the one
 * into the other rather than lifting a page off another.
 */
export const JoinCard: React.FC<{ children: React.ReactNode }> = ({
  children
}) => (
  <ViewTransition default='none' name='join-card' share='travelling'>
    {children}
  </ViewTransition>
)
