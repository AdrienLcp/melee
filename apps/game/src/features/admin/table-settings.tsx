import type React from 'react'

import type { RoomSettings } from '@melee/protocol/room'

import { settingsSummary } from '@melee/core/room/settings-summary'

import { durationFigure } from '@/presentation/i18n/duration-figure'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { entrySettingsOf } from '@/presentation/i18n/line-up-entry-names'
import type { Translate } from '@/presentation/i18n/translation'

import type { AdminFormat } from './admin-format'
import { useModeName } from './admin-names'
import { GameName } from './game-name'
import { type MarkedWord, markedEntries, markedWords } from './settings-diff'

type SettingRow = { label: string; value: string }

const yesOrNo = ({
  isOn,
  translate
}: {
  isOn: boolean
  translate: Translate
}): string =>
  isOn ? translate('admin.past.yes') : translate('admin.table.settings.no')

/** What the table answers beside its games, each under the console's own label. */
const tableSettingRows = ({
  settings,
  translate
}: {
  settings: RoomSettings
  translate: Translate
}): SettingRow[] => {
  const roundCount = settingsSummary(settings).find(
    (part) => part.kind === 'roundCount'
  )
  const { board, teams } = settings
  const isLineUp = settings.lineUp.length > 1

  return [
    {
      label: translate('host.eveningEnd.label'),
      value:
        roundCount?.kind !== 'roundCount'
          ? ''
          : roundCount.isRace
            ? translate('host.eveningEnd.finishSummary')
            : roundCount.count === null
              ? translate('host.roundCount.openSummary')
              : translate('host.roundCount.summary', {
                  count: roundCount.count
                })
    },
    {
      label: translate('team.setting.label'),
      value:
        teams.kind === 'off'
          ? translate('team.summary.off')
          : translate(`team.summary.${teams.kind}`, { count: teams.count })
    },
    ...(teams.kind === 'off'
      ? []
      : [
          {
            label: translate('team.scoring.label'),
            value: translate(`team.scoring.${settings.teamScoring}`)
          }
        ]),
    {
      label: translate('board.setting.label'),
      value:
        board.kind === 'track'
          ? translate('board.summary', { length: board.length })
          : translate('board.setting.points')
    },
    ...(board.kind === 'track'
      ? [
          {
            label: translate('board.setting.catchUp.label'),
            value: yesOrNo({ isOn: board.catchUp, translate })
          }
        ]
      : []),
    {
      label: translate('host.speedBonus.label'),
      value: yesOrNo({ isOn: settings.paysForSpeed, translate })
    },
    {
      label: translate('host.familyFriendly.label'),
      value: yesOrNo({ isOn: settings.isFamilyFriendly, translate })
    },
    ...(isLineUp
      ? [
          {
            label: translate('host.evening.order.label'),
            value: settings.drawsEveryRound
              ? translate('host.evening.order.random')
              : translate('host.evening.order.balanced')
          },
          {
            label: translate('host.evening.pastThePlan.label'),
            value: settings.repeatsRunningOrder
              ? translate('host.evening.pastThePlan.repeat')
              : translate('host.evening.pastThePlan.draw')
          }
        ]
      : []),
    {
      label: translate('host.ready.hostAlone.label'),
      value: yesOrNo({ isOn: settings.hostOpensNextRound, translate })
    },
    {
      label: translate('chat.allows.label'),
      value: translate(`chat.allows.${settings.chat.allows}`)
    },
    ...(settings.chat.allows === 'nothing'
      ? []
      : [
          {
            label: `${translate('chat.allows.label')} · ${translate('chat.opens.label')}`,
            value: translate(`chat.opens.${settings.chat.opens}`)
          }
        ]),
    {
      label: translate('host.countdown'),
      value: durationFigure({ milliseconds: settings.countdownMs, translate })
    },
    {
      label: translate('host.autoAdvance'),
      value:
        settings.autoAdvanceMs === null
          ? translate('host.setup.summary.holdOpen')
          : durationFigure({ milliseconds: settings.autoAdvanceMs, translate })
    }
  ]
}

const Words: React.FC<{ words: readonly MarkedWord[] }> = ({ words }) => (
  <span className='setting-words'>
    {words.map(({ status, word }) =>
      status === 'dropped' ? (
        <del className='setting-word' key={`dropped-${word}`}>
          {word}
        </del>
      ) : (
        <span
          className='setting-word'
          data-changed={status === 'changed' || undefined}
          key={word}
        >
          {word}
        </span>
      )
    )}
  </span>
)

/**
 * Every setting the table closed on, the room's then each game's, and — when it
 * loaded a ready-made line-up — every one its host changed since, beside the
 * value it replaced, struck through.
 */
export const TableSettings: React.FC<{
  format: AdminFormat
  /** The ready-made line-up's settings as loaded, `null` when it loaded none. */
  loaded: RoomSettings | null
  settings: RoomSettings
}> = ({ format, loaded, settings }) => {
  const translate = useTranslate()
  const modeName = useModeName()
  const loadedRows =
    loaded === null ? null : tableSettingRows({ settings: loaded, translate })
  const wordsOf = (room: RoomSettings) =>
    room.lineUp.map((entry, at) => {
      const mode = room.lineUpModes[at] ?? null

      return {
        kind: entry.kind,
        mode: mode === null ? null : modeName(mode.kind),
        words: entrySettingsOf({ entry, translate })
      }
    })
  const entries = markedEntries({
    loaded: loaded === null ? null : wordsOf(loaded),
    played: wordsOf(settings)
  })

  return (
    <section className='admin-sheet table-settings'>
      <header className='sheet-head'>
        <h2>{translate('admin.table.settings.title')}</h2>
        {loaded !== null && (
          <p className='legend'>
            <span className='key' data-changed>
              {translate('admin.table.settings.changed')}
            </span>
            <span className='key' data-dropped>
              {translate('admin.table.settings.dropped')}
            </span>
          </p>
        )}
      </header>
      <dl className='setting-rows'>
        {tableSettingRows({ settings, translate }).map(({ label, value }) => {
          const before = loadedRows?.find((row) => row.label === label)

          return (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <Words
                  words={
                    loadedRows === null
                      ? [{ status: 'kept', word: value }]
                      : markedWords({
                          loaded: before === undefined ? [] : [before.value],
                          played: [value]
                        })
                  }
                />
              </dd>
            </div>
          )
        })}
      </dl>
      <ol className='entry-rows'>
        {entries.map((entry, at) => (
          <li data-status={entry.status} key={`${entry.kind}-${at}`}>
            <span className='entry-name'>
              <GameName format={format} game={entry.kind} />
              {entry.status !== 'kept' && (
                <span className='pill' data-status={entry.status}>
                  {translate(`admin.table.settings.${entry.status}`)}
                </span>
              )}
            </span>
            <Words words={entry.words} />
          </li>
        ))}
      </ol>
    </section>
  )
}
