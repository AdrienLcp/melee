export const adminViews = [
  'sessions',
  'activity',
  'contents',
  'reports'
] as const

export type AdminView = (typeof adminViews)[number]

export const isAdminView = (value: unknown): value is AdminView =>
  adminViews.some((view) => view === value)
