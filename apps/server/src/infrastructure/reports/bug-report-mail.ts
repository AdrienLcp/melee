import type { BugReport } from '@melee/protocol/http'

import { logger } from '@/infrastructure/logging/logger'

/** Which database `pnpm reports` reads the report back from: production unless told otherwise. */
export type Deployment = 'production' | 'staging'

/** Tells the owner a report was sent from the menu. Never throws: a mail that fails is logged, and the report still stands. */
export type BugReportMailer = (input: {
  /** The row the store kept, `null` when it could not keep one. */
  id: number | null
  report: BugReport
}) => Promise<void>

/** What the Worker's `send_email` binding takes, narrowed to what this mail uses. */
export type MailSender = {
  send: (message: {
    from: { email: string; name: string }
    subject: string
    text: string
    to: string
  }) => Promise<unknown>
}

const NONE = '—'

/**
 * The mail's subject and body: enough to sort a report without opening the
 * database, and nothing the legal page does not promise. The note is what the
 * person chose to send; the `view`, the settings, the event trail and every
 * nickname they hold stay in the database, read with the command it prints.
 */
export const bugReportMail = ({
  deployment,
  id,
  report
}: {
  deployment: Deployment
  id: number | null
  report: BugReport
}): { subject: string; text: string } => {
  const where = report.roomCode === null ? 'no room' : report.roomCode
  const command =
    id === null
      ? 'not kept: the database refused the row, see Workers Logs'
      : `pnpm reports show ${id}${deployment === 'staging' ? ' --env staging' : ''}`
  const browser = `${report.browser.name} ${report.browser.version} on ${report.browser.system}`

  return {
    subject: `${deployment === 'staging' ? '[staging] ' : ''}Bug report: ${report.role}, ${report.game ?? 'no game'}, ${where}`,
    text: [
      report.note === '' ? '(no note)' : report.note,
      '',
      `Role:     ${report.role}`,
      `Game:     ${report.game ?? NONE}`,
      `Phase:    ${report.phase ?? NONE}`,
      `Browser:  ${browser}${report.inAppBrowser === null ? '' : ` (inside ${report.inAppBrowser})`}`,
      `Room:     ${report.roomCode ?? NONE}`,
      `Report:   ${id ?? NONE}`,
      `Build:    ${report.build}`,
      '',
      command,
      ''
    ].join('\n')
  }
}

export const mailBugReportsWith =
  ({
    deployment,
    from,
    sender,
    to
  }: {
    deployment: Deployment
    /** An address on the domain whose Email Routing is on. */
    from: string
    sender: MailSender
    /** The verified destination the binding is restricted to. */
    to: string
  }): BugReportMailer =>
  async ({ id, report }) => {
    try {
      await sender.send({
        from: { email: from, name: 'Melee' },
        to,
        ...bugReportMail({ deployment, id, report })
      })
    } catch (error) {
      logger.error('Could not mail a bug report', {
        id,
        reason: error instanceof Error ? error.message : String(error)
      })
    }
  }

/** Where no mail is configured: the Node suites, and any runtime without the binding. */
export const mailNoBugReports: BugReportMailer = async () => {}
