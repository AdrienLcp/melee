import type React from 'react'
import {
  startTransition,
  useEffect,
  useRef,
  useState,
  ViewTransition
} from 'react'

import {
  gamesOfPlayedLineUp,
  type HomeLineUp,
  homeLineUps,
  isSameLineUp,
  type PlayedLineUp,
  type RecentTable,
  savedEveningOfRecent,
  withoutTablesOf,
  withTablePlayed
} from '@melee/core/room/recent-tables'
import { isSameName, type SavedEvening } from '@melee/core/room/saved-evening'

import { useSavedEvenings } from '@/features/host/use-saved-evenings'
import { viewportWidth } from '@/infrastructure/browser'
import { calendarDaysBetween, nowMs } from '@/infrastructure/clock'
import {
  readStoredRecentTables,
  writeStoredOwnLineUpsHeight,
  writeStoredRecentTables,
  writeStoredSavedEvenings
} from '@/infrastructure/storage/preferences-storage'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useIsPrerendering } from '@/presentation/use-is-prerendering'

import { LineUpTicket, type TicketRemoval } from './line-up-ticket'
import { OwnLineUpBox } from './own-line-up-box'
import { useLineUpFace } from './use-line-up-face'

import './own-line-ups.sass'

/** As many box bones as a desk's first row holds. */
const HELD_BONES = ['first', 'second', 'third'] as const

/** Ticket-sized stand-ins, uneven so they read as names. */
const HELD_TICKETS = ['first', 'second', 'third', 'fourth'] as const

const storedRecents = (): readonly RecentTable[] => {
  const stored = readStoredRecentTables()

  return stored.status === 'success' ? stored.data : []
}

/** What removing a line-up forgot, kept for as long as the page offers it back. */
type Removal = {
  /** The saved line-up it forgot, or `null` when it was not kept. */
  kept: SavedEvening | null
  tables: readonly RecentTable[]
}

/** A line-up as the page dealt it, with a number that follows it from a ticket to a box. */
type DealtLineUp = HomeLineUp & { id: number }

const OwnLineUpsTitle: React.FC<{ id?: string }> = ({ id }) => {
  const translate = useTranslate()

  return (
    <h2 className='shelf-title' id={id}>
      {translate('home.yourLineUps.title')}
    </h2>
  )
}

const PlayedTitle: React.FC<{ id?: string }> = ({ id }) => {
  const translate = useTranslate()

  return (
    <h3 className='played-title' id={id}>
      {translate('home.yourLineUps.played')}
    </h3>
  )
}

/** The size each item of a list was drawn at, for its bone to take next visit. */
const sizesOf = ({
  element,
  side,
  within
}: {
  element: HTMLElement
  side: 'height' | 'width'
  within: string
}): number[] =>
  [...element.querySelectorAll(`${within} > li`)].map((item) =>
    Math.round(item.getBoundingClientRect()[side])
  )

/** Remembers how tall the line-ups are drawn, for the next visit's served page to hold. */
const useHeightRemembered = (body: React.RefObject<HTMLDivElement | null>) => {
  useEffect(() => {
    const element = body.current

    if (element === null) {
      return
    }

    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        writeStoredOwnLineUpsHeight({
          boxes: sizesOf({ element, side: 'height', within: '.boxes' }),
          height: element.getBoundingClientRect().height,
          tickets: sizesOf({ element, side: 'width', within: '.tickets' }),
          width: viewportWidth()
        })
      })
    })

    observer.observe(element)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [body])
}

/**
 * Names a line-up for the move from a played ticket to a kept box alone, so
 * a star sends the ticket up into the boxes (`travelling` in `globals.sass`)
 * and the rest of the row closes up behind it.
 */
const Moving: React.FC<{ children: React.ReactNode; id: number }> = ({
  children,
  id
}) => (
  <ViewTransition
    default='none'
    name={`own-line-up-${id}`}
    share='travelling'
    update='auto'
  >
    {children}
  </ViewTransition>
)

/**
 * The host's own line-ups, absent until there is one. The evenings they kept
 * come first, as boxes in the colour each was given, in the order they were
 * kept; under them, _Played recently_, the tables this device played on a
 * line-up nobody kept, latest first, as tickets cut into the board — a star
 * keeps one, and it moves up among the boxes. A line-up kept and played shows
 * once, as its box, with when it was last played.
 *
 * The served page cannot know any of them, so it is written with the row
 * held open and empty: shown only when the script ahead of the first paint
 * finds line-ups stored, and as tall as they were last drawn at that width,
 * so they land in it rather than pushing the page down when the app arrives.
 * Bones breathe in it meanwhile, or the held row reads as empty: as many
 * boxes and tickets as were drawn last time, under _Played recently_ only
 * when there were tickets, so no bone stands for a row that will not come.
 */
export const OwnLineUps: React.FC = () => {
  const isPrerendering = useIsPrerendering()

  if (isPrerendering) {
    return (
      <section aria-hidden='true' className='own-line-ups' data-held>
        <OwnLineUpsTitle />
        <div className='held-shelves' data-served-skeleton>
          <ol className='held-boxes'>
            {HELD_BONES.map((bone) => (
              <li key={bone}>
                <span className='held-bone' />
              </li>
            ))}
          </ol>
          <div className='held-played'>
            <PlayedTitle />
            <ol className='held-tickets'>
              {HELD_TICKETS.map((ticket) => (
                <li className='held-ticket' key={ticket} />
              ))}
            </ol>
          </div>
        </div>
      </section>
    )
  }

  return <OwnShelves />
}

const OwnShelves: React.FC = () => {
  const translate = useTranslate()
  const face = useLineUpFace()
  const saved = useSavedEvenings()
  const bodyRef = useRef<HTMLDivElement>(null)
  const [removals, setRemovals] = useState<
    Readonly<Partial<Record<string, Removal>>>
  >({})
  const [now] = useState(nowMs)
  const [lineUps, setLineUps] = useState<readonly DealtLineUp[]>(() =>
    homeLineUps({ evenings: saved.evenings, recents: storedRecents() }).map(
      (lineUp, id) => ({ ...lineUp, id })
    )
  )

  useHeightRemembered(bodyRef)

  // The script ahead of the first paint holds the row open on a list that is
  // merely non-empty: one whose every entry is unreadable now would open it
  // empty on each visit, so what nobody can read is dropped from storage.
  const isEmpty = lineUps.length === 0

  useEffect(() => {
    if (isEmpty) {
      writeStoredRecentTables([])
      writeStoredSavedEvenings([])
    }
  }, [isEmpty])

  if (isEmpty) {
    return null
  }

  const keptAs = (lineUp: PlayedLineUp): SavedEvening | undefined =>
    saved.evenings.find((evening) =>
      isSameLineUp({ left: evening, right: lineUp })
    )

  const keyOf = (lineUp: HomeLineUp): string =>
    lineUp.evening === null
      ? `recent:${lineUp.recent.roomCode}`
      : `evening:${lineUp.evening.name}`

  const removalOf = (lineUp: HomeLineUp): TicketRemoval => {
    const key = keyOf(lineUp)
    const played: PlayedLineUp = lineUp.evening ?? lineUp.recent

    return {
      isRemoved: removals[key] !== undefined,
      onPutBack: () => {
        const removal = removals[key]

        if (removal === undefined) {
          return
        }

        writeStoredRecentTables(
          removal.tables.reduce(
            (recents, table) => withTablePlayed({ recents, table }),
            storedRecents()
          )
        )

        if (removal.kept !== null) {
          saved.save(removal.kept)
        }

        setRemovals((current) =>
          Object.fromEntries(
            Object.entries(current).filter(([removed]) => removed !== key)
          )
        )
      },
      onRemove: () => {
        const recents = storedRecents()
        const kept = keptAs(played) ?? null

        writeStoredRecentTables(withoutTablesOf({ lineUp: played, recents }))

        if (kept !== null) {
          saved.forget(kept.name)
        }

        setRemovals((current) => ({
          ...current,
          [key]: {
            kept,
            tables: recents.filter((recent) =>
              isSameLineUp({ left: recent, right: played })
            )
          }
        }))
      }
    }
  }

  const playedAgo = (recent: RecentTable | null): string | null =>
    recent === null
      ? null
      : face.playedAgo(calendarDaysBetween({ from: recent.playedAt, to: now }))

  const nameOfPlayed = (recent: RecentTable): string =>
    recent.readyMade === null
      ? face.gamesName(gamesOfPlayedLineUp(recent))
      : translate(`readyMade.lineUps.${recent.readyMade}.name`)

  /** Keeps a played table, and sends its ticket up to lead the boxes. */
  const keep = (lineUp: DealtLineUp, recent: RecentTable) => {
    const evening = savedEveningOfRecent({ name: nameOfPlayed(recent), recent })

    saved.save(evening)
    startTransition(() => {
      setLineUps((current) => [
        { evening, id: lineUp.id, recent },
        ...current.filter((other) => other.id !== lineUp.id)
      ])
    })
  }

  const boxes = lineUps.flatMap((lineUp) => {
    if (lineUp.evening === null) {
      return []
    }

    const { name } = lineUp.evening
    // The colour lives in the stored evening, which changes under the box.
    const evening =
      saved.evenings.find((kept) => isSameName(kept.name, name)) ??
      lineUp.evening

    return [
      <li key={lineUp.id}>
        <Moving id={lineUp.id}>
          <OwnLineUpBox
            evening={evening}
            meta={playedAgo(lineUp.recent)}
            onRecolour={(colour) => {
              saved.save({ ...evening, colour })
            }}
            removal={removalOf(lineUp)}
          />
        </Moving>
      </li>
    ]
  })

  const tickets = lineUps.flatMap((lineUp) => {
    if (lineUp.evening !== null) {
      return []
    }

    const { recent } = lineUp
    const name = nameOfPlayed(recent)

    return [
      <li key={lineUp.id}>
        <Moving id={lineUp.id}>
          <LineUpTicket
            evening={savedEveningOfRecent({ name, recent })}
            meta={playedAgo(recent) ?? ''}
            name={name}
            onSave={() => {
              keep(lineUp, recent)
            }}
            removal={removalOf(lineUp)}
          />
        </Moving>
      </li>
    ]
  })

  return (
    <section aria-labelledby='own-line-ups-title' className='own-line-ups'>
      <OwnLineUpsTitle id='own-line-ups-title' />
      <div className='shelves' ref={bodyRef}>
        {boxes.length > 0 && (
          <ul aria-labelledby='own-line-ups-title' className='boxes'>
            {boxes}
          </ul>
        )}
        {tickets.length > 0 && (
          <div className='played'>
            <PlayedTitle id='played-line-ups-title' />
            <ul aria-labelledby='played-line-ups-title' className='tickets'>
              {tickets}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
