import type React from 'react'

import type { AdminTableDetail } from '@melee/protocol/admin'

import type { PlayedTable } from '@melee/core/ledger/tables'

import { Button } from '@/presentation/components/button'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { StatementCell } from './activity-view'
import { useAdminFormat } from './admin-format'
import { useModeName, useRubricName, useTierName } from './admin-names'
import { GameName } from './game-name'
import { RoundPaySheet } from './round-pay'
import { Unreachable } from './unreachable'

type Round = PlayedTable['rounds'][number]

const STAKES = ['cash', 'square', 'duo'] as const

/** The same content played at the period's other tables, right answers against answers. */
const elsewhereOf = ({
  round,
  table,
  tables
}: {
  round: Round
  table: PlayedTable
  tables: readonly PlayedTable[]
}): { answers: number; correct: number; tables: number } => {
  const others = tables
    .filter((each) => each.tableId !== table.tableId)
    .map((each) =>
      each.rounds.filter(
        (other) =>
          round.contentId !== null &&
          other.contentId === round.contentId &&
          other.game === round.game &&
          !other.isDropped
      )
    )
    .filter((rounds) => rounds.length > 0)
  const rounds = others.flat()

  return {
    answers: rounds.reduce((sum, each) => sum + each.answers, 0),
    correct: rounds.reduce((sum, each) => sum + each.correct, 0),
    tables: others.length
  }
}

/**
 * One round as the ledger kept it: what was dealt, who answered and how
 * many were right, how the picks and the stakes split, what each seat — told
 * apart by its pawn, never its name — was paid and walked,
 * and the same content at the other tables of the period.
 */
export const RoundSheet: React.FC<{
  /** What the table's rounds paid, read as it was opened; `null` when the server was out of reach. */
  detail: AdminTableDetail | null
  onBack: () => void
  onBackToSessions: () => void
  onOpenRound: (roundId: string) => void
  /** Reads the detail again. */
  onRetry: () => void
  roundId: string
  table: PlayedTable
  tables: readonly PlayedTable[]
}> = ({
  detail,
  onBack,
  onBackToSessions,
  onOpenRound,
  onRetry,
  roundId,
  table,
  tables
}) => {
  const translate = useTranslate()
  const format = useAdminFormat()
  const modeName = useModeName()
  const rubricName = useRubricName()
  const tierName = useTierName()
  const index = table.rounds.findIndex((each) => each.roundId === roundId)
  const round = table.rounds[index]

  if (round === undefined) {
    return <p className='admin-empty'>{translate('admin.round.gone')}</p>
  }

  const pay = detail?.pays[round.roundId] ?? null
  const before = table.rounds[index - 1]
  const after = table.rounds[index + 1]
  const elsewhere = elsewhereOf({ round, table, tables })
  const picks = pay?.proposals ?? round.choiceCounts
  const mostPicked = Math.max(1, ...(picks?.counts ?? []))
  const roundName = (each: Round) =>
    each.label === null
      ? format.game(each.game)
      : `${format.game(each.game)}, ${each.label}`

  return (
    <>
      <nav aria-label={translate('admin.table.trail')} className='admin-trail'>
        <Button onPress={onBackToSessions} size='small' variant='underlined'>
          {translate('admin.nav.sessions')}
        </Button>
        <span aria-hidden>›</span>
        <Button onPress={onBack} size='small' variant='underlined'>
          {translate('admin.round.table', {
            time: format.clock(table.openedAt)
          })}
        </Button>
        <span aria-hidden>›</span>
        <span>
          {translate('admin.round.position', {
            count: table.rounds.length,
            n: index + 1,
            time: format.clock(round.endedAt)
          })}
        </span>
      </nav>
      <section className='admin-sheet round-head'>
        <p className='aside'>
          <GameName format={format} game={round.game} />
          {[
            round.rubric === null ? null : rubricName(round),
            round.tier === null ? null : tierName(round.tier),
            round.language
          ]
            .filter((part) => part !== null)
            .map((part) => ` · ${part}`)
            .join('')}
        </p>
        <h2>{round.label ?? translate('admin.round.noLabel')}</h2>
        <p className='facts'>
          <span className='pill'>{modeName(round.mode)}</span>
          {round.isDropped && (
            <span className='pill' data-ending='abandoned'>
              {translate('admin.round.dropped')}
            </span>
          )}
          <span className='pill' data-flagged={round.flags > 0 || undefined}>
            {round.flags === 0
              ? translate('admin.round.noFlags')
              : translate('admin.round.flags', { count: round.flags })}
          </span>
        </p>
      </section>
      <dl className='statement'>
        <StatementCell
          label={translate('admin.round.players')}
          tip={translate('admin.round.playersTip')}
        >
          <span className='figure'>{round.players}</span>
        </StatementCell>
        <StatementCell
          label={translate('admin.table.answered')}
          tip={translate('admin.round.answeredTip')}
        >
          <span className='figure'>{round.answers}</span>
        </StatementCell>
        <StatementCell
          label={translate('admin.table.correct')}
          tip={translate('admin.round.correctTip')}
        >
          <span className='figure'>{round.correct}</span>
          <span className='aside'>
            {format.share(round.correct, round.answers)}
          </span>
        </StatementCell>
        <StatementCell
          label={translate('admin.table.median')}
          tip={translate('admin.round.medianTip')}
        >
          <span className='figure'>{format.duration(round.medianMs)}</span>
        </StatementCell>
        <StatementCell
          label={translate('admin.round.elsewhere')}
          tip={translate('admin.round.elsewhereTip')}
        >
          <span className='figure'>
            {format.share(elsewhere.correct, elsewhere.answers)}
          </span>
          <span className='aside'>
            {translate('admin.round.elsewhereCount', {
              count: elsewhere.tables
            })}
          </span>
        </StatementCell>
      </dl>
      <div className='admin-pair'>
        {picks !== null && (
          <section className='admin-sheet picks'>
            <header className='sheet-head'>
              <h2>{translate('admin.round.picks')}</h2>
            </header>
            {picks.counts.map((count, pick) => (
              <div className='choice' key={pick}>
                <span className='choice-label'>
                  {pay?.proposals?.labels[pick] ??
                    (pick === picks.correct
                      ? translate('admin.picks.right')
                      : translate('admin.round.choice', { n: pick + 1 }))}
                </span>
                <span
                  className='track'
                  data-mark={pick === picks.correct ? 'right' : undefined}
                >
                  <i style={{ '--share': `${(count / mostPicked) * 100}%` }} />
                </span>
                <span className='num'>{count}</span>
              </div>
            ))}
            <p className='aside'>{translate('admin.round.picksNote')}</p>
          </section>
        )}
        <section className='admin-sheet'>
          <header className='sheet-head'>
            <h2>{translate('admin.round.details')}</h2>
          </header>
          <dl className='round-facts'>
            {round.mode === 'staked' && (
              <>
                <dt>{translate('admin.round.stakes')}</dt>
                <dd>
                  {round.stakeCounts === null
                    ? translate('admin.round.noStakes')
                    : STAKES.map((stake) =>
                        translate(`admin.round.stakeCounts.${stake}`, {
                          count: round.stakeCounts?.[stake] ?? 0
                        })
                      ).join(' · ')}
                </dd>
              </>
            )}
            <dt>{translate('admin.round.endedAt')}</dt>
            <dd>{format.clockSeconds(round.endedAt)}</dd>
            <dt>{translate('admin.round.contentId')}</dt>
            <dd>{round.contentId ?? '—'}</dd>
          </dl>
        </section>
      </div>
      {detail === null && <Unreachable onRetry={onRetry} />}
      {pay !== null && <RoundPaySheet pay={pay} />}
      <nav aria-label={translate('admin.round.steps')} className='round-steps'>
        {before === undefined ? (
          <span />
        ) : (
          <Button
            onPress={() => {
              onOpenRound(before.roundId)
            }}
            size='small'
            variant='underlined'
          >
            ‹ {roundName(before)}
          </Button>
        )}
        {after !== undefined && (
          <Button
            onPress={() => {
              onOpenRound(after.roundId)
            }}
            size='small'
            variant='underlined'
          >
            {roundName(after)} ›
          </Button>
        )}
      </nav>
    </>
  )
}
