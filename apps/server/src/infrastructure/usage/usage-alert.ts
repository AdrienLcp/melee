import { utcDayOf } from '@/infrastructure/dates'
import { logger } from '@/infrastructure/logging/logger'
import type { MailSender } from '@/infrastructure/reports/bug-report-mail'
import {
  type Ceiling,
  CEILINGS,
  type Spending
} from '@/infrastructure/usage/cloudflare-usage'

/** The Cron Trigger of `cloudflare.config.ts` that runs the check, production's alone. */
export const USAGE_CHECK_CRON = '47 * * * *'

/** The shares of a ceiling that mail the owner, in percent. */
const ALERT_SHARES = [50, 80]

/** What was already mailed on a UTC day, so each alert comes once. */
export type ToldAlerts = {
  keep: (input: { alerts: string[]; day: string }) => Promise<void>
  on: (day: string) => Promise<string[]>
}

const CEILING_NAMES = Object.keys(CEILINGS).filter(
  (name): name is Ceiling => name in CEILINGS
)

const FIRST_FAILURE = 'check failed'
const SECOND_FAILURE = 'check failed again'

/**
 * Mails the owner as today's spending passes a share of a daily ceiling, once
 * per ceiling, share and day. A check that fails throws, and mails on its
 * second failure of the day: one refusal by Cloudflare is not worth a phone
 * ringing, a dead token is.
 */
export const checkUsageWith =
  ({
    from,
    readSpendings,
    sender,
    to,
    told
  }: {
    from: string
    readSpendings: (since: string) => Promise<Spending[]>
    sender: MailSender
    to: string
    told: ToldAlerts
  }) =>
  async ({ now }: { now: number }): Promise<void> => {
    const day = utcDayOf(now)
    const alreadyTold = await told.on(day)
    const mail = (message: { subject: string; text: string }) =>
      sender.send({
        from: { email: from, name: 'Melee' },
        headers: { Importance: 'high' },
        to,
        ...message
      })

    const spendings = await readSpendings(day).catch(async (error: unknown) => {
      if (!alreadyTold.includes(FIRST_FAILURE)) {
        await told.keep({ alerts: [FIRST_FAILURE], day })
      } else if (!alreadyTold.includes(SECOND_FAILURE)) {
        await mail({
          subject: 'Limites Cloudflare : la vérification est en panne',
          text: "Melee n'arrive plus à lire ce que le compte Cloudflare a dépensé aujourd'hui : aucune alerte ne viendra avant une limite. Le plus souvent, le jeton CLOUDFLARE_ANALYTICS_TOKEN a expiré ou manque (docs/operations/secrets.md).\n"
        })
        await told.keep({ alerts: [SECOND_FAILURE], day })
      }
      throw error
    })

    const shares = CEILING_NAMES.map((ceiling) => {
      const spent = spendings
        .filter((spending) => spending.ceiling === ceiling)
        .filter(({ date }) => date === day)
        .reduce((total, { amount }) => total + amount, 0)

      return { ceiling, percent: (spent / CEILINGS[ceiling].perDay) * 100 }
    })

    logger.info('Read the Cloudflare usage of the day', {
      busiestPercent: Math.round(
        Math.max(...shares.map(({ percent }) => percent))
      )
    })

    const passed = shares
      .toSorted((one, other) => other.percent - one.percent)
      .map(({ ceiling, percent }) => ({
        alerts: ALERT_SHARES.filter((share) => percent >= share)
          .map((share) => `${ceiling} ${share}`)
          .filter((alert) => !alreadyTold.includes(alert)),
        line: `${CEILINGS[ceiling].mailed} à ${Math.round(percent)} %`
      }))
      .filter(({ alerts }) => alerts.length > 0)

    if (passed.length === 0) return

    const lines = passed.map(({ line }) => line)

    // Mailed before it is kept: a refused mail is tried again an hour later.
    await mail({
      subject: `Limite Cloudflare bientôt atteinte : ${lines.join(', ')}`,
      text: `Aujourd'hui, sur la limite gratuite du jour :\n\n${lines.map((line) => `- ${line}`).join('\n')}\n\nÀ 100 %, les parties en cours s'arrêtent jusqu'à minuit UTC. Le détail par projet : pnpm usage\n`
    })
    await told.keep({ alerts: passed.flatMap(({ alerts }) => alerts), day })
  }
