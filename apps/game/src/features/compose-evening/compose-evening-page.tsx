import type React from 'react'
import { useRef, useState } from 'react'
import {
  DropIndicator,
  FileTrigger,
  GridList,
  Input,
  TextField,
  useDragAndDrop
} from 'react-aria-components'

import { MAX_PLAYERS_PER_ROOM } from '@melee/protocol/room'

import { orderDealsOf } from '@melee/core/room/line-up-deals'
import { toursOf } from '@melee/core/room/line-up-tours'
import {
  gameOfEntry,
  type ReadyMadeLineUp,
  savedEveningOfReadyMade
} from '@melee/core/room/ready-made-line-ups'
import {
  canRepeatTheOrder,
  repeatsTheOrder
} from '@melee/core/room/running-order'
import type { SavedEvening } from '@melee/core/room/saved-evening'
import { cardOf } from '@melee/core/room/shelf-cards'

import { BoardSetup } from '@/features/host/board-setup'
import { TeamsSetup } from '@/features/host/teams-setup'
import { useHostImport } from '@/features/host/use-host-import'
import { useSavedEvenings } from '@/features/host/use-saved-evenings'
import { useSetupSummaries } from '@/features/host/use-settings-summary'
import { saveTextFile } from '@/infrastructure/browser'
import {
  newTablePathForEvening,
  usePageNavigation
} from '@/infrastructure/router/navigation'
import { hostExportText } from '@/infrastructure/storage/host-export-file'
import { Button } from '@/presentation/components/button'
import { Disclosure } from '@/presentation/components/disclosure'
import {
  ArrowIcon,
  CheckIcon,
  ExportIcon,
  ImportIcon,
  PlusIcon,
  RenameIcon,
  SavedIcon
} from '@/presentation/components/icons'
import { Main } from '@/presentation/components/main'
import { SegmentedControl } from '@/presentation/components/segmented-control'
import { Switch } from '@/presentation/components/switch'
import { usePointerReorder } from '@/presentation/components/use-pointer-reorder'
import { useRowsTravel } from '@/presentation/components/use-rows-travel'
import { DocumentTitle } from '@/presentation/head/document-title'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useLineUpEntrySummaries } from '@/presentation/i18n/line-up-entry-names'
import { useOfferedReadyMadeLineUps } from '@/presentation/use-offered-ready-made-line-ups'

import { ComposedCard } from './composed-card'
import { ShelfSheet } from './shelf-sheet'
import { useComposition } from './use-composition'

import './compose-evening-page.sass'

/** How long the ticket takes to tear away before the table opens. */
const TEAR_MS = 420

/** Each value with a key that tells it from its repeats: which of them it is. */
const keyedRepeats = <T extends string | number>(values: readonly T[]) =>
  values.map((value, index) => ({
    key: `${value}:${values.slice(0, index).filter((other) => other === value).length}`,
    value
  }))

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
 */
export const ComposeEveningPage: React.FC = () => {
  const translate = useTranslate()
  const navigate = usePageNavigation()
  const placeholder = translate('compose.name.placeholder')
  const composition = useComposition({ placeholder })
  const { cards, settings } = composition
  const savedEvenings = useSavedEvenings()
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
  const tours = toursOf({
    lineUp: settings.lineUp,
    tours: settings.lineUpTours
  })
  const summary = useSetupSummaries(settings)
  const isRepeated = repeatsTheOrder(settings)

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
    savedEvenings.save(composition.evening())
    composition.markSaved()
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

  const variantOf = (id: string): number => {
    const at = cards.findIndex((card) => card.id === id)
    const kind = settings.lineUp[cards[at]?.at ?? -1]?.kind

    return kind === undefined
      ? 0
      : cards
          .slice(0, at)
          .filter(
            (card) =>
              settings.lineUp[card.at] !== undefined &&
              cardOf(settings.lineUp[card.at]?.kind ?? kind) === cardOf(kind)
          ).length
  }
  const rows = (
    settings.runningOrder.length > 0
      ? settings.runningOrder
      : cards.map((card) => card.at)
  ).filter((row) => row !== null)

  return (
    <Main className='compose-evening-page'>
      <DocumentTitle>{translate('compose.lid.name')}</DocumentTitle>

      <article
        aria-label={translate('compose.lid.name')}
        className='ticket'
        data-tearing={isTearing || undefined}
      >
        <div aria-hidden='true' className='edge'>
          {keyedRepeats(rows).map(({ key, value: at }) => {
            const entry = settings.lineUp[at]
            const card = cards.find((other) => other.at === at)

            return entry === undefined || card === undefined ? null : (
              <span
                data-variant={variantOf(card.id) || undefined}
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
          </header>

          <section className='body'>
            <div
              className='starts'
              data-open={cards.length === 0 || undefined}
              inert={cards.length > 0}
            >
              <div>
                <h2 className='starts-title'>
                  {translate('compose.startFrom')}
                </h2>
                <div className='start-grid'>
                  {savedEvenings.evenings.map((evening) => (
                    <Start
                      evening={evening}
                      key={evening.name}
                      lid={null}
                      name={evening.name}
                      onPress={() => {
                        composition.load({
                          evening,
                          isSaved: true,
                          name: evening.name
                        })
                      }}
                    />
                  ))}
                  {readyMade.map((lineUp) => {
                    const name = translate(
                      `readyMade.lineUps.${lineUp.id}.name`
                    )
                    const evening = savedEveningOfReadyMade({ lineUp, name })

                    return (
                      <Start
                        evening={evening}
                        key={lineUp.id}
                        lid={lineUp.id}
                        name={name}
                        onPress={() => {
                          composition.load({
                            evening,
                            isSaved: false,
                            name: translate('compose.templateName', { name })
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

            <GridList
              aria-label={translate('compose.order')}
              className='cards'
              dependencies={[settings, openId]}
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
                    isOpen={openId === card.id}
                    name={summaries[index]?.nameAlone ?? ''}
                    onOpenChange={(isOpen) => {
                      setOpenId(isOpen ? card.id : null)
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
                    onToursChange={(next) => {
                      composition.setTours({ id: card.id, tours: next })
                    }}
                    onVariant={() => {
                      composition.variant(card.id)
                    }}
                    tours={tours[card.at] ?? 1}
                    variant={variantOf(card.id)}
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

            <Disclosure
              className='table-part'
              label={translate('compose.table')}
              summary={[
                summary.table,
                translate(
                  settings.drawsEveryRound
                    ? 'host.evening.order.random'
                    : isRepeated
                      ? 'host.evening.pastThePlan.repeat'
                      : 'host.evening.pastThePlan.draw'
                )
              ].join(' · ')}
            >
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
                  isDisabled={false}
                  onChange={composition.setTable}
                  settings={settings}
                />
                <SegmentedControl
                  className='order-choice'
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
                  isSelected={settings.paysForSpeed}
                  label={translate('host.speedBonus.label')}
                  onChange={(paysForSpeed) => {
                    composition.setTable({ ...settings, paysForSpeed })
                  }}
                />
              </div>
            </Disclosure>
          </section>

          <footer className='foot'>
            <Button
              aria-label={translate('host.saved.export')}
              className='export'
              isDisabled={cards.length === 0}
              onPress={exportEvening}
              variant='outlined'
            >
              <ExportIcon />
            </Button>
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
        onOpenChange={setIsShelfOpen}
      />
    </Main>
  )
}
