import type React from 'react'
import { useState } from 'react'

import {
  type AdminStatsResponse,
  RUBRIC_CELL_MIN_ROUNDS
} from '@melee/protocol/admin'
import { questionCategorySchema } from '@melee/protocol/question'

import { Select } from '@/presentation/components/select'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { questionCategoryKey } from '@/presentation/i18n/translation'

import { type AdminFormat, useAdminFormat } from './admin-format'
import { StatTip } from './stat-tip'

/** Under this share of its questions left, a bank is drawn as running out. */
const BANK_LOW = 0.2

const PICKED_QUESTIONS = 6

const TIERS = ['easy', 'medium', 'hard', null] as const

type Question = AdminStatsResponse['byQuestion'][number]

const useRubricName = () => {
  const translate = useTranslate()

  return ({
    game,
    rubric
  }: {
    game: string
    rubric: string | null
  }): string => {
    const category = questionCategorySchema.safeParse(rubric)

    if (game === 'quiz' && category.success) {
      return translate(questionCategoryKey(category.data))
    }

    return rubric ?? '—'
  }
}

const useTierName = () => {
  const translate = useTranslate()

  return (tier: string | null): string =>
    tier === 'easy' || tier === 'medium' || tier === 'hard'
      ? translate(`admin.tier.${tier}`)
      : translate('admin.tier.none')
}

const questionText = (format: AdminFormat, question: Question): string =>
  question.label === null
    ? (question.caption ?? question.contentId)
    : `${format.text(question.label.prompt)} — ${format.text(question.label.answer)}`

const FlaggedSheet: React.FC<{
  format: AdminFormat
  stats: AdminStatsResponse
}> = ({ format, stats }) => {
  const translate = useTranslate()
  const rubricName = useRubricName()
  const tierName = useTierName()
  const flagged = stats.byQuestion.filter(({ flags }) => flags > 0)

  return (
    <section className='admin-sheet'>
      <header className='sheet-head'>
        <h2>{translate('admin.flagged.title')}</h2>
      </header>
      {flagged.length === 0 ? (
        <p className='admin-empty'>{translate('admin.flagged.empty')}</p>
      ) : (
        <ul className='flagged'>
          {flagged.map((question) => (
            <li key={`${question.game}-${question.contentId}`}>
              <span className='question'>{questionText(format, question)}</span>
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
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const RubricSheet: React.FC<{
  format: AdminFormat
  stats: AdminStatsResponse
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
  format: AdminFormat
  stats: AdminStatsResponse
}> = ({ format, stats }) => {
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
              <p className='question'>{questionText(format, question)}</p>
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

const BanksSheet: React.FC<{ stats: AdminStatsResponse }> = ({ stats }) => {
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
export const ContentsView: React.FC<{ stats: AdminStatsResponse }> = ({
  stats
}) => {
  const format = useAdminFormat()

  return (
    <div className='admin-stack'>
      <FlaggedSheet format={format} stats={stats} />
      <div className='admin-pair'>
        <RubricSheet format={format} stats={stats} />
        <div className='admin-stack'>
          <PicksSheet format={format} stats={stats} />
          <BanksSheet stats={stats} />
        </div>
      </div>
    </div>
  )
}
