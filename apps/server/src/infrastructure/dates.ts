/** The UTC day an epoch falls on, `2026-12-31`: the day Cloudflare counts by. */
export const utcDayOf = (epochMs: number): string =>
  new Date(epochMs).toISOString().slice(0, 10)
