import type React from 'react'

import { WaitingStatus } from '@/presentation/components/waiting-status'
import { useFadesOffWhenReplaced } from '@/presentation/use-fades-off-when-replaced'

import './admin-skeleton.sass'

/** The rows a list draws while it waits: a screenful's start, not a guess at the count. */
const ROWS_WAITED_FOR = ['first', 'second', 'third'] as const

/** The statement line's five figures. */
const STATEMENT_FIGURES = [
  'rounds',
  'tables',
  'seats',
  'length',
  'games'
] as const

type AdminSkeletonProps = {
  /** What is being waited on, said to a screen reader once the wait outlasts a beat. */
  label: string
}

/**
 * A list of rooms or reports before the server answers: its rows at their
 * place and size, from the list's own classes, each line a socket. A room
 * row leads with its code, a report row has none.
 */
export const AdminRowsSkeleton: React.FC<
  AdminSkeletonProps & {
    /** Rooms lead with their code; reports have none. */
    isRoomList: boolean
  }
> = ({ isRoomList, label }) => {
  const skeleton = useFadesOffWhenReplaced<HTMLUListElement>()

  return (
    <>
      <ul
        aria-hidden='true'
        className='admin-rows admin-skeleton'
        ref={skeleton}
      >
        {ROWS_WAITED_FOR.map((row) => (
          <li className='admin-slot' key={row}>
            <div
              className={
                isRoomList ? 'admin-row room-row' : 'admin-row report-row'
              }
            >
              {isRoomList && (
                <span className='room-code'>
                  <span className='bone' />
                </span>
              )}
              <span className='row-title'>
                <span className='bone' />
              </span>
              <span className='row-facts'>
                <span className='bone' />
              </span>
            </div>
          </li>
        ))}
      </ul>
      <WaitingStatus label={label} />
    </>
  )
}

/**
 * A view built on the stats before they come: the statement line's figures
 * and the sheet under it, a socket for each.
 */
export const AdminSheetSkeleton: React.FC<AdminSkeletonProps> = ({ label }) => {
  const skeleton = useFadesOffWhenReplaced<HTMLDivElement>()

  return (
    <>
      <div
        aria-hidden='true'
        className='admin-stack admin-skeleton'
        ref={skeleton}
      >
        <div className='statement'>
          {STATEMENT_FIGURES.map((figure) => (
            <div key={figure}>
              <span className='bone label' />
              <span className='bone figure' />
            </div>
          ))}
        </div>
        <section className='admin-sheet'>
          <header className='sheet-head'>
            <h2>
              <span className='bone' />
            </h2>
          </header>
          <span className='bone chart' />
        </section>
      </div>
      <WaitingStatus label={label} />
    </>
  )
}

/** A report's context before it comes: its title and the fields under it. */
export const ReportDetailSkeleton: React.FC<AdminSkeletonProps> = ({
  label
}) => {
  const skeleton = useFadesOffWhenReplaced<HTMLDivElement>()

  return (
    <>
      <div
        aria-hidden='true'
        className='detail-body admin-skeleton'
        ref={skeleton}
      >
        <h2>
          <span className='bone' />
        </h2>
        <span className='bone line' />
        <span className='bone line' />
        <span className='bone fields' />
      </div>
      <WaitingStatus label={label} />
    </>
  )
}
