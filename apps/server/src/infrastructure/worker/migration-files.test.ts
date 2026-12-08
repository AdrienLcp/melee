import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vite-plus/test'

/**
 * Two branches each adding a `0002_*.sql` both land, and wrangler applies them
 * in file-name order as two migrations: nothing refuses the second number, so
 * this does. Rebasing onto a `main` that took the number renames the branch's
 * file to the next one.
 */
const MIGRATIONS_DIRECTORY = resolve(import.meta.dirname, '../../../migrations')

const MIGRATION_NAME = /^(\d{4})_[a-z0-9_]+\.sql$/

const migrationFiles = readdirSync(MIGRATIONS_DIRECTORY).toSorted()

const numberOf = (file: string): number =>
  Number(MIGRATION_NAME.exec(file)?.[1] ?? Number.NaN)

describe('D1 migrations', () => {
  it('[migrations] are each named by a four-digit number and a snake_case label', () => {
    expect(migrationFiles.filter((file) => !MIGRATION_NAME.test(file))).toEqual(
      []
    )
  })

  it('[migrations] are numbered once each, from 1 with no gap', () => {
    expect(migrationFiles.map(numberOf)).toEqual(
      migrationFiles.map((_, index) => index + 1)
    )
  })

  it('[migrations] each open on the statement that undoes them', () => {
    const withoutWayBack = migrationFiles.filter(
      (file) =>
        !readFileSync(resolve(MIGRATIONS_DIRECTORY, file), 'utf8').startsWith(
          '-- Way back: '
        )
    )

    expect(withoutWayBack).toEqual([])
  })
})
