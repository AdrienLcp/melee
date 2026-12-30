import { useMediaQuery } from '@adrienlcp/browser/react'
import type React from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Button as AriaButton,
  DropIndicator,
  FileTrigger,
  GridList,
  Input,
  TextField,
  useDragAndDrop
} from 'react-aria-components'
import { flushSync } from 'react-dom'

import { MAX_PLAYERS_PER_ROOM } from '@melee/protocol/room'

import { orderDealsOf } from '@melee/core/room/line-up-deals'
import {
  gameOfEntry,
  type ReadyMadeLineUp,
  savedEveningOfReadyMade
} from '@melee/core/room/ready-made-line-ups'
import {
  canRepeatTheOrder,
  repeatsTheOrder
} from '@melee/core/room/running-order'
import { isSameName, type SavedEvening } from '@melee/core/room/saved-evening'
import { cardOf } from '@melee/core/room/shelf-cards'

import { BoardSetup } from '@/features/host/board-setup'
import { TeamsSetup } from '@/features/host/teams-setup'
import { useEveningFragment } from '@/features/host/use-evening-fragment'
import { useHostImport } from '@/features/host/use-host-import'
import { useSavedEvenings } from '@/features/host/use-saved-evenings'
import { useTableSummary } from '@/features/host/use-settings-summary'
import { keyedRepeats } from '@/helpers/keyed-repeats'
import { moveLayout, saveTextFile } from '@/infrastructure/browser'
import {
  composePathFor,
  eveningUrlFor,
  newTablePathForEvening,
  useEditedEveningName,
  usePageNavigation
} from '@/infrastructure/router/navigation'
import { hostExportText } from '@/infrastructure/storage/host-export-file'
import { Button } from '@/presentation/components/button'
import { CopyButton } from '@/presentation/components/copy-button'
import { Disclosure } from '@/presentation/components/disclosure'
import {
  ArrowIcon,
  CheckIcon,
  ExportIcon,
  GameIcon,
  ImportIcon,
  PlusIcon,
  RenameIcon,
  SavedIcon,
  TableRulesIcon
} from '@/presentation/components/icons'
import { LineUpColourPress } from '@/presentation/components/line-up-colour-press'
import { Main } from '@/presentation/components/main'
import { SegmentedControl } from '@/presentation/components/segmented-control'
import { Switch } from '@/presentation/components/switch'
import { usePointerReorder } from '@/presentation/components/use-pointer-reorder'
import { useRowsTravel } from '@/presentation/components/use-rows-travel'
import { DocumentTitle } from '@/presentation/head/document-title'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import { useLineUpEntrySummaries } from '@/presentation/i18n/line-up-entry-names'
import { answerModeLabelKey } from '@/presentation/i18n/translation'
import {
  BROAD_SCREEN_QUERY,
  WIDE_SCREEN_QUERY
} from '@/presentation/styles/wide-screen'
import { useOfferedReadyMadeLineUps } from '@/presentation/use-offered-ready-made-line-ups'

import { ComposedCard, ComposedCardSettings } from './composed-card'
import { ShelfSheet } from './shelf-sheet'
import { useComposition } from './use-composition'

import './compose-evening-page.sass'

/** How long the ticket takes to tear away before the table opens. */
const TEAR_MS = 420

/** What the middle column shows when the table's settings are chosen there rather than a card. */
const TABLE_ID = 'table'

/** Past this many rounds a start's strip shows each game once: thinner bands no longer read. */
const STRIP_MOST_ROUNDS = 12

/**
 * The rows of a saved evening, in the colours of their games, for a start's
 * strip — each game once, for an evening too long to draw round by round.
 */
const spinesOf = (evening: SavedEvening): string[] => {
  const rounds = roundSpinesOf(evening)

  return rounds.length > STRIP_MOST_ROUNDS ? [...new Set(rounds)] : rounds
}

const roundSpinesOf = (evening: SavedEvening): string[] =>
  (evening.runningOrder.length > 0
    ? evening.runningOrder.flatMap((row) =>
        row === null || evening.lineUp[row] === undefined
          ? []
          : [evening.lineUp[row]]
      )
    : evening.lineUp
  ).map((entry) => cardOf(gameOfEntry(entry)))

type StartProps = {
  evening: SavedEvening
  /** The ready-made line-up it is, whose lid colour it wears; `null` for the host's own. */
  lid: ReadyMadeLineUp['id'] | null
  name: string
  onPress: () => void
}

const Start: React.FC<StartProps> = ({ evening, lid, name, onPress }) => (
  <Button
    className='start'
    data-lid={lid ?? undefined}
    data-own={lid === null || undefined}
    onPress={onPress}
    variant='outlined'
  >
    <span className='start-name'>{name}</span>
    <span aria-hidden='true' className='start-spines'>
      {keyedRepeats(spinesOf(evening)).map(({ key, value }) => (
        <span key={key} style={{ '--spine': `var(--spine-${value})` }} />
      ))}
    </span>
  </Button>
)

/**
 * An evening composed before any room exists, on one paper ticket: its edge
 * the whole evening, a band per round; its cards the line-up, whose order is
 * the running order and whose passes repeat it; the table's own settings
 * folded under them. Saving keeps it among the host's evenings, and
 * playing keeps it too, tears the ticket away and opens its table.
 *
 * An empty ticket starts from an evening already made — the host's own, which
 * keeps its name, or one the app ships, which becomes the host's own — or from
 * a first game added.
 *
 * Past the phone's width the ticket is the whole page, in columns: the cards
 * down one side, the chosen card's settings in the middle — or the table's,
 * chosen on a row of their own above the cards — and, on a broad screen, the
 * table's settings always open down the other side.
 */
export const ComposeEveningPage: React.FC = () => {
  const translate = useTranslate()
  const navigate = usePageNavigation()
  const placeholder = translate('compose.name.placeholder')
  const composition = useComposition({ placeholder })
  const { cards, settings } = composition
  const { locale } = useI18n()
  const eveningFragment = useEveningFragment(composition.evening())
  const savedEvenings = useSavedEvenings()
  const editedName = useEditedEveningName()
  const readyMade = useOfferedReadyMadeLineUps()
  const [openId, setOpenId] = useState<string | null>(null)
  const [isShelfOpen, setIsShelfOpen] = useState(false)
  const [isTearing, setIsTearing] = useState(false)
  const [isImportRefused, setIsImportRefused] = useState(false)
  const readImport = useHostImport(savedEvenings.importEvenings)
  const list = useRef<HTMLDivElement>(null)
  const order = cards.map((card) => card.id).join(' ')
  const lineUp = cards.flatMap((card) => {
    const entry = settings.lineUp[card.at]

    return entry === undefined ? [] : [entry]
  })
  const summaries = useLineUpEntrySummaries(lineUp)
  const summary = useTableSummary(settings)
  const isRepeated = repeatsTheOrder(settings)
  const isWide = useMediaQuery(WIDE_SCREEN_QUERY)

  // The pencil on a kept evening's box opens this page on it.
  const loadEdited = useEffectEvent((name: string) => {
    // Kept again under a new name, the address follows the ticket on screen.
    if (composition.keptAs !== null && isSameName(composition.keptAs, name)) {
      return
    }

    const kept = savedEvenings.evenings.find((evening) =>
      isSameName(evening.name, name)
    )

    if (kept !== undefined) {
      composition.load({ evening: kept, isSaved: true, name: kept.name })
    }
  })

  useEffect(() => {
    if (editedName !== null) {
      loadEdited(editedName)
    }
  }, [editedName])
  const isBroad = useMediaQuery(BROAD_SCREEN_QUERY)
  // Beside the list, something is always shown: the card chosen, the table's
  // settings where they have no column of their own, or else the first card.
  const shownId = !isWide
    ? null
    : openId === TABLE_ID && !isBroad
      ? TABLE_ID
      : ((cards.find((card) => card.id === openId) ?? cards[0])?.id ?? null)
  const shownCard = cards.find((card) => card.id === shownId)
  const shownEntrySettings =
    shownCard === undefined ? null : composition.entrySettingsAt(shownCard.at)
  const shownGameSettings = shownEntrySettings?.game ?? null
  const shownGame =
    shownGameSettings === null ? null : cardOf(shownGameSettings.kind)

  // Beside the list, what the middle column shows crossfades to the next.
  const showInTheMiddle = (update: () => void) => {
    if (isWide) {
      moveLayout(() => {
        flushSync(update)
      })
    } else {
      update()
    }
  }

  const remember = useRowsTravel({ list, order, pace: 'reorder' })
  const move = (id: string, to: number) => {
    remember()
    composition.move({ id, to })
  }

  usePointerReorder({ grip: '.grip', list, onMove: move, order })

  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: ({ keys, target }) => {
      const id = String([...keys][0])
      const rest = cards.filter((card) => card.id !== id)
      const targetAt = rest.findIndex((card) => card.id === target.key)

      if (id === String(target.key) || targetAt === -1) {
        return
      }

      move(id, target.dropPosition === 'after' ? targetAt + 1 : targetAt)
    },
    renderDropIndicator: (target) => (
      <DropIndicator className='drop-line' target={target} />
    )
  })

  const save = () => {
    const evening = composition.evening()

    savedEvenings.save(evening, composition.keptAs ?? evening.name)
    composition.markSaved()

    if (editedName !== null && !isSameName(editedName, evening.name)) {
      void navigate(composePathFor(evening.name), { replace: true })
    }
  }

  // One evening in the lobby's own file, so either side reads what the other wrote.
  const exportEvening = () => {
    const evening = composition.evening()

    saveTextFile({
      name: `${evening.name}.json`,
      text: hostExportText({
        challengeLines: [],
        mostlikelyLines: [],
        savedEvenings: [evening],
        thinkalikeLines: []
      })
    })
  }

  const importFile = async (file: File) => {
    const read = await readImport(file)
    const first = read.status === 'imported' ? read.evenings[0] : undefined

    setIsImportRefused(read.status === 'refused')

    if (first !== undefined) {
      composition.load({ evening: first, isSaved: true, name: first.name })
    }
  }

  const play = () => {
    const evening = composition.evening()

    save()
    setIsTearing(true)

    void Promise.all([
      newTablePathForEvening(evening),
      new Promise((resolve) => {
        setTimeout(resolve, TEAR_MS)
      })
    ]).then(([path]) => navigate(path))
  }

  const rows = (
    settings.runningOrder.length > 0
      ? settings.runningOrder
      : cards.map((card) => card.at)
  ).filter((row) => row !== null)

  const tableSummary = [
    summary,
    translate(
      settings.drawsEveryRound
        ? 'host.evening.order.random'
        : isRepeated
          ? 'host.evening.pastThePlan.repeat'
          : 'host.evening.pastThePlan.draw'
    )
  ].join(' · ')

  const starts = (
    <div
      className='starts'
      data-open={cards.length === 0 || undefined}
      inert={cards.length > 0}
    >
      <div>
        <h2 className='starts-title'>{translate('compose.startFrom')}</h2>
        <div className='start-grid'>
          {savedEvenings.evenings.map((evening) => (
            <Start
              evening={evening}
              key={evening.name}
              lid={null}
              name={evening.name}
              onPress={() => {
                showInTheMiddle(() => {
                  composition.load({
                    evening,
                    isSaved: true,
                    name: evening.name
                  })
                })
              }}
            />
          ))}
          {readyMade.map((lineUp) => {
            const name = translate(`readyMade.lineUps.${lineUp.id}.name`)
            const evening = savedEveningOfReadyMade({ lineUp, name })

            return (
              <Start
                evening={evening}
                key={lineUp.id}
                lid={lineUp.id}
                name={name}
                onPress={() => {
                  showInTheMiddle(() => {
                    composition.load({
                      evening,
                      isSaved: false,
                      name: translate('compose.templateName', { name })
                    })
                  })
                }}
              />
            )
          })}
          <FileTrigger
            acceptedFileTypes={['application/json', '.json']}
            onSelect={(files) => {
              const file = files?.[0]

              if (file !== undefined) {
                void importFile(file)
              }
            }}
          >
            <Button
              className='start start-file'
              icon={<ImportIcon />}
              variant='outlined'
            >
              {translate('host.saved.import')}
            </Button>
          </FileTrigger>
        </div>
        <p className='import-refused' role='status'>
          {isImportRefused && translate('host.saved.importRefused')}
        </p>
        <p className='or'>{translate('compose.or')}</p>
      </div>
    </div>
  )

  const tableFields = (
    <div className='table-fields'>
      <TeamsSetup
        hasPhones={false}
        isDisabled={false}
        onChange={composition.setTable}
        preferences={composition.preferences}
        seatCount={MAX_PLAYERS_PER_ROOM}
        settings={settings}
      />
      <BoardSetup
        furthestCase={0}
        isDisabled={false}
        isRoundInPlay={false}
        onChange={composition.setTable}
        settings={settings}
      />
      <SegmentedControl
        className='order-choice'
        description={translate(
          settings.drawsEveryRound
            ? 'host.evening.order.hint.random'
            : 'host.evening.order.hint.balanced'
        )}
        label={translate('host.evening.order.label')}
        onChange={(value) => {
          composition.setTable({
            ...settings,
            drawsEveryRound: value === 'random'
          })
        }}
        options={[
          {
            label: translate('host.evening.order.balanced'),
            value: 'balanced'
          },
          {
            label: translate('host.evening.order.random'),
            value: 'random'
          }
        ]}
        value={settings.drawsEveryRound ? 'random' : 'balanced'}
      />
      <SegmentedControl
        isDisabled={
          cards.length > 1 &&
          !canRepeatTheOrder({
            deals: orderDealsOf(settings),
            lineUp: settings.lineUp
          })
        }
        description={translate(
          settings.repeatsRunningOrder
            ? 'host.evening.pastThePlan.hint.repeat'
            : 'host.evening.pastThePlan.hint.draw'
        )}
        label={translate('host.evening.pastThePlan.label')}
        onChange={(value) => {
          composition.setTable({
            ...settings,
            repeatsRunningOrder: value === 'repeat'
          })
        }}
        options={[
          {
            label: translate('host.evening.pastThePlan.repeat'),
            value: 'repeat'
          },
          {
            label: translate('host.evening.pastThePlan.draw'),
            value: 'draw'
          }
        ]}
        value={settings.repeatsRunningOrder ? 'repeat' : 'draw'}
      />
      <Switch
        description={
          settings.board.kind === 'track'
            ? undefined
            : translate(
                settings.paysForSpeed
                  ? 'host.speedBonus.hint.on'
                  : 'host.speedBonus.hint.off'
              )
        }
        isSelected={settings.paysForSpeed}
        label={translate('host.speedBonus.label')}
        onChange={(paysForSpeed) => {
          composition.setTable({ ...settings, paysForSpeed })
        }}
      />
    </div>
  )

  return (
    <Main className='compose-evening-page'>
      <DocumentTitle>{translate('compose.lid.name')}</DocumentTitle>

      <article
        aria-label={translate('compose.lid.name')}
        className='ticket'
        data-tearing={isTearing || undefined}
        style={
          composition.colour === null
            ? undefined
            : { '--line-up': `var(--line-up-${composition.colour})` }
        }
      >
        <div aria-hidden='true' className='edge'>
          {keyedRepeats(rows).map(({ key, value: at }) => {
            const entry = settings.lineUp[at]
            const card = cards.find((other) => other.at === at)

            return entry === undefined || card === undefined ? null : (
              <span
                key={key}
                style={{ '--spine': `var(--spine-${cardOf(entry.kind)})` }}
              />
            )
          })}
        </div>

        <div className='ticket-sheet'>
          <header className='head'>
            <TextField
              aria-label={translate('compose.name.label')}
              className='name-edit'
              maxLength={40}
              onChange={composition.rename}
              value={composition.name}
            >
              <Input
                autoComplete='off'
                placeholder={placeholder}
                style={{ '--placeholder-chars': placeholder.length }}
              />
              <RenameIcon className='pen' />
            </TextField>
            <LineUpColourPress
              colour={composition.colour}
              name={
                composition.name.trim() === '' ? placeholder : composition.name
              }
              onChange={composition.recolour}
            />
          </header>

          <section className='body'>
            {!isWide && starts}

            {isWide && !isBroad && (
              <AriaButton
                aria-current={shownId === TABLE_ID ? 'true' : undefined}
                className='table-row'
                onPress={() => {
                  if (shownId === TABLE_ID) {
                    return
                  }

                  showInTheMiddle(() => {
                    setOpenId(TABLE_ID)
                  })
                }}
              >
                <TableRulesIcon />
                <span className='table-row-name'>
                  {translate('compose.table')}
                </span>
                <span className='table-row-summary'>{tableSummary}</span>
              </AriaButton>
            )}

            <GridList
              aria-label={translate('compose.order')}
              className='cards'
              dependencies={[settings, openId, shownId]}
              dragAndDropHooks={dragAndDropHooks}
              items={cards}
              ref={list}
            >
              {(card) => {
                const index = cards.indexOf(card)

                return (
                  <ComposedCard
                    card={card}
                    entrySettings={composition.entrySettingsAt(card.at)}
                    isFolding={!isWide}
                    isOpen={isWide ? shownId === card.id : openId === card.id}
                    name={summaries[index]?.nameAlone ?? ''}
                    onDuplicate={() => {
                      composition.duplicate(card.id)
                    }}
                    onOpenChange={(isOpen) => {
                      // Pressed again, the card the middle shows stays put
                      // rather than turning the column over onto itself.
                      if (isWide && shownId === card.id) {
                        return
                      }

                      showInTheMiddle(() => {
                        setOpenId(isOpen ? card.id : null)
                      })
                    }}
                    onRemove={() => {
                      composition.remove(card.id)
                    }}
                    onSettingsChange={(changed) => {
                      composition.setEntry({ at: card.at, changed })
                    }}
                    onSourceChange={(source) => {
                      composition.setSource({ at: card.at, source })
                    }}
                  />
                )
              }}
            </GridList>

            <Button
              className='add-game'
              icon={<PlusIcon />}
              onPress={() => {
                setIsShelfOpen(true)
              }}
              variant='outlined'
            >
              {translate('compose.addGame')}
            </Button>

            {!isWide && (
              <Disclosure
                className='table-part'
                label={translate('compose.table')}
                summary={tableSummary}
              >
                {tableFields}
              </Disclosure>
            )}
          </section>

          {isWide && (
            <section
              aria-label={
                shownId === TABLE_ID
                  ? translate('compose.table')
                  : shownCard === undefined
                    ? translate('compose.startFrom')
                    : (summaries[cards.indexOf(shownCard)]?.nameAlone ?? '')
              }
              className='middle'
            >
              {shownId === TABLE_ID ? (
                <>
                  <h2 className='middle-head'>
                    <span className='middle-glyph'>
                      <TableRulesIcon />
                    </span>
                    <span className='middle-name'>
                      {translate('compose.table')}
                    </span>
                  </h2>
                  {tableFields}
                </>
              ) : shownCard === undefined ||
                shownEntrySettings === null ||
                shownGame === null ? (
                starts
              ) : (
                <>
                  <h2
                    className='middle-head'
                    style={{
                      '--spine': `var(--spine-${shownGame})`,
                      '--spine-ink': `var(--on-spine-${shownGame})`
                    }}
                  >
                    <span className='middle-glyph'>
                      <GameIcon game={shownGame} />
                    </span>
                    <span className='middle-name'>
                      {summaries[cards.indexOf(shownCard)]?.nameAlone ?? ''}
                    </span>
                    <span className='middle-mode'>
                      {translate(
                        answerModeLabelKey(shownEntrySettings.mode.kind)
                      )}
                    </span>
                  </h2>
                  <ComposedCardSettings
                    entrySettings={shownEntrySettings}
                    onSettingsChange={(changed) => {
                      composition.setEntry({ at: shownCard.at, changed })
                    }}
                    onSourceChange={(source) => {
                      composition.setSource({ at: shownCard.at, source })
                    }}
                  />
                </>
              )}
            </section>
          )}

          {isBroad && (
            <section aria-label={translate('compose.table')} className='side'>
              <h2 className='side-head'>
                <TableRulesIcon />
                {translate('compose.table')}
              </h2>
              {tableFields}
            </section>
          )}

          <footer className='foot'>
            <p className='count' data-empty={cards.length === 0 || undefined}>
              {translate('compose.count', {
                games: cards.length,
                rounds: rows.length
              })}
            </p>
            <Button
              aria-label={translate('host.saved.export')}
              className='export'
              isDisabled={cards.length === 0}
              onPress={exportEvening}
              variant='outlined'
            >
              <ExportIcon />
            </Button>
            <CopyButton
              isDisabled={cards.length === 0}
              label='invite.copyLink'
              value={
                eveningFragment === undefined
                  ? ''
                  : eveningUrlFor({ eveningFragment, locale })
              }
            />
            <Button
              className='save'
              data-saved={composition.isSaved || undefined}
              icon={composition.isSaved ? <CheckIcon /> : <SavedIcon />}
              isDisabled={cards.length === 0}
              onPress={save}
              variant='outlined'
            >
              {translate(
                composition.isSaved ? 'compose.saved' : 'compose.save'
              )}
            </Button>
            <Button
              className='play'
              icon={<ArrowIcon />}
              isDisabled={cards.length === 0 || isTearing}
              onPress={play}
            >
              {translate('compose.play')}
            </Button>
          </footer>
        </div>
      </article>

      <ShelfSheet
        games={settings.lineUp.map((entry) => entry.kind)}
        isOpen={isShelfOpen}
        onAdd={(game) => {
          composition.add(game)
        }}
        onRemoveLast={(game) => {
          composition.removeLastOf(game)
        }}
        onOpenChange={setIsShelfOpen}
      />
    </Main>
  )
}
