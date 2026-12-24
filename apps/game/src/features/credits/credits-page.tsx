import { homePathFor } from '@/infrastructure/router/navigation'
import { Link } from '@/presentation/components/link'
import { Main } from '@/presentation/components/main'
import { TextLink } from '@/presentation/components/text-link'
import { PAGE_HEADS } from '@/presentation/head/document-head'
import { DocumentTitle } from '@/presentation/head/document-title'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'
import type { PlainTranslationKey } from '@/presentation/i18n/translation'
import {
  DEEZER_HREF,
  SOURCE_REPOSITORY_HREF
} from '@/presentation/site-credits'

import pictureCredits from './picture-credits.json' with { type: 'json' }

import './credits-page.sass'

/**
 * The licences the bundled banks are published under, which are not all the
 * same one — Mintaka asks for attribution and nothing more, and Vikidia is a
 * wiki that never moved off 3.0. Naming one for all of them would state the
 * wrong terms for two of the five, which is the one thing a credits page must
 * not do.
 */
const LICENCES = {
  ccBy4: {
    name: 'CC BY 4.0',
    url: 'https://creativecommons.org/licenses/by/4.0/'
  },
  ccBySa3: {
    name: 'CC BY-SA 3.0',
    url: 'https://creativecommons.org/licenses/by-sa/3.0/'
  },
  ccBySa4: {
    name: 'CC BY-SA 4.0',
    url: 'https://creativecommons.org/licenses/by-sa/4.0/'
  },
  gplLgplMpl: {
    name: 'GPL 2.0 / LGPL 2.1 / MPL 1.1',
    url: 'https://www.mozilla.org/MPL/1.1/'
  },
  isc: {
    name: 'ISC',
    url: 'https://opensource.org/license/isc-license-txt'
  },
  mit: {
    name: 'MIT',
    url: 'https://opensource.org/license/mit'
  },
  ofl: {
    name: 'SIL Open Font License 1.1',
    url: 'https://openfontlicense.org'
  },
  publicDomain: {
    nameKey: 'credits.licences.publicDomain',
    url: 'https://creativecommons.org/publicdomain/mark/1.0/'
  },
  scowl: {
    nameKey: 'credits.licences.scowl',
    url: 'http://wordlist.aspell.net/scowl-readme/'
  }
} as const satisfies Record<string, Licence>

/** A licence a proper name says in every language, or one whose name is a phrase each locale writes its own way. */
type Licence =
  | { name: string; url: string }
  | { nameKey: PlainTranslationKey; url: string }

type QuestionCredit = {
  author: string
  /**
   * What the ingestion did to this bank. CC BY-SA asks for an indication that
   * the material was modified, and it is the one item on that list owed
   * unconditionally — the rest is "retain what the licensor supplied". It is per
   * bank because the two were reshaped differently, and it is a key rather than
   * a sentence because it travels in this table.
   */
  changes: PlainTranslationKey
  licence: Licence
  source: string
  sourceUrl: string
}

/**
 * The credit for the bundled question banks. It lives on a page of its own
 * rather than in the menu because the licence's own list is longer than a
 * popover can hold without becoming the thing you read while trying to switch
 * language — and CC BY-SA 4.0 §3(a)(2) names the link as a reasonable way to
 * satisfy it.
 *
 * One entry per source rather than per language, because the French and
 * English halves are each written in their own language by people who never
 * met, and the Portuguese rows translated from them carry the credit of the
 * source they were translated from — said in its `changes`. All of them are named
 * whatever the room is playing: the credit is for the data that shipped, not
 * for the rows a given evening happened to draw.
 *
 * It mirrors the `attributions` header of `question-bank.json` and of the three
 * `word-bank-*.json`, which are the machine-readable copies that travel with
 * the data itself. They are separate because those files are the server's and
 * this is the app's; keep them in step.
 */
const QUESTION_CREDITS: QuestionCredit[] = [
  {
    author: 'Philippe Bresoux, François Vandergucht and Catherine De Smeytere',
    changes: 'credits.openquizzdb',
    licence: LICENCES.ccBySa4,
    source: 'OpenQuizzDB',
    sourceUrl: 'https://www.openquizzdb.org'
  },
  {
    author: 'jvonrad',
    changes: 'credits.polyfact',
    licence: LICENCES.ccBySa4,
    source: 'PolyFact',
    sourceUrl: 'https://huggingface.co/datasets/jvonrad/PolyFact'
  },
  {
    author: 'Amazon Science',
    changes: 'credits.mintaka',
    licence: LICENCES.ccBy4,
    source: 'Mintaka',
    sourceUrl: 'https://github.com/amazon-science/mintaka'
  },
  {
    author: 'Vikidia contributors',
    changes: 'credits.vikidia',
    licence: LICENCES.ccBySa3,
    source: 'Vikidia',
    sourceUrl: 'https://fr.vikidia.org/wiki/Vikidia:Quiz'
  },
  {
    author: 'OpenAI, translating MMLU by Hendrycks et al.',
    changes: 'credits.mmmlu',
    licence: LICENCES.mit,
    source: 'MMMLU',
    sourceUrl: 'https://huggingface.co/datasets/openai/MMMLU'
  },
  {
    author: 'PIXELTAIL GAMES LLC',
    changes: 'credits.opentdb',
    licence: LICENCES.ccBySa4,
    source: 'Open Trivia DB',
    sourceUrl: 'https://opentdb.com'
  },
  {
    author: 'Panayiotis Lipiridis',
    changes: 'credits.flagIcons',
    licence: LICENCES.mit,
    source: 'flag-icons',
    sourceUrl: 'https://github.com/lipis/flag-icons'
  },
  {
    author: 'Boris New, Christophe Pallier, Marc Brysbaert and Ludovic Ferrand',
    changes: 'credits.lexique',
    licence: LICENCES.ccBySa4,
    source: 'Lexique 3.83',
    sourceUrl: 'http://www.lexique.org'
  },
  {
    author: 'Alan Beale, M. Cooper and the ENABLE contributors',
    changes: 'credits.enable',
    licence: LICENCES.publicDomain,
    source: 'ENABLE',
    sourceUrl: 'https://github.com/dolph/dictionary'
  },
  {
    author: 'Kevin Atkinson',
    changes: 'credits.scowl',
    licence: LICENCES.scowl,
    source: 'SCOWL 2020.12.07',
    sourceUrl: 'http://wordlist.aspell.net'
  },
  {
    author:
      'José João de Almeida, Rui Vilela and Alberto Simões (Projecto Natura, Universidade do Minho)',
    changes: 'credits.natura',
    licence: LICENCES.gplLgplMpl,
    source: 'Hunspell pt_PT (LibreOffice)',
    sourceUrl: 'https://natura.di.uminho.pt'
  },
  {
    author: 'Hermit Dave, counting OpenSubtitles 2018',
    changes: 'credits.frequencyWords',
    licence: LICENCES.ccBySa4,
    source: 'FrequencyWords',
    sourceUrl: 'https://github.com/hermitdave/FrequencyWords'
  }
]

type OtherCredit = Omit<QuestionCredit, 'changes'>

/**
 * What ships beside the banks and asks for no more than its name: the two
 * typefaces under `public/fonts/`, each with its OFL text there, the icons,
 * and the map's outlines, which Natural Earth gives to the public domain and
 * world-atlas cuts into the shapes both apps bundle.
 */
const OTHER_CREDITS: OtherCredit[] = [
  {
    author: 'The Atkinson Hyperlegible Next Project Authors',
    licence: LICENCES.ofl,
    source: 'Atkinson Hyperlegible Next',
    sourceUrl: 'https://github.com/googlefonts/atkinson-hyperlegible-next'
  },
  {
    author: 'The Bricolage Grotesque Project Authors',
    licence: LICENCES.ofl,
    source: 'Bricolage Grotesque',
    sourceUrl: 'https://github.com/ateliertriay/bricolage'
  },
  {
    author:
      'Lucide Contributors, some icons derived from Feather by Cole Bemis',
    licence: LICENCES.isc,
    source: 'Lucide',
    sourceUrl: 'https://lucide.dev'
  },
  {
    author: 'Nathaniel Vaughn Kelso, Tom Patterson and contributors',
    licence: LICENCES.publicDomain,
    source: 'Natural Earth',
    sourceUrl: 'https://www.naturalearthdata.com'
  },
  {
    author: 'Mike Bostock',
    licence: LICENCES.isc,
    source: 'world-atlas',
    sourceUrl: 'https://github.com/topojson/world-atlas'
  }
]

/** Commons' own name for a file with no licence, which the reader's language says its own way. */
const COMMONS_PUBLIC_DOMAIN = 'Public domain'

/** Written into `dist/` by `build.license` in `vite.config.ts`: every bundled package, with its licence. */
const LIBRARY_LICENCES_HREF = '/licences.txt'

/** Written by hand in `public/`: the licences of the bundled data npm knows nothing of. */
const DATA_NOTICES_HREF = '/notices.txt'

const linkTo =
  (href: string) =>
  (children: string): React.ReactNode => (
    <TextLink href={href} target='_blank'>
      {children}
    </TextLink>
  )

export const CreditsPage: React.FC = () => {
  const { locale } = useI18n()
  const translate = useTranslate()

  return (
    <Main className='credits-page'>
      <DocumentTitle>{PAGE_HEADS[locale].credits.title}</DocumentTitle>
      <header>
        <h1>{translate('credits.title')}</h1>
      </header>

      <ul className='banks'>
        {QUESTION_CREDITS.map((credit) => (
          <li key={credit.source}>
            <p className='source'>
              <TextLink href={credit.sourceUrl} target='_blank'>
                {credit.source}
              </TextLink>
            </p>
            <p className='author'>{credit.author}</p>
            <p className='licence'>
              <TextLink href={credit.licence.url} target='_blank'>
                {'nameKey' in credit.licence
                  ? translate(credit.licence.nameKey)
                  : credit.licence.name}
              </TextLink>
            </p>

            <p className='what-changed'>{translate('credits.whatChanged')}</p>
            <p className='changes'>{translate(credit.changes)}</p>
          </li>
        ))}
      </ul>

      <section className='photographs'>
        <h2>{translate('credits.photographs')}</h2>
        <p className='changes'>{translate('credits.photographsChanges')}</p>

        <ul>
          {pictureCredits.map((credit) => (
            <li key={credit.page}>
              <TextLink href={credit.page} target='_blank'>
                {credit.title}
              </TextLink>
              <span className='author'>{credit.author}</span>
              <TextLink href={credit.licenceUrl} target='_blank'>
                {credit.licence === COMMONS_PUBLIC_DOMAIN
                  ? translate(LICENCES.publicDomain.nameKey)
                  : credit.licence}
              </TextLink>
            </li>
          ))}
        </ul>
      </section>

      <section className='others'>
        <h2>{translate('credits.others.heading')}</h2>

        <ul>
          {OTHER_CREDITS.map((credit) => (
            <li key={credit.source}>
              <TextLink href={credit.sourceUrl} target='_blank'>
                {credit.source}
              </TextLink>
              <span className='author'>{credit.author}</span>
              <TextLink href={credit.licence.url} target='_blank'>
                {'nameKey' in credit.licence
                  ? translate(credit.licence.nameKey)
                  : credit.licence.name}
              </TextLink>
            </li>
          ))}
        </ul>

        <p className='changes'>
          <RichText
            parts={translate.rich('credits.others.deezer', {
              deezer: linkTo(DEEZER_HREF)
            })}
          />
        </p>
        <p className='changes'>{translate('credits.others.ai')}</p>
        <p className='changes'>
          <RichText
            parts={translate.rich('credits.others.notices', {
              data: linkTo(DATA_NOTICES_HREF),
              libraries: linkTo(LIBRARY_LICENCES_HREF)
            })}
          />
        </p>
      </section>

      <p className='share-alike'>
        {translate('credits.shareAlike')}{' '}
        <TextLink href={SOURCE_REPOSITORY_HREF} target='_blank'>
          {SOURCE_REPOSITORY_HREF.replace('https://', '')}
        </TextLink>
      </p>

      <Link href={homePathFor(locale)} variant='outlined'>
        {translate('navigation.back')}
      </Link>
    </Main>
  )
}
