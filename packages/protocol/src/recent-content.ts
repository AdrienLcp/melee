import { z } from 'zod'

/**
 * How many content ids a console keeps of its last tables and sends with the
 * next one, the oldest dropped first: about forty evenings of quiz rounds, and
 * less than every bank's size, so a draw always has something left to avoid.
 */
export const RECENT_CONTENT_MAX = 1000

/** Longer than any bank id the server deals (`higherlower:…`, `atlas:city:…`). */
export const CONTENT_ID_MAX_LENGTH = 120

/**
 * What a console played at its last tables, newest last: sent with the
 * create-room request and read back from its view between two rounds.
 */
export const recentContentIdsSchema = z
  .array(z.string().min(1).max(CONTENT_ID_MAX_LENGTH))
  .max(RECENT_CONTENT_MAX)
