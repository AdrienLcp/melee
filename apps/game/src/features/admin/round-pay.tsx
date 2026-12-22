import type React from 'react'

import type { RoundPay } from '@melee/protocol/admin'
import { POINT } from '@melee/protocol/scoring'

import { Pawn } from '@/presentation/components/pawn'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { useAdminFormat } from './admin-format'

type Award = RoundPay['seats'][number]['awards'][number]

/** A verdict's own measures, its kind left out: the ledger's data, shown as kept. */
const measuresOf = ({ kind: _kind, ...measures }: Award['verdict']): string =>
  JSON.stringify(measures)

const walkOf = ({
  caseBefore,
  cases
}: {
  caseBefore: number | null
  cases: number | null
}): string =>
  caseBefore === null || cases === null
    ? '—'
    : `+${cases} (${caseBefore} → ${caseBefore + cases})`

/**
 * What a round paid each seat, told apart by its pawn: the help it took, the
 * verdict's measures, the answer's points and the clock's, when it answered,
 * and how far its pawn walked — enough to check a score somebody doubts.
 */
export const RoundPaySheet: React.FC<{
  /** The round's pay as the ledger kept it at the reveal. */
  pay: RoundPay
}> = ({ pay }) => {
  const translate = useTranslate()
  const format = useAdminFormat()
  const onTrack = pay.board === 'track'
  // A round on points walks its pawns too, unseen, since a track may be laid
  // mid-game; a row kept before that carries no walk to print.
  const showsWalk = [...pay.seats, ...pay.teams].some(
    (pawn) => pawn.cases !== null
  )

  return (
    <section className='admin-sheet round-pay'>
      <header className='sheet-head'>
        <h2>{translate('admin.round.pay.title')}</h2>
      </header>
      <p className='aside'>
        {[
          pay.length === null
            ? translate(
                onTrack ? 'admin.round.pay.track' : 'admin.round.pay.points'
              )
            : translate('board.summary', { length: pay.length }),
          translate(
            pay.paysForSpeed
              ? 'admin.round.pay.clockOn'
              : 'admin.round.pay.clockOff'
          ),
          ...(pay.catchUp ? [translate('admin.round.pay.catchUp')] : []),
          format.duration(pay.durationMs)
        ].join(' · ')}
      </p>
      <table className='admin-table'>
        <thead>
          <tr>
            <th scope='col'>{translate('admin.round.pay.seat')}</th>
            <th scope='col'>{translate('admin.round.stakes')}</th>
            <th scope='col'>{translate('admin.round.pay.verdict')}</th>
            <th className='num' scope='col'>
              {translate('admin.round.pay.paid')}
            </th>
            <th className='num' scope='col'>
              {translate('admin.round.pay.after')}
            </th>
            {showsWalk && (
              <th className='num' scope='col'>
                {translate('admin.round.pay.cases')}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {pay.seats.map((seat) => (
            <tr key={`${seat.pawn.colour}-${seat.pawn.head}`}>
              <td>
                <Pawn colour={seat.pawn.colour} head={seat.pawn.head} />
                {seat.team !== null && <Pawn colour={seat.team} />}
              </td>
              <td>
                {seat.stake === null
                  ? '—'
                  : translate(`admin.round.stakeNames.${seat.stake}`)}
              </td>
              <td>
                {seat.awards.length === 0 ? (
                  translate('admin.round.pay.none')
                ) : (
                  <code>
                    {seat.awards
                      .map((award) => measuresOf(award.verdict))
                      .join(' ')}
                  </code>
                )}
              </td>
              <td className='num'>
                {seat.awards
                  .map(
                    (award) =>
                      `${format.count((award.points - award.speedBonus) / POINT)} +${format.count(award.speedBonus / POINT)}${award.isPerfect ? ' ★' : ''}`
                  )
                  .join(' · ') || '—'}
              </td>
              <td className='num'>
                {format.duration(seat.awards[0]?.scoredAfterMs ?? null)}
              </td>
              {showsWalk && <td className='num'>{walkOf(seat)}</td>}
            </tr>
          ))}
          {pay.teams.map((team) => (
            <tr key={`team-${team.colour}`}>
              <td>
                <Pawn colour={team.colour} />
              </td>
              <td colSpan={2}>{translate('admin.round.pay.team')}</td>
              <td className='num'>{format.count(team.points / POINT)}</td>
              <td />
              {showsWalk && <td className='num'>{walkOf(team)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <p className='aside'>{translate('admin.round.pay.note')}</p>
    </section>
  )
}
