import { adminReportPathFor } from '@melee/protocol/routes'

import { logger } from '@/infrastructure/logging/logger'

/** Which site the report was sent from, so which back office its link opens. */
export type Deployment = 'production' | 'staging'

/** Tells the owner a report was sent from the menu. Never throws: a mail that fails is logged, and the report still stands. */
export type BugReportMailer = (input: {
  /** The row the store kept, `null` when it could not keep one. */
  id: number | null
}) => Promise<void>

/** What the Worker's `send_email` binding takes, narrowed to what this mail uses. */
export type MailSender = {
  send: (message: {
    from: { email: string; name: string }
    headers?: Record<string, string>
    subject: string
    text: string
    to: string
  }) => Promise<unknown>
}

const SITE_ORIGINS: Record<Deployment, string> = {
  production: 'https://melee.adrienlcp.com',
  staging: 'https://staging.melee.adrienlcp.com'
}

/**
 * The mail's subject and body: the report's number and where to read it. The
 * inbox belongs to a third party, so nothing of the report itself goes there,
 * which the legal page promises.
 */
export const bugReportMail = ({
  deployment,
  id
}: {
  deployment: Deployment
  id: number | null
}): { subject: string; text: string } => ({
  subject: `${deployment === 'staging' ? '[staging] ' : ''}Bug report${id === null ? '' : ` ${id}`}`,
  text:
    id === null
      ? 'Not kept: the database refused the row, see Workers Logs.\n'
      : `${SITE_ORIGINS[deployment]}${adminReportPathFor(id)}\n`
})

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
  async ({ id }) => {
    try {
      await sender.send({
        from: { email: from, name: 'Melee' },
        to,
        ...bugReportMail({ deployment, id })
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
