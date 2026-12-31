import { type AdminView, isAdminView } from './admin-views'

/** A place in the back office, as its address spells it: `/admin/<view>/<item>/<round>`. */
export type AdminPlace = {
  /** The table the sessions opened, or the report the reports did. */
  itemId: string | null
  /** The round that table opened. */
  roundId: string | null
  view: AdminView
}

/** The place an address names; one naming no view is the sessions' list. */
export const placeOf = ([view, itemId, roundId]: readonly (
  | string
  | undefined
)[]): AdminPlace =>
  isAdminView(view)
    ? { itemId: itemId ?? null, roundId: roundId ?? null, view }
    : { itemId: null, roundId: null, view: 'sessions' }

export const isSamePlace = (one: AdminPlace, other: AdminPlace): boolean =>
  one.view === other.view &&
  one.itemId === other.itemId &&
  one.roundId === other.roundId

/** The report a place has open; an id no report can carry opens none. */
export const reportIdOf = ({ itemId, view }: AdminPlace): number | null => {
  const id = view === 'reports' ? Number(itemId) : 0

  return Number.isSafeInteger(id) && id > 0 ? id : null
}
