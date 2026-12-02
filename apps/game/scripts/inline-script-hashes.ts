import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'

/**
 * Fails the build when the content policy and the inline scripts the build
 * wrote disagree: the policy lets an inline script run only by the hash of its
 * exact text, so a script edited, or one the bundler now prints differently,
 * would be refused on every page. The hashes are read from the built bytes,
 * since the prerender writes its scripts from functions' own source and only
 * the build knows how that source came out.
 *
 * A hash the policy names that no page carries fails too: it would let a
 * script run that this build never wrote.
 *
 * The policy is read from `dist/_headers`; the Worker's copy is held equal to
 * it by a test in `apps/server` (`security-headers.test.ts`).
 */

const GAME_ROOT = resolve(import.meta.dirname, '..')
const CLIENT_DIR = join(GAME_ROOT, 'dist')
const POLICY_HEADER = /^\s*Content-Security-Policy(?:-Report-Only)?:\s*(.+)$/m
const INLINE_SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
const SOURCE_ATTRIBUTE = /\ssrc\s*=/i
const TYPE_ATTRIBUTE = /\stype\s*=\s*["']?([^"'\s>]+)/i
const SCRIPT_HASH = /'(sha256-[A-Za-z0-9+/=]+)'/g

/** What a browser runs; a data block such as `application/ld+json` is not a script. */
const EXECUTED_TYPES = new Set(['', 'module', 'text/javascript'])

const htmlFilesUnder = async (directory: string): Promise<string[]> => {
  const entries = await readdir(directory, {
    recursive: true,
    withFileTypes: true
  })

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => join(entry.parentPath, entry.name))
}

const hashOf = (source: string): string =>
  `sha256-${createHash('sha256').update(source, 'utf8').digest('base64')}`

const policy = POLICY_HEADER.exec(
  await readFile(join(CLIENT_DIR, '_headers'), 'utf8')
)?.[1]

if (policy === undefined) {
  throw new Error('dist/_headers sends no content policy')
}

const allowed = new Set(
  [...policy.matchAll(SCRIPT_HASH)].flatMap(([, hash]) =>
    hash === undefined ? [] : [hash]
  )
)
const written = new Map<string, string>()

for (const file of await htmlFilesUnder(CLIENT_DIR)) {
  for (const [, attributes = '', source = ''] of (
    await readFile(file, 'utf8')
  ).matchAll(INLINE_SCRIPT)) {
    const type = TYPE_ATTRIBUTE.exec(attributes)?.[1]?.toLowerCase() ?? ''

    if (SOURCE_ATTRIBUTE.test(attributes) || !EXECUTED_TYPES.has(type)) {
      continue
    }

    const hash = hashOf(source)

    if (!written.has(hash)) {
      written.set(hash, relative(CLIENT_DIR, file))
    }
  }
}

const unlisted = [...written].filter(([hash]) => !allowed.has(hash))
const unused = [...allowed].filter((hash) => !written.has(hash))

if (unlisted.length > 0 || unused.length > 0) {
  throw new Error(
    [
      'The content policy and the inline scripts disagree.',
      ...unlisted.map(
        ([hash, file]) => `  missing '${hash}' (first in ${file})`
      ),
      ...unused.map((hash) => `  unused '${hash}'`),
      `Name exactly these in script-src, in public/_headers and SECURITY_HEADERS: ${[
        ...written.keys()
      ]
        .toSorted()
        .map((hash) => `'${hash}'`)
        .join(' ')}`
    ].join('\n')
  )
}

console.info(`content policy names all ${written.size} inline scripts`)
