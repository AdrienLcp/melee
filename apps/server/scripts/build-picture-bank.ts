// cspell:words apos Araras margem extmetadata iiextmetadatafilter iiprop iiurlwidth imageinfo pageimage pageimages piprop thumburl Toubkal
import { createHash } from 'node:crypto'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'
import { z } from 'zod'

import { compareText } from '@melee/core/helpers/collation'
import { normalizeAnswer } from '@melee/core/round/answer-matching'

import { celebrityPictureEntity } from '../src/infrastructure/questions/celebrity-photo-questions'
import { orStop, parseJson, readJsonFile } from './json-file'
import { cached, chunked } from './question-source'
import { exitOnHelp } from './usage'
import { wait } from './wait'
import {
  bindingValue,
  SPARQL_URL,
  sparqlBindingsSchema,
  USER_AGENT,
  withRetries
} from './wikimedia-client'

exitOnHelp(
  'Usage: pnpm --filter @melee/server pictures:build\n\nFetches and resizes the Commons photographs the estimate, five clues\nand celebrities rows show. Run it after adding pictured rows.\nWrites apps/server/src/infrastructure/questions/picture-bank.json, apps/game/public/pictures/ and picture-credits.json.'
)

/**
 * Writes the photographs an estimate question shows beside the thing it asks
 * about: one WebP per picture under `apps/game/public/pictures/`, named after
 * its content, `picture-bank.json` beside the quantity bank saying which file
 * is which row and how it is shaped, and `picture-credits.json` beside the
 * credits page, one line per Commons file. Run it with
 * `pnpm --filter @melee/server pictures:build`.
 *
 * A mountain, a building or a river takes its Wikidata image (`P18`); a price
 * takes the Commons file its row names by hand (`image` in `price-bank.json`),
 * because no query finds _a PS5 with its disc drive_. Only rows a table can be
 * expected to know are pictured — the hard tier waits for the budget. A Five
 * clues person, animal or landmark whose last rung asks for a photograph takes
 * its item's, once the item's labels are checked to name it. A Celebrities
 * answer naming a person takes the portrait of the item its own Wikipedia
 * article is about — a disambiguation page or a band is not a human and is
 * left without one — for the face a "who is this?" asks to name.
 */
const HERE = dirname(fileURLToPath(import.meta.url))
const CACHE_DIRECTORY = join(HERE, '.cache', 'pictures')
const PICTURES_TARGET = join(HERE, '..', '..', 'game', 'public', 'pictures')
const QUESTIONS_DIRECTORY = join(
  HERE,
  '..',
  'src',
  'infrastructure',
  'questions'
)
const QUANTITY_BANK_PATH = join(QUESTIONS_DIRECTORY, 'quantity-bank.json')
const PRICE_BANK_PATH = join(QUESTIONS_DIRECTORY, 'price-bank.json')
const QUESTION_BANK_PATH = join(QUESTIONS_DIRECTORY, 'question-bank.json')
const PICTURE_BANK_PATH = join(QUESTIONS_DIRECTORY, 'picture-bank.json')
const CREDITS_PATH = join(
  HERE,
  '..',
  '..',
  'game',
  'src',
  'features',
  'credits',
  'picture-credits.json'
)

const COMMONS_API_URL = 'https://commons.wikimedia.org/w/api.php'
const COMMONS_FILE_PAGE_URL = 'https://commons.wikimedia.org/wiki/'
const PUBLIC_DOMAIN_MARK_URL =
  'https://creativecommons.org/publicdomain/mark/1.0/'

const PHOTOGRAPHED_FAMILIES: ReadonlySet<string> = new Set([
  'elevation.mountain',
  'height.building',
  'length.river'
])

/**
 * Wikimedia serves a thumbnail at a few standard widths only, and refuses the
 * rest from a script; this one is the smallest above twice the shipped size.
 */
const DOWNLOADED_WIDTH = 1280
const LONG_SIDE = 640
const WEBP_QUALITY = 75

/**
 * Past these, a picture at 640px on its long side is a strip — a mountain
 * range's panorama, a river seen from a satellite — that a card shows as a
 * line. A tower stands taller than a panorama lies wide, and is still a
 * tower at a third of its height. The row's next image is tried, and none at
 * all beats a strip.
 */
const WIDEST_RATIO = 2.3
const TALLEST_RATIO = 1 / 3.2

/**
 * Public domain, CC0, CC BY and CC BY-SA, in any version or port: the
 * licences that let an app resize a file and ship it. A non-commercial or
 * no-derivatives file, a GFDL-only one and fair use are refused.
 */
const FREE_LICENCE = /^(?:pd|cc0|cc-by(?:-sa)?-\d(?:\.\d)?(?:-[a-z]{2,})*)$/

/**
 * Files a row's query offered that were looked at and refused: a terrain
 * render standing in for Toubkal, and macaws on the Madeira's bank.
 */
const REFUSED_BY_EYE: ReadonlySet<string> = new Set([
  'File:Araras na margem do rio Madeira.jpg',
  'File:Toubkal 7.90965W 31.05231N.jpg'
])

/**
 * Stars whose portrait was looked at and refused: a face too small to tell at
 * the far end of a stage or a track, a bib or a set that prints the name, a
 * painting or a waxwork standing in for the person.
 */
// cspell:disable -- answers folded by `normalizeAnswer`, spaces and accents gone
const FACES_REFUSED_BY_EYE: ReadonlySet<string> = new Set([
  'celebrity-artgarfunkel',
  'celebrity-bruceforsyth',
  'celebrity-claraluciani',
  'celebrity-danielbalavoine',
  'celebrity-davidhallyday',
  'celebrity-dulcepontes',
  'celebrity-ericclapton',
  'celebrity-fernandaribeiro',
  'celebrity-fredtestot',
  'celebrity-jamesbrown',
  'celebrity-jeanjacquesgoldman',
  'celebrity-joseafonso',
  'celebrity-julienlepers',
  'celebrity-laurentfignon',
  'celebrity-laurentvoulzy',
  'celebrity-lindadesuza',
  'celebrity-madonna',
  'celebrity-mariemyriam',
  'celebrity-maryberry',
  'celebrity-michelberger',
  'celebrity-mireillemathieu',
  'celebrity-neildiamond',
  'celebrity-nelsonevora',
  'celebrity-oliverhardy',
  'celebrity-paulodecarvalho',
  'celebrity-quimbarreiros',
  'celebrity-robertoleal',
  'celebrity-rogerbannister',
  'celebrity-ruiveloso',
  'celebrity-usainbolt'
])
// cspell:enable

/**
 * A row read from Wikidata takes a photograph, never a drawing: the PNGs its
 * images and lead images offer are maps, and a river's map draws its length.
 * A price names its file by hand, and a console on a white ground is a PNG.
 */
const PHOTOGRAPH_MIME = 'image/jpeg'

/**
 * A Five clues portrait may be a cropped PNG — Commons keeps many faces that
 * way — where a summit's PNG is a map; a drawing is still refused.
 */
const PORTRAIT_MIMES: ReadonlySet<string> = new Set([
  PHOTOGRAPH_MIME,
  'image/png'
])

const DOWNLOAD_INTERVAL_MS = 400
const DOWNLOAD_RETRIES = 4
const RETRY_BACKOFF_MS = 5_000

const quantityBankSchema = z.array(
  z.object({
    entity: z.string(),
    family: z.string(),
    wellKnownIn: z.array(z.string())
  })
)

const priceBankSchema = z.array(
  z.object({
    entity: z.string(),
    image: z.string().startsWith('File:').optional()
  })
)

/**
 * The Five clues files whose last rung may be a photograph: the subjects
 * Commons pictures freely — films and characters never are.
 */
const PHOTOGRAPHED_FIVE_CLUES = {
  animal: ['five-clues-animal.json'],
  landmark: ['five-clues-landmark.json'],
  person: ['five-clues-person.json', 'five-clues-person-home.json']
} as const

const worded = z.object({ en: z.string(), fr: z.string(), pt: z.string() })

const fiveCluesBankSchema = z.array(
  z.object({
    accepted: z.object({
      en: z.array(z.string()),
      fr: z.array(z.string()),
      pt: z.array(z.string())
    }),
    clues: z.array(z.object({ photo: z.literal(true).optional() })),
    id: z.string(),
    name: worded,
    wikidata: z.string().nullable()
  })
)

type FiveCluesRow = z.infer<typeof fiveCluesBankSchema>[number]

/** A row asking for a photograph, keyed as `five-clues-authored.ts` looks it up. */
type PhotographedRow = { entity: string; item: string; row: FiveCluesRow }

const metadataValue = z.object({ value: z.string() }).optional()

const imageInfoSchema = z.object({
  query: z
    .object({
      normalized: z.array(z.object({ from: z.string(), to: z.string() })),
      pages: z.array(
        z.object({
          imageinfo: z
            .array(
              z.object({
                extmetadata: z.object({
                  Artist: metadataValue,
                  Attribution: metadataValue,
                  Credit: metadataValue,
                  License: metadataValue,
                  LicenseShortName: metadataValue,
                  LicenseUrl: metadataValue
                }),
                height: z.number(),
                mime: z.string(),
                thumburl: z.string(),
                user: z.string(),
                width: z.number()
              })
            )
            .optional(),
          missing: z.boolean().optional(),
          title: z.string()
        })
      ),
      redirects: z.array(z.object({ from: z.string(), to: z.string() }))
    })
    .partial({ normalized: true, redirects: true })
})

type CommonsFile = {
  author: string
  height: number
  licence: string
  licenceUrl: string
  mime: string
  thumbUrl: string
  title: string
  width: number
}

const HTML_ENTITIES: Record<string, string> = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  nbsp: ' ',
  quot: '"'
}

/** Commons' `Artist` and `Credit` are HTML — a link to a user page, a creator template. */
const plainTextOf = (html: string): string =>
  html
    .replace(/<span style="display: none;">[^<]*<\/span>/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number(code))
    )
    .replace(/&#x([\da-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16))
    )
    .replace(/&([a-z]+);/gi, (entity, name: string) =>
      name in HTML_ENTITIES ? (HTML_ENTITIES[name] ?? entity) : entity
    )
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Commons writes this sentence where a file page names nobody, around the
 * uploader it falls back to: the name is the credit, the sentence is not.
 */
const ASSUMED_AUTHOR =
  /^No machine-readable author provided\. (.+) assumed \(based on copyright claims\)\.$/

/** What Commons prints for a file whose page says nobody knows who made it. */
const UNKNOWN_AUTHOR = 'Unknown author'

const authorOf = (text: string): string => text.replace(ASSUMED_AUTHOR, '$1')

/**
 * An `Artist` field this long is a whole licence notice pasted in by hand,
 * not a name a credits line can hold; the row's next image is tried.
 */
const LONGEST_AUTHOR = 160

const titleOfFilePath = (uri: string): string =>
  `File:${decodeURIComponent(uri.split('/').at(-1) ?? uri).replaceAll('_', ' ')}`

const entityIdOf = (uri: string): string => uri.split('/').at(-1) ?? uri

const shortHash = (text: string | Uint8Array): string =>
  createHash('sha256').update(text).digest('hex').slice(0, 12)

const wikidataImagesOf = async (
  entities: readonly string[]
): Promise<Map<string, string[]>> => {
  const query = `SELECT ?item ?image WHERE {
    VALUES ?item { ${entities.map((entity) => `wd:${entity}`).join(' ')} }
    ?item wdt:P18 ?image.
  }`
  const schema = sparqlBindingsSchema({
    image: bindingValue,
    item: bindingValue
  })
  const text = await cached(`picture-p18-${shortHash(query)}.json`, async () =>
    JSON.stringify(
      await withRetries(schema, async () =>
        fetch(SPARQL_URL, {
          body: new URLSearchParams({ query }),
          headers: {
            accept: 'application/sparql-results+json',
            'user-agent': USER_AGENT
          },
          method: 'POST'
        })
      )
    )
  )
  const images = new Map<string, string[]>()

  for (const { image, item } of orStop(parseJson(text, schema), 'P18').results
    .bindings) {
    const entity = entityIdOf(item.value)

    images.set(
      entity,
      [...(images.get(entity) ?? []), titleOfFilePath(image.value)].toSorted()
    )
  }

  return images
}

const WIKIS = [
  { host: 'fr.wikipedia.org', site: 'https://fr.wikipedia.org/' },
  { host: 'en.wikipedia.org', site: 'https://en.wikipedia.org/' }
] as const

const pageImagesSchema = z.object({
  query: z.object({
    normalized: z
      .array(z.object({ from: z.string(), to: z.string() }))
      .optional(),
    pages: z.array(
      z.object({ pageimage: z.string().optional(), title: z.string() })
    )
  })
})

/**
 * The French then the English article's lead image, for a row whose `P18`
 * was refused: Mont Blanc's is a panorama three times as wide as it is tall,
 * and its articles open on the mountain itself.
 */
const leadImagesOf = async (
  entities: readonly string[]
): Promise<Map<string, string[]>> => {
  const images = new Map<string, string[]>()

  if (entities.length === 0) {
    return images
  }

  const query = `SELECT ?item ?article ?site WHERE {
    VALUES ?item { ${entities.map((entity) => `wd:${entity}`).join(' ')} }
    VALUES ?site { ${WIKIS.map(({ site }) => `<${site}>`).join(' ')} }
    ?link schema:about ?item; schema:isPartOf ?site; schema:name ?article.
  }`
  const schema = sparqlBindingsSchema({
    article: bindingValue,
    item: bindingValue,
    site: bindingValue
  })
  const text = await cached(
    `picture-articles-${shortHash(query)}.json`,
    async () =>
      JSON.stringify(
        await withRetries(schema, async () =>
          fetch(SPARQL_URL, {
            body: new URLSearchParams({ query }),
            headers: {
              accept: 'application/sparql-results+json',
              'user-agent': USER_AGENT
            },
            method: 'POST'
          })
        )
      )
  )
  const articles = orStop(parseJson(text, schema), 'articles').results.bindings

  for (const { host, site } of WIKIS) {
    const entityOf = new Map(
      articles
        .filter((binding) => binding.site.value === site)
        .map(({ article, item }) => [article.value, entityIdOf(item.value)])
    )

    for (const batch of chunked({ items: [...entityOf.keys()], size: 50 })) {
      const parameters = new URLSearchParams({
        action: 'query',
        format: 'json',
        formatversion: '2',
        piprop: 'name',
        prop: 'pageimages',
        titles: batch.join('|')
      })
      const answer = await cached(
        `picture-lead-${shortHash(`${host}${parameters}`)}.json`,
        async () =>
          JSON.stringify(
            await withRetries(pageImagesSchema, async () =>
              fetch(`https://${host}/w/api.php`, {
                body: parameters,
                headers: { 'user-agent': USER_AGENT },
                method: 'POST'
              })
            )
          )
      )
      const { query: pages } = orStop(parseJson(answer, pageImagesSchema), host)
      const asked = new Map(
        (pages.normalized ?? []).map(({ from, to }) => [to, from])
      )

      for (const page of pages.pages) {
        const entity = entityOf.get(asked.get(page.title) ?? page.title)

        if (entity !== undefined && page.pageimage !== undefined) {
          images.set(entity, [
            ...(images.get(entity) ?? []),
            `File:${page.pageimage.replaceAll('_', ' ')}`
          ])
        }
      }
    }
  }

  return images
}

const commonsFileOf = ({
  info,
  title
}: {
  info: NonNullable<
    z.infer<typeof imageInfoSchema>['query']['pages'][number]['imageinfo']
  >[number]
  title: string
}): CommonsFile | string => {
  const { extmetadata } = info
  const licenceCode = (extmetadata.License?.value ?? '').toLowerCase()

  if (!FREE_LICENCE.test(licenceCode)) {
    return `licence ${licenceCode || extmetadata.LicenseShortName?.value || 'none'}`
  }

  const artist = plainTextOf(extmetadata.Artist?.value ?? '')
  const author = authorOf(
    // Whom the licensor asks to be credited, where nobody knows the author.
    (artist === UNKNOWN_AUTHOR
      ? plainTextOf(extmetadata.Attribution?.value ?? '')
      : '') ||
      artist ||
      plainTextOf(extmetadata.Credit?.value ?? '') ||
      info.user
  )

  if (author.length > LONGEST_AUTHOR) {
    return `an author of ${author.length} characters`
  }

  const ratio = info.width / info.height

  if (ratio > WIDEST_RATIO || ratio < TALLEST_RATIO) {
    return `shaped ${info.width}×${info.height}`
  }

  return {
    author,
    height: info.height,
    licence: extmetadata.LicenseShortName?.value ?? licenceCode,
    licenceUrl: extmetadata.LicenseUrl?.value ?? PUBLIC_DOMAIN_MARK_URL,
    mime: info.mime,
    thumbUrl: info.thumburl,
    title,
    width: info.width
  }
}

/**
 * Every title's licence, author, shape and thumbnail, or why it was refused.
 * A title is looked up under the name Commons settles it on — a redirect, a
 * normalised underscore — and answered under the one it was asked by.
 */
const commonsFilesOf = async (
  titles: readonly string[]
): Promise<Map<string, CommonsFile | string>> => {
  const files = new Map<string, CommonsFile | string>()

  for (const batch of chunked({ items: [...new Set(titles)], size: 50 })) {
    const parameters = new URLSearchParams({
      action: 'query',
      format: 'json',
      formatversion: '2',
      iiextmetadatafilter:
        'Artist|Attribution|Credit|License|LicenseShortName|LicenseUrl',
      iiprop: 'extmetadata|mime|size|url|user',
      iiurlwidth: String(DOWNLOADED_WIDTH),
      prop: 'imageinfo',
      redirects: '1',
      titles: batch.join('|')
    })
    const text = await cached(
      `picture-info-${shortHash(parameters.toString())}.json`,
      async () =>
        JSON.stringify(
          await withRetries(imageInfoSchema, async () =>
            fetch(COMMONS_API_URL, {
              body: parameters,
              headers: { 'user-agent': USER_AGENT },
              method: 'POST'
            })
          )
        )
    )
    const { query } = orStop(parseJson(text, imageInfoSchema), 'imageinfo')
    const settled = new Map(
      [...(query.normalized ?? []), ...(query.redirects ?? [])].map(
        ({ from, to }) => [from, to]
      )
    )
    const pages = new Map(query.pages.map((page) => [page.title, page]))

    for (const title of batch) {
      const normalised = settled.get(title) ?? title
      const page = pages.get(settled.get(normalised) ?? normalised)
      const info = page?.imageinfo?.[0]

      files.set(
        title,
        info === undefined
          ? 'missing on Commons'
          : commonsFileOf({ info, title: page?.title ?? title })
      )
    }
  }

  return files
}

const downloaded = async (file: CommonsFile): Promise<Buffer> => {
  await mkdir(CACHE_DIRECTORY, { recursive: true })

  const path = join(CACHE_DIRECTORY, shortHash(file.thumbUrl))

  try {
    return await readFile(path)
  } catch {
    for (let attempt = 1; ; attempt++) {
      await wait(DOWNLOAD_INTERVAL_MS)

      // A connection reset mid-body throws rather than answering a status,
      // and Commons resets often enough over a few hundred files to end a run.
      const outcome: { bytes: Buffer } | { failure: string } = await fetch(
        file.thumbUrl,
        {
          headers: { 'user-agent': USER_AGENT }
        }
      ).then(
        async (response) =>
          response.ok
            ? { bytes: Buffer.from(await response.arrayBuffer()) }
            : { failure: `answered ${response.status}` },
        (error: unknown) => ({ failure: String(error) })
      )

      if ('bytes' in outcome) {
        await writeFile(path, outcome.bytes)

        return outcome.bytes
      }

      if (attempt > DOWNLOAD_RETRIES) {
        throw new Error(`${file.title} ${outcome.failure}`)
      }

      await wait(RETRY_BACKOFF_MS * attempt)
    }
  }
}

const webpOf = async (
  source: Buffer
): Promise<{ bytes: Buffer; height: number; width: number }> => {
  const { data, info } = await sharp(source)
    .rotate()
    .resize({
      fit: 'inside',
      height: LONG_SIDE,
      width: LONG_SIDE,
      withoutEnlargement: true
    })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer({ resolveWithObject: true })

  return { bytes: data, height: info.height, width: info.width }
}

const foldedName = (name: string): string => normalizeAnswer(name)

/**
 * Whether a Wikidata item's labels name the row: an author may get a QID
 * wrong, and a wrong one would show somebody else's face. Either side may
 * hold the other — _Western honey bee_ for the row's _Honeybee_ is not the
 * same words, so a label is also matched against every name the row accepts.
 */
const labelsName = ({
  labels,
  row
}: {
  labels: readonly string[]
  row: FiveCluesRow
}): boolean => {
  const names = [
    row.name.en,
    row.name.fr,
    row.name.pt,
    ...row.accepted.en,
    ...row.accepted.fr
  ]
    .map(foldedName)
    .filter((name) => name.length > 0)

  return labels
    .map(foldedName)
    .some((label) =>
      names.some((name) => label.includes(name) || name.includes(label))
    )
}

const photographedFiveCluesRows = (): PhotographedRow[] =>
  Object.entries(PHOTOGRAPHED_FIVE_CLUES).flatMap(([subject, files]) =>
    files.flatMap((file) =>
      orStop(
        readJsonFile(join(QUESTIONS_DIRECTORY, file), fiveCluesBankSchema),
        file
      ).flatMap((row) =>
        row.wikidata !== null && row.clues.some(({ photo }) => photo)
          ? [
              {
                entity: `fiveclues-${subject}-${row.id}`,
                item: row.wikidata,
                row
              }
            ]
          : []
      )
    )
  )

const wikidataLabelsOf = async (
  entities: readonly string[]
): Promise<Map<string, string[]>> => {
  const query = `SELECT ?item ?label WHERE {
    VALUES ?item { ${entities.map((entity) => `wd:${entity}`).join(' ')} }
    ?item rdfs:label ?label.
    FILTER(LANG(?label) IN ("en", "fr", "pt", "mul"))
  }`
  const schema = sparqlBindingsSchema({
    item: bindingValue,
    label: bindingValue
  })
  const text = await cached(
    `picture-labels-${shortHash(query)}.json`,
    async () =>
      JSON.stringify(
        await withRetries(schema, async () =>
          fetch(SPARQL_URL, {
            body: new URLSearchParams({ query }),
            headers: {
              accept: 'application/sparql-results+json',
              'user-agent': USER_AGENT
            },
            method: 'POST'
          })
        )
      )
  )
  const labels = new Map<string, string[]>()

  for (const { item, label } of orStop(parseJson(text, schema), 'labels')
    .results.bindings) {
    const entity = entityIdOf(item.value)

    labels.set(entity, [...(labels.get(entity) ?? []), label.value])
  }

  return labels
}

const questionBankSchema = z.object({
  questions: z.array(
    z.object({
      answer: z.string(),
      category: z.string(),
      language: z.enum(['en', 'fr', 'pt'])
    })
  )
})

/** A Celebrities answer, and the wiki of the language it was written in. */
type CelebrityName = { entity: string; language: string; name: string }

const celebrityNames = (): CelebrityName[] =>
  orStop(
    readJsonFile(QUESTION_BANK_PATH, questionBankSchema),
    'question-bank.json'
  )
    .questions.filter(({ category }) => category === 'celebrities')
    .map(({ answer, language }) => ({
      entity: celebrityPictureEntity(answer),
      language,
      name: answer
    }))
    .filter(
      (name, index, all) =>
        all.findIndex(
          (other) =>
            other.entity === name.entity && other.language === name.language
        ) === index
    )

/**
 * The human each answer's own Wikipedia article is about, in the answer's
 * language: _Adele_ on the English one is the singer, _Prince_ is a
 * disambiguation page and no human at all. An answer whose two languages land
 * on two different people is left without a face rather than guessed.
 */
const celebrityItemsOf = async (
  names: readonly CelebrityName[]
): Promise<Map<string, string>> => {
  const found = new Map<string, Set<string>>()

  for (const batch of chunked({ items: [...names], size: 80 })) {
    const query = `SELECT ?name ?site ?item WHERE {
      VALUES (?name ?site) { ${batch.map(({ language, name }) => `(${JSON.stringify(name)}@${language} <https://${language}.wikipedia.org/>)`).join(' ')} }
      ?article schema:about ?item; schema:isPartOf ?site; schema:name ?name.
      ?item wdt:P31 wd:Q5.
    }`
    const schema = sparqlBindingsSchema({
      item: bindingValue,
      name: bindingValue,
      site: bindingValue
    })
    const text = await cached(
      `picture-celebrities-${shortHash(query)}.json`,
      async () =>
        JSON.stringify(
          await withRetries(schema, async () =>
            fetch(SPARQL_URL, {
              body: new URLSearchParams({ query }),
              headers: {
                accept: 'application/sparql-results+json',
                'user-agent': USER_AGENT
              },
              method: 'POST'
            })
          )
        )
    )

    for (const { item, name } of orStop(parseJson(text, schema), 'celebrities')
      .results.bindings) {
      const entity = celebrityPictureEntity(name.value)

      found.set(
        entity,
        new Set([...(found.get(entity) ?? []), entityIdOf(item.value)])
      )
    }
  }

  return new Map(
    [...found].flatMap(([entity, items]): [string, string][] => {
      const [item, ...others] = items

      return item !== undefined &&
        others.length === 0 &&
        !FACES_REFUSED_BY_EYE.has(entity)
        ? [[entity, item]]
        : []
    })
  )
}

const main = async () => {
  const quantities = orStop(
    readJsonFile(QUANTITY_BANK_PATH, quantityBankSchema),
    'quantity-bank.json'
  )
  const prices = orStop(
    readJsonFile(PRICE_BANK_PATH, priceBankSchema),
    'price-bank.json'
  )
  const photographed = [
    ...new Set(
      quantities
        .filter(
          (row) =>
            PHOTOGRAPHED_FAMILIES.has(row.family) && row.wellKnownIn.length > 0
        )
        .map((row) => row.entity)
    )
  ]
  const fiveCluesRows = photographedFiveCluesRows()
  const fiveCluesItems = [...new Set(fiveCluesRows.map(({ item }) => item))]
  const fiveCluesLabels = await wikidataLabelsOf(fiveCluesItems)
  const mislabelled = fiveCluesRows.filter(
    ({ item, row }) =>
      !labelsName({ labels: fiveCluesLabels.get(item) ?? [], row })
  )
  const namedRows = fiveCluesRows.filter((row) => !mislabelled.includes(row))
  const celebrities = celebrityNames()
  const celebrityItems = await celebrityItemsOf(celebrities)
  const wikidataImages = await wikidataImagesOf([
    ...photographed,
    ...fiveCluesItems
  ])
  const celebrityImages = await wikidataImagesOf([...celebrityItems.values()])
  const candidatesOf = new Map<string, string[]>([
    ...photographed.map((entity): [string, string[]] => [
      entity,
      wikidataImages.get(entity) ?? []
    ]),
    ...namedRows.map(({ entity, item }): [string, string[]] => [
      entity,
      wikidataImages.get(item) ?? []
    ]),
    ...[...celebrityItems].map(([entity, item]): [string, string[]] => [
      entity,
      celebrityImages.get(item) ?? []
    ]),
    ...prices.flatMap((row): [string, string[]][] =>
      row.image === undefined ? [] : [[row.entity, [row.image]]]
    )
  ])
  const files = await commonsFilesOf([...candidatesOf.values()].flat())
  const queried = new Set(photographed)
  const portrayed = new Set([
    ...namedRows.map(({ entity }) => entity),
    ...celebrityItems.keys()
  ])
  const verdictOf = ({
    entity,
    title
  }: {
    entity: string
    title: string
  }): CommonsFile | string => {
    const file = files.get(title) ?? 'never asked'

    if (REFUSED_BY_EYE.has(title)) {
      return 'refused by eye'
    }

    if (
      typeof file === 'object' &&
      ((queried.has(entity) && file.mime !== PHOTOGRAPH_MIME) ||
        (portrayed.has(entity) && !PORTRAIT_MIMES.has(file.mime)))
    ) {
      return `a ${file.mime}`
    }

    return file
  }
  const pictureOf = (entity: string): CommonsFile | undefined =>
    (candidatesOf.get(entity) ?? [])
      .map((title) => verdictOf({ entity, title }))
      .find((verdict): verdict is CommonsFile => typeof verdict !== 'string')
  const withoutPicture = photographed.filter(
    (entity) => pictureOf(entity) === undefined
  )
  const leadImages = await leadImagesOf(withoutPicture)

  for (const entity of withoutPicture) {
    candidatesOf.set(entity, [
      ...new Set([
        ...(candidatesOf.get(entity) ?? []),
        ...(leadImages.get(entity) ?? [])
      ])
    ])
  }

  for (const [title, file] of await commonsFilesOf(
    [...leadImages.values()].flat().filter((title) => !files.has(title))
  )) {
    files.set(title, file)
  }

  await rm(PICTURES_TARGET, { force: true, recursive: true })
  await mkdir(PICTURES_TARGET, { recursive: true })

  const rows: {
    entity: string
    file: string
    height: number
    width: number
  }[] = []
  const credits = new Map<
    string,
    {
      author: string
      licence: string
      licenceUrl: string
      page: string
      title: string
    }
  >()
  const refusals: string[] = []
  let shippedBytes = 0

  for (const [entity, titles] of [...candidatesOf.entries()].toSorted(
    ([one], [other]) => compareText(one, other)
  )) {
    const chosen = pictureOf(entity)

    if (chosen === undefined) {
      refusals.push(
        `${entity}: ${titles.length === 0 ? 'no image' : titles.map((title) => `${title} (${verdictOf({ entity, title })})`).join(', ')}`
      )
      continue
    }

    const picture = await webpOf(await downloaded(chosen)).catch(
      (error: unknown) =>
        error instanceof Error ? error.message : 'unreadable'
    )

    if (typeof picture === 'string') {
      refusals.push(`${entity}: ${chosen.title} (${picture})`)
      continue
    }
    const file = `${shortHash(picture.bytes)}.webp`

    if (!credits.has(file)) {
      await writeFile(join(PICTURES_TARGET, file), picture.bytes)
      shippedBytes += picture.bytes.length
    }

    rows.push({ entity, file, height: picture.height, width: picture.width })
    credits.set(file, {
      author: chosen.author,
      licence: chosen.licence,
      licenceUrl: chosen.licenceUrl,
      page: `${COMMONS_FILE_PAGE_URL}${encodeURIComponent(chosen.title.replaceAll(' ', '_')).replaceAll('%3A', ':')}`,
      title: chosen.title.replace(/^File:/, '').replace(/\.[a-z]+$/i, '')
    })
  }

  const creditLines = [...credits.values()]
    .filter(
      (credit, index, all) =>
        all.findIndex((other) => other.page === credit.page) === index
    )
    .toSorted((one, other) => compareText(one.title, other.title))

  await writeFile(
    PICTURE_BANK_PATH,
    `${JSON.stringify(rows, null, 2)}\n`,
    'utf8'
  )
  await writeFile(
    CREDITS_PATH,
    `${JSON.stringify(creditLines, null, 2)}\n`,
    'utf8'
  )

  for (const { item, row } of mislabelled) {
    console.info(
      `no picture for five clues ${row.id}: ${item} is labelled ${(fiveCluesLabels.get(item) ?? ['nothing']).join(' / ')}`
    )
  }

  for (const entity of new Set(celebrities.map(({ entity }) => entity))) {
    if (!celebrityItems.has(entity)) {
      console.info(
        `no picture for ${entity}: ${FACES_REFUSED_BY_EYE.has(entity) ? 'refused by eye' : 'no single human article'}`
      )
    }
  }

  for (const refusal of refusals) {
    console.info(`no picture for ${refusal}`)
  }

  console.info(
    `${rows.length} rows pictured of ${candidatesOf.size}, ${credits.size} files, ${(shippedBytes / 1024 / 1024).toFixed(1)} MiB`
  )
}

await main()
