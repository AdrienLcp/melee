import { join } from 'node:path'

import { HOSTING } from './hosting.ts'
import { readCommand, REPOSITORY_ROOT } from './shell.ts'

type Where = 'local' | 'production' | 'staging'

/** What runs `sql`, on one line and free of double quotes, from `HOSTING.workerDirectory`. */
export const queryCommand = (sql: string, where: Where = 'production') => {
  const { id } = HOSTING.databases[where === 'staging' ? where : 'production']

  return `pnpm exec cf d1 raw ${id}${where === 'local' ? ' --local' : ''} --sql "${sql}"`
}

/** The rows `sql` answers, each by its column names; null when cf refuses, its reason on the console. */
export const readRows = <Row>(sql: string, where?: Where): Row[] | null => {
  const { ok, stdout } = readCommand(queryCommand(sql, where), {
    cwd: join(REPOSITORY_ROOT, HOSTING.workerDirectory)
  })

  if (!ok) {
    process.stderr.write(`${stdout}\n`)

    return null
  }

  const [{ results }] = JSON.parse(stdout)

  return results.rows.map((row: unknown[]) =>
    Object.fromEntries(row.map((value, at) => [results.columns[at], value]))
  )
}
