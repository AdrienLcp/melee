import type React from 'react'
import { useId } from 'react'

import { homePathFor } from '@/infrastructure/router/navigation'
import { ADMIN_KEY_KEY } from '@/infrastructure/storage/admin-key-storage'
import { ANALYTICS_OPT_OUT_KEY } from '@/infrastructure/storage/analytics-opt-out-storage'
import { CONSOLE_ID_KEY } from '@/infrastructure/storage/console-id-storage'
import { OWN_DEVICE_KEY } from '@/infrastructure/storage/own-device-storage'
import { OWN_LINES_KEYS } from '@/infrastructure/storage/own-lines-storage'
import { OWN_SOUND_KEY } from '@/infrastructure/storage/own-sound-storage'
import {
  HOST_SETUP_KEY,
  LOCALE_KEY,
  NICKNAME_KEY,
  OWN_LINE_UPS_HEIGHT_KEY,
  PANEL_FOLDED_KEY,
  PAWN_KEY,
  RECENT_TABLES_KEY,
  SAVED_EVENINGS_KEY,
  SHELF_CHANGES_KEY,
  VOLUME_KEY
} from '@/infrastructure/storage/preferences-storage'
import { PREPARED_KEYS_KEY } from '@/infrastructure/storage/prepared-keys-storage'
import { RECENT_CONTENT_KEY } from '@/infrastructure/storage/recent-content-storage'
import {
  HOST_TOKENS_KEY,
  SEATS_KEY
} from '@/infrastructure/storage/session-storage'
import { STALE_BUILD_RELOAD_KEY } from '@/infrastructure/storage/stale-build-storage'
import { WALL_KEYS_KEY } from '@/infrastructure/storage/wall-key-storage'
import { WALL_SESSIONS_KEY } from '@/infrastructure/storage/wall-session-storage'
import { Link } from '@/presentation/components/link'
import { Main } from '@/presentation/components/main'
import { TextLink } from '@/presentation/components/text-link'
import { PAGE_HEADS } from '@/presentation/head/document-head'
import { DocumentTitle } from '@/presentation/head/document-title'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'
import type { PlainTranslationKey } from '@/presentation/i18n/translation'
import { THEME_STORAGE_KEY } from '@/presentation/theme/theme-store'

import {
  CNIL_COMPLAINT_HREF,
  DEEZER_PRIVACY_HREF,
  GOOGLE_TRANSFERS_HREF,
  HOST,
  MEASUREMENT_RETENTION_MONTHS,
  PUBLISHER
} from './legal-details'
import { MeasurementSwitch } from './measurement-switch'

import './legal-page.sass'

type StoredKey = {
  key: string
  what: PlainTranslationKey
}

/** Every key this site writes to the browser's `localStorage`, in the order a visitor meets them. */
const LOCAL_KEYS: StoredKey[] = [
  { key: THEME_STORAGE_KEY, what: 'legal.storage.theme' },
  { key: LOCALE_KEY, what: 'legal.storage.locale' },
  { key: NICKNAME_KEY, what: 'legal.storage.nickname' },
  { key: PAWN_KEY, what: 'legal.storage.pawn' },
  { key: SEATS_KEY, what: 'legal.storage.seats' },
  { key: HOST_TOKENS_KEY, what: 'legal.storage.hostTokens' },
  { key: WALL_KEYS_KEY, what: 'legal.storage.wallKeys' },
  { key: HOST_SETUP_KEY, what: 'legal.storage.hostSetup' },
  { key: SHELF_CHANGES_KEY, what: 'legal.storage.shelfChanges' },
  { key: SAVED_EVENINGS_KEY, what: 'legal.storage.savedEvenings' },
  { key: RECENT_TABLES_KEY, what: 'legal.storage.recentTables' },
  { key: RECENT_CONTENT_KEY, what: 'legal.storage.recentContent' },
  { key: CONSOLE_ID_KEY, what: 'legal.storage.consoleId' },
  { key: OWN_LINE_UPS_HEIGHT_KEY, what: 'legal.storage.ownLineUpsHeight' },
  { key: OWN_LINES_KEYS.challenge, what: 'legal.storage.challengeLines' },
  { key: OWN_LINES_KEYS.mostlikely, what: 'legal.storage.mostlikelyLines' },
  { key: OWN_LINES_KEYS.thinkalike, what: 'legal.storage.thinkalikeLines' },
  { key: OWN_SOUND_KEY, what: 'legal.storage.ownSound' },
  { key: VOLUME_KEY, what: 'legal.storage.volume' },
  { key: PANEL_FOLDED_KEY, what: 'legal.storage.panelFolded' },
  { key: ANALYTICS_OPT_OUT_KEY, what: 'legal.storage.analyticsOptOut' },
  { key: OWN_DEVICE_KEY, what: 'legal.storage.ownDevice' },
  { key: ADMIN_KEY_KEY, what: 'legal.storage.adminKey' }
]

/** The keys kept in `sessionStorage`, which the tab drops when it closes. */
const SESSION_KEYS: StoredKey[] = [
  { key: PREPARED_KEYS_KEY, what: 'legal.storage.slateKeys' },
  { key: WALL_SESSIONS_KEY, what: 'legal.storage.wallSessions' },
  { key: STALE_BUILD_RELOAD_KEY, what: 'legal.storage.staleBuild' }
]

type LegalSectionProps = {
  children: React.ReactNode
  heading: string
}

/** What a rich message's tag renders: its words, as a link out of the site. */
const linkTo =
  (href: string) =>
  (children: string): React.ReactNode => (
    <TextLink href={href} target='_blank'>
      {children}
    </TextLink>
  )

const LegalSection: React.FC<LegalSectionProps> = ({ children, heading }) => {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className='legal-section'>
      <h2 id={headingId}>{heading}</h2>
      {children}
    </section>
  )
}

const StoredKeys: React.FC<{ keys: StoredKey[] }> = ({ keys }) => {
  const translate = useTranslate()

  return (
    <dl className='stored-keys'>
      {keys.map(({ key, what }) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{translate(what)}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * The French LCEN's legal notice and the privacy policy, on one page the menu
 * links to from every screen. What it says is what the code does: the stored
 * keys are read off the storage modules, so a key renamed there is renamed
 * here.
 */
export const LegalPage: React.FC = () => {
  const { locale } = useI18n()
  const translate = useTranslate()
  const contactLink = linkTo(PUBLISHER.contactHrefFor[locale])

  return (
    <Main className='legal-page'>
      <DocumentTitle>{PAGE_HEADS[locale].legal.title}</DocumentTitle>
      <header>
        <h1>{translate('legal.title')}</h1>
        <p className='intro'>{translate('legal.intro')}</p>
      </header>

      <LegalSection heading={translate('legal.publisher.heading')}>
        <p>
          <RichText
            parts={translate.rich('legal.publisher.body', {
              contact: contactLink,
              name: PUBLISHER.name
            })}
          />
        </p>
        <p>{translate('legal.publisher.address')}</p>
      </LegalSection>

      <LegalSection heading={translate('legal.host.heading')}>
        <p>{translate('legal.host.body')}</p>
        <address>
          {[HOST.name, ...HOST.addressLines].map((line) => (
            <span key={line}>{line}</span>
          ))}
        </address>
        <p>{translate('legal.host.location')}</p>
      </LegalSection>

      <LegalSection heading={translate('legal.storage.heading')}>
        <p>{translate('legal.storage.device')}</p>
        <StoredKeys keys={LOCAL_KEYS} />
        <p>{translate('legal.storage.session')}</p>
        <StoredKeys keys={SESSION_KEYS} />
        <p>{translate('legal.storage.server')}</p>
        <p>{translate('legal.storage.chat')}</p>
        <p>{translate('legal.storage.logs')}</p>
        <p>{translate('legal.storage.errorReports')}</p>
        <p>{translate('legal.storage.bugReports')}</p>
        <p>{translate('legal.storage.rounds')}</p>
        <p>{translate('legal.storage.history')}</p>
      </LegalSection>

      <LegalSection heading={translate('legal.thirdParties.heading')}>
        <p>{translate('legal.thirdParties.cloudflare')}</p>
        <p>{translate('legal.thirdParties.assistant')}</p>
        <p>
          <RichText
            parts={translate.rich('legal.thirdParties.deezer', {
              policy: linkTo(DEEZER_PRIVACY_HREF)
            })}
          />
        </p>
        <p>
          <RichText
            parts={translate.rich('legal.thirdParties.google', {
              policy: linkTo(GOOGLE_TRANSFERS_HREF)
            })}
          />
        </p>
        <p>{translate('legal.thirdParties.nobodyElse')}</p>
      </LegalSection>

      <LegalSection heading={translate('legal.measurement.heading')}>
        <p>{translate('legal.measurement.body')}</p>
        <p>
          {translate('legal.measurement.retention', {
            months: MEASUREMENT_RETENTION_MONTHS
          })}
        </p>
        <p>{translate('legal.measurement.exemption')}</p>
        <MeasurementSwitch />
      </LegalSection>

      <LegalSection heading={translate('legal.rights.heading')}>
        <p>{translate('legal.rights.bases')}</p>
        <p>
          <RichText
            parts={translate.rich('legal.rights.body', {
              contact: contactLink
            })}
          />
        </p>
        <p>
          <RichText
            parts={translate.rich('legal.rights.complaint', {
              authority: linkTo(CNIL_COMPLAINT_HREF)
            })}
          />
        </p>
        <p>
          <RichText
            parts={translate.rich('legal.rights.content', {
              contact: contactLink
            })}
          />
        </p>
      </LegalSection>

      <Link href={homePathFor(locale)} variant='outlined'>
        {translate('navigation.back')}
      </Link>
    </Main>
  )
}
