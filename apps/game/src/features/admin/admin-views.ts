export const adminViews = ['activity', 'contents', 'tables', 'reports'] as const

export type AdminView = (typeof adminViews)[number]

export const isAdminView = (value: unknown): value is AdminView =>
  adminViews.some((view) => view === value)
