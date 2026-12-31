import type React from 'react'
import { useId, useState } from 'react'

import {
  ADMIN_FLAGS_CLEARED_MAX,
  type FlaggedContent,
  RUBRIC_CELL_MIN_ROUNDS
} from '@melee/protocol/admin'

import type { LedgerStats } from '@melee/core/ledger/stats'
import type { PlayedTable } from '@melee/core/ledger/tables'

import { clearAdminFlags } from '@/infrastructure/api/melee-api'
import { Button } from '@/presentation/components/button'
import { Select } from '@/presentation/components/select'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useLeavingRows } from '@/presentation/components/use-leaving-rows'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { type AdminFormat, useAdminFormat } from './admin-format'
import { useRubricName, useTierName } from './admin-names'
import { StatTip } from './stat-tip'

/** Under this share of its questions left, a bank is drawn as running out. */
const BANK_LOW = 0.2

const PICKED_QUESTIONS = 6

const TIERS = ['easy', 'medium', 'hard', null] as const

type Question = LedgerStats['byQuestion'][number]

const questionText = (question: Question): string =>
  question.caption ?? question.contentId

type OpenRound = (round: { roundId: string; tableId: string }) => void

/** What somebody asked to look at again, each line cleared on its own or all of them together. */
const FlaggedSheet: React.FC<{
  adminKey: string
  format: AdminFormat
  /** Opens a round somebody flagged, with its proposals and what each seat was paid. */
  onOpenRound: OpenRound
  /** Their flags are cleared on the server: the reading lets them go. */
  onUnflagged: (contents: readonly FlaggedContent[]) => void
  stats: LedgerStats
  /** The closed tables of the period, where the flagged rounds are found. */
  tables: readonly PlayedTable[]
}> = ({ adminKey, format, onOpenRound, onUnflagged, stats, tables }) => {
  const translate = useTranslate()
  const rubricName = useRubricName()
  const tierName = useTierName()
  const listId = useId()
  const [clearing, setClearing] = useState<readonly Question[]>([])
  const [hasFailed, setHasFailed] = useState(false)
  const flagged = stats.byQuestion.filter(({ flags }) => flags > 0)
  const drawn = useLeavingRows({
    exitAnimation: 'row-closes',
    rows: flagged.map((question) => ({
      id: `${question.game}-${question.contentId}`,
      question
    }))
  })
  const isEmpty = flagged.length === 0
  const hasSeveral = flagged.length > 1
  const severalCount = useLastShown(hasSeveral ? flagged.length : null)

  const flaggedRounds = tables.flatMap((table) =>
    table.rounds.filter(({ flags }) => flags > 0)
  )
  const roundsOf = ({ contentId, game }: Question) =>
    flaggedRounds.filter(
      (round) => round.contentId === contentId && round.game === game
    )

  const clear = async (questions: readonly Question[]) => {
    const contents = questions
      .slice(0, ADMIN_FLAGS_CLEARED_MAX)
      .map(({ contentId, game }) => ({ contentId, game }))

    setHasFailed(false)
    setClearing(questions)
    const cleared = await clearAdminFlags({ adminKey, contents })
    setClearing([])

    if (cleared.status === 'success') onUnflagged(contents)
    else setHasFailed(true)
  }

  return (
    <section className='admin-sheet flagged-sheet'>
      <header className='sheet-head'>
        <h2>{translate('admin.flagged.title')}</h2>
      </header>
      <div className='fold' data-open={isEmpty || undefined} inert={!isEmpty}>
        <div>
          <p className='admin-empty'>{translate('admin.flagged.empty')}</p>
        </div>
      </div>
      <ul className='flagged'>
        {drawn.rows.map(({ id, isArriving, isLeaving, question }) => (
          <li
            className='admin-slot'
            data-arriving={isArriving || undefined}
            data-leaving={isLeaving || undefined}
            inert={isLeaving}
            key={id}
            onAnimationEnd={isLeaving ? drawn.endExitOf(id) : undefined}
          >
            <span
              className='question'
              id={`${listId}-${encodeURIComponent(id)}`}
            >
              {questionText(question)}
            </span>
            <StatTip
              className='votes'
              tip={translate('admin.flagged.votesTip')}
            >
              {translate('admin.flagged.votes', { count: question.flags })}
            </StatTip>
            <span className='aside'>
              {[
                format.game(question.game),
                rubricName(question),
                question.tier === null ? null : tierName(question.tier),
                translate('admin.flagged.rounds', { count: question.rounds }),
                translate('admin.flagged.success', {
                  share: format.share(question.correct, question.answers)
                })
              ]
                .filter((fact) => fact !== null)
                .join(' · ')}
            </span>
            <span className='flagged-rounds'>
              {roundsOf(question).length === 0
                ? translate('admin.flagged.stillOpen')
                : roundsOf(question).map(({ endedAt, roundId, tableId }) => (
                    <Button
                      key={roundId}
                      onPress={() => {
                        onOpenRound({ roundId, tableId })
                      }}
                      size='small'
                      variant='underlined'
                    >
                      {translate('admin.flagged.open', {
                        day: format.day(endedAt),
                        time: format.clock(endedAt)
                      })}
                    </Button>
                  ))}
            </span>
            <Button
              aria-describedby={`${listId}-${encodeURIComponent(id)}`}
              isDisabled={clearing.length > 0 && !clearing.includes(question)}
              isPending={clearing.includes(question)}
              onPress={() => clear([question])}
              size='small'
              variant='outlined'
            >
              {translate('admin.flagged.clear', { count: 1 })}
            </Button>
          </li>
        ))}
      </ul>
      <div
        className='fold'
        data-open={hasSeveral || undefined}
        inert={!hasSeveral}
      >
        <div>
          <div className='flagged-foot'>
            <Button
              isPending={clearing.length > 0}
              onPress={() => clear(flagged)}
              size='small'
              variant='outlined'
            >
              {translate('admin.flagged.clear', { count: severalCount ?? 1 })}
            </Button>
          </div>
        </div>
      </div>
      <div
        className='fold'
        data-open={hasFailed || undefined}
        inert={!hasFailed}
      >
        <div>
          <p className='admin-empty' role='alert'>
            {translate('admin.flagged.clearFailed')}
          </p>
        </div>
      </div>
    </section>
  )
}

const RubricSheet: React.FC<{
  format: AdminFormat
  stats: LedgerStats
}> = ({ format, stats }) => {
  const translate = useTranslate()
  const rubricName = useRubricName()
  const tierName = useTierName()
  const games = [
    ...new Set(
      stats.byRubric
        .filter(({ rubric }) => rubric !== null)
        .map(({ game }) => game)
    )
  ]
  const [chosen, setChosen] = useState<string | null>(null)
  const game =
    chosen !== null && games.includes(chosen) ? chosen : (games[0] ?? null)
  const cells = stats.byRubric.filter(
    (cell) => cell.game === game && cell.rubric !== null
  )
  const rubrics = [...new Set(cells.map(({ rubric }) => rubric))]
  const tiers = TIERS.filter((tier) => cells.some((cell) => cell.tier === tier))

  return (
    <section className='admin-sheet'>
      <header className='sheet-head'>
        <h2>{translate('admin.rubrics.title')}</h2>
        {games.length > 1 && game !== null && (
          <Select
            className='sheet-select'
            label={translate('admin.rubrics.game')}
            onSelectionChange={(key) => {
              setChosen(String(key))
            }}
            options={games.map((id) => ({ id, label: format.game(id) }))}
            selectedKey={game}
          />
        )}
      </header>
      {cells.length === 0 ? (
        <p className='admin-empty'>{translate('admin.rubrics.empty')}</p>
      ) : (
        <table className='admin-table matrix'>
          <thead>
            <tr>
              <th scope='col'>{translate('admin.rubrics.rubric')}</th>
              {tiers.map((tier) => (
                <th className='cell-column' key={String(tier)} scope='col'>
                  {tierName(tier)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rubrics.map((rubric) => (
              <tr key={String(rubric)}>
                <th scope='row'>{rubricName({ game: game ?? '', rubric })}</th>
                {tiers.map((tier) => {
                  const cell = cells.find(
                    (each) => each.rubric === rubric && each.tier === tier
                  )

                  if (cell === undefined) {
                    return <td className='cell-column' key={String(tier)} />
                  }

                  const isThin = cell.rounds < RUBRIC_CELL_MIN_ROUNDS
                  const names = {
                    rubric: rubricName(cell),
                    tier: tierName(cell.tier)
                  }

                  return (
                    <td className='cell-column' key={String(tier)}>
                      <StatTip
                        className='cell'
                        tip={
                          isThin
                            ? translate('admin.rubrics.thinTip', {
                                ...names,
                                count: cell.rounds,
                                min: RUBRIC_CELL_MIN_ROUNDS
                              })
                            : translate('admin.rubrics.cellTip', {
                                ...names,
                                answers: cell.answers,
                                rounds: cell.rounds,
                                share: format.share(cell.correct, cell.answers)
                              })
                        }
                      >
                        <span data-thin={isThin || undefined}>
                          {isThin ? (
                            <small>{cell.rounds}</small>
                          ) : (
                            <>
                              <b>{format.share(cell.correct, cell.answers)}</b>
                              <small>{cell.rounds}</small>
                            </>
                          )}
                        </span>
                      </StatTip>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

const PicksSheet: React.FC<{
  stats: LedgerStats
}> = ({ stats }) => {
  const translate = useTranslate()
  const picked = stats.byQuestion
    .flatMap((question) =>
      question.picks === null ? [] : [{ ...question, picks: question.picks }]
    )
    .toSorted(
      (left, right) =>
        (right.picks.decoys[0] ?? 0) -
        right.picks.right -
        ((left.picks.decoys[0] ?? 0) - left.picks.right)
    )
    .slice(0, PICKED_QUESTIONS)

  return (
    <section className='admin-sheet'>
      <header className='sheet-head'>
        <h2>{translate('admin.picks.title')}</h2>
      </header>
      {picked.length === 0 ? (
        <p className='admin-empty'>{translate('admin.picks.empty')}</p>
      ) : (
        picked.map((question) => {
          const top = Math.max(
            1,
            question.picks.right,
            ...question.picks.decoys
          )
          const bars = [
            {
              label: translate('admin.picks.right'),
              mark: 'right',
              picks: question.picks.right
            },
            ...question.picks.decoys.map((picks, at) => ({
              label: translate('admin.picks.decoy', { n: at + 1 }),
              mark:
                picks > question.picks.right
                  ? 'over'
                  : picks === 0
                    ? 'never'
                    : 'decoy',
              picks
            }))
          ]

          return (
            <div
              className='picks'
              key={`${question.game}-${question.contentId}`}
            >
              <p className='question'>{questionText(question)}</p>
              {bars.map((bar) => (
                <StatTip
                  className='choice'
                  key={bar.label}
                  tip={translate(
                    bar.mark === 'over'
                      ? 'admin.picks.overTip'
                      : 'admin.picks.tip',
                    {
                      count: bar.picks,
                      label: bar.label
                    }
                  )}
                >
                  <span className='choice-label'>{bar.label}</span>
                  <span className='track' data-mark={bar.mark}>
                    <i style={{ inlineSize: `${(bar.picks / top) * 100}%` }} />
                  </span>
                  <span className='num'>{bar.picks}</span>
                </StatTip>
              ))}
            </div>
          )
        })
      )}
    </section>
  )
}

const BanksSheet: React.FC<{ stats: LedgerStats }> = ({ stats }) => {
  const translate = useTranslate()
  const rubricName = useRubricName()
  const banks = stats.banks
    .filter(({ size }) => size > 0)
    .toSorted(
      (left, right) => right.served / right.size - left.served / left.size
    )

  return (
    <section className='admin-sheet'>
      <header className='sheet-head'>
        <h2>
          <StatTip isLabel tip={translate('admin.banks.titleTip')}>
            {translate('admin.banks.title')}
          </StatTip>
        </h2>
      </header>
      {banks.map((bank) => {
        const left = Math.max(0, bank.size - bank.served)

        return (
          <StatTip
            className='bank'
            key={`${bank.game}-${bank.rubric}`}
            tip={translate('admin.banks.tip', {
              rubric: rubricName(bank),
              served: bank.served,
              size: bank.size
            })}
          >
            <span className='bank-top'>
              <span>{rubricName(bank)}</span>
              <span className='aside'>
                {translate('admin.banks.left', { left, size: bank.size })}
              </span>
            </span>
            <span
              className='track'
              data-low={left / bank.size < BANK_LOW || undefined}
            >
              <i
                style={{ inlineSize: `${(bank.served / bank.size) * 100}%` }}
              />
            </span>
          </StatTip>
        )
      })}
    </section>
  )
}

/** What the content asks of the room: what to look at again, how hard each rubric plays, and what the banks have left. */
export const ContentsView: React.FC<{
  adminKey: string
  onOpenRound: OpenRound
  onUnflagged: (contents: readonly FlaggedContent[]) => void
  stats: LedgerStats
  tables: readonly PlayedTable[]
}> = ({ adminKey, onOpenRound, onUnflagged, stats, tables }) => {
  const format = useAdminFormat()

  return (
    <div className='admin-stack'>
      <FlaggedSheet
        adminKey={adminKey}
        format={format}
        onOpenRound={onOpenRound}
        onUnflagged={onUnflagged}
        stats={stats}
        tables={tables}
      />
      <div className='admin-pair'>
        <RubricSheet format={format} stats={stats} />
        <div className='admin-stack'>
          <PicksSheet stats={stats} />
          <BanksSheet stats={stats} />
        </div>
      </div>
    </div>
  )
}
