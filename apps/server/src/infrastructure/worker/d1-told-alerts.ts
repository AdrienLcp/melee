import { z } from 'zod'

import type { ToldAlerts } from '@/infrastructure/usage/usage-alert'

const toldRowsSchema = z.array(z.object({ alert: z.string() }))

/** The alerts told, in the `OBSERVABILITY` database; keeping one drops the days before. */
export const d1ToldAlerts = (database: D1Database): ToldAlerts => ({
  keep: async ({ alerts, day }) => {
    await database.batch([
      database.prepare('DELETE FROM usage_alerts WHERE day < ?').bind(day),
      ...alerts.map((alert) =>
        database
          .prepare(
            'INSERT OR IGNORE INTO usage_alerts (day, alert) VALUES (?, ?)'
          )
          .bind(day, alert)
      )
    ])
  },
  on: async (day) => {
    const { results } = await database
      .prepare('SELECT alert FROM usage_alerts WHERE day = ?')
      .bind(day)
      .all()

    return toldRowsSchema.parse(results).map(({ alert }) => alert)
  }
})
