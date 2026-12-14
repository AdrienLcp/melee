import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import {
  Button as AriaButton,
  DropIndicator,
  GridList,
  GridListItem,
  useDragAndDrop
} from 'react-aria-components'

import type { GameKind, GameSettings } from '@melee/protocol/game'
import {
  type DeckSummary,
  type HostRoomView,
  LINE_UP_MAX_ENTRIES,
  ROUND_COUNT_MAX,
  type RoomSettings
} from '@melee/protocol/room'

import { racesToTheFinish } from '@melee/core/board/track-finish'
import { seatCapOf } from '@melee/core/room/board-waves'
import {
  eveningDifficultyOf,
  withEveningDifficulty
} from '@melee/core/room/evening-difficulty'
import {
  type HostPreferences,
  rememberedSetupFor
} from '@melee/core/room/host-preferences'
import { withEntryDuplicated, withoutEntry } from '@melee/core/room/line-up'
import {
  dealsOf,
  isInTheDraw,
  orderDealsOf
} from '@melee/core/room/line-up-deals'
import { isRoundInPlay } from '@melee/core/room/room-phase'
import { ROUND_COUNT_STEPS } from '@melee/core/room/room-settings'
import {
  type ComingRound,
  canRepeatTheOrder,
  repeatsTheOrder
} from '@melee/core/room/running-order'

import {
  ActionMenu,
  ActionMenuItem,
  ActionMenuSeparator
} from '@/presentation/components/action-menu'
import { Button } from '@/presentation/components/button'
import { DeckNote } from '@/presentation/components/deck-note'
import {
  ChevronIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ControlsIcon,
  CopyIcon,
  CrossIcon,
  DiceIcon,
  GameIcon,
  GripIcon,
  PlusIcon
} from '@/presentation/components/icons'
import { SegmentedControl } from '@/presentation/components/segmented-control'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { usePointerReorder } from '@/presentation/components/use-pointer-reorder'
import { useRowsTravel } from '@/presentation/components/use-rows-travel'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import { useLineUpEntrySummaries } from '@/presentation/i18n/line-up-entry-names'

import { DifficultyChoice } from './difficulty-choice'
import { arrangedEvening, eveningOrderOf } from './evening-order'
import { EveningStamp, eveningStampOf } from './evening-stamp'
import { useCrossFadeOnReshape } from './use-cross-fade-on-reshape'
import { useFoldInView } from './use-fold-in-view'

import './evening-rounds.sass'

/** The rounds to come the running order shows before its fold. */
const ROWS_SHOWN_FOLDED = 5
/** Fewer rows past the first ones than this show whole, with no fold to open. */
const FEWEST_ROWS_WORTH_FOLDING = 3
const ROWS_BEFORE_THE_FOLD = '[data-key]:not([data-folded])'
const FOLDED_OR_PAST_IT = '[data-folded], [data-folded] ~ *'

const roundCountHolding = (needed: number): number =>
  ROUND_COUNT_STEPS.find((step) => step >= needed) ??
  Math.min(needed, ROUND_COUNT_MAX)

/** The games the rounds past the evening's rows are drawn among: those the host put in the draw, or every one when none is. */
const fillersOf = (settings: RoomSettings): GameKind[] => {
  const deals = dealsOf({
    deals: settings.lineUpDeals,
    lineUp: settings.lineUp
  })
  const games = (isDrawn: (at: number) => boolean) => [
    ...new Set(
      settings.lineUp.flatMap((entry, at) => (isDrawn(at) ? [entry.kind] : []))
    )
  ]
  const drawn = games((at) => isInTheDraw(deals[at]))

  return drawn.length > 0 ? drawn : games(() => true)
}

const spineOf = (game: GameKind): React.CSSProperties => ({
  '--spine': `var(--spine-${game})`,
  '--spine-ink': `var(--on-spine-${game})`
})

/** What a row's menu does to the evening, and which of it the moment allows. */
type EveningActions = {
  /** The line-up has room for one more entry, on a live socket. */
  canDuplicate: boolean
  /** Between two rounds, on a live socket: the order can still move. */
  canMove: boolean
  /** No round is under way, on a live socket, and another entry is left. */
  canTakeOut: boolean
  duplicate: (at: number) => void
  /** Swaps two rounds to come, by their place in the list. */
  move: (rows: { from: number; to: number }) => void
  open: (at: number) => void
  takeOut: (entry: { at: number; name: string }) => void
}

/** An entry just taken out and the evening as it stood before, kept while undoing it is still the same moment. */
type TakenOut = {
  name: string
  phase: HostRoomView['phase']
  roundIndex: number | null
  settings: RoomSettings
}

type EveningRoundsProps = {
  /** The socket is open: adding a round leads to a press that sends one. */
  isLive: boolean
  /** Opens the shelf to add a round from. */
  onAdd: () => void
  /** Opens the page of the line-up's entry at that index. */
  onOpen: (at: number) => void
  /** Opens the page of the games the rounds past the planned ones are drawn among. */
  onOpenDraw: () => void
  onSettingsChange: (settings: RoomSettings) => void
  /** What this host last left each game set to, for the entry a drag puts first. */
  preferences: HostPreferences | null
  /** The entry whose page the list was just left for: its row is brought into view and focused. */
  returnedFrom: number | null
  view: HostRoomView
}

/**
 * The evening as its planned games, under a heading saying how many rounds it
 * holds: a row per entry still to come, numbered in its spine, saying what it
 * is set to and opening its page, put in order by drag or by its menu — the
 * server dealt it the moment the evening was made — then a row for the
 * rounds drawn once they are played. A room of one game is that game's row
 * alone. Taking an entry out leaves a way to put it back until the room moves
 * on.
 */
export const EveningRounds: React.FC<EveningRoundsProps> = ({
  isLive,
  onAdd,
  onOpen,
  onOpenDraw,
  onSettingsChange,
  preferences,
  returnedFrom,
  view
}) => {
  const { locale, translate } = useI18n()
  const pendingReturn = useRef(returnedFrom)
  // GridList mounts its rows a render after the list, so an effect here would
  // find none: each row reports itself, and the first one matching is taken.
  const returnTo = (row: HTMLElement | null) => {
    if (row === null || row.dataset.entryAt !== String(pendingReturn.current)) {
      return
    }

    pendingReturn.current = null
    row.focus({ preventScroll: true })
    row.scrollIntoView({ block: 'center' })
  }

  const roundsLabel = translate('host.evening.rounds')
  const { lineUp } = view.settings
  const { coming, isEveningOver, upcoming } = eveningOrderOf(view)
  const [takenOut, setTakenOut] = useState<TakenOut | null>(null)
  const roundIndex = view.round?.index ?? null
  const undoable =
    takenOut !== null &&
    takenOut.phase === view.phase &&
    takenOut.roundIndex === roundIndex
      ? takenOut
      : null
  const lastUndo = useLastShown(undoable)

  const change = (settings: RoomSettings) => {
    setTakenOut(null)
    onSettingsChange(settings)
  }
  const rowsToCome = coming.map((round) => round.at)
  const arranged = (rows: readonly number[]) =>
    arrangedEvening({ locale, preferences, rows, upcoming, view })

  const actions: EveningActions = {
    canDuplicate: isLive && lineUp.length < LINE_UP_MAX_ENTRIES,
    canMove: isLive && !isEveningOver,
    canTakeOut: isLive && !isRoundInPlay(view.phase) && lineUp.length > 1,
    duplicate: (at) => {
      const copied = withEntryDuplicated({
        at,
        settings: view.settings,
        upcoming
      })

      if (copied !== view.settings) {
        change(copied)
        onOpen(copied.lineUp.length - 1)
      }
    },
    move: ({ from, to }) => {
      const moving = rowsToCome[from]
      const displaced = rowsToCome[to]

      if (moving !== undefined && displaced !== undefined) {
        change(arranged(rowsToCome.with(from, displaced).with(to, moving)))
      }
    },
    open: onOpen,
    takeOut: ({ at, name }) => {
      onSettingsChange(
        withoutEntry({
          at,
          locale,
          rememberedFor: (game) => rememberedSetupFor({ game, preferences }),
          settings: view.settings
        })
      )
      setTakenOut({
        name,
        phase: view.phase,
        roundIndex,
        settings: view.settings
      })
    }
  }

  const canAdd = lineUp.length < LINE_UP_MAX_ENTRIES
  const addRow = (
    <AriaButton
      className='round'
      isDisabled={!isLive || !canAdd}
      onPress={onAdd}
    >
      <span className='band'>
        <PlusIcon />
      </span>
      <span className='name'>{translate('host.evening.add')}</span>
      <span className='detail'>{translate('host.evening.addHint')}</span>
      <ChevronRightIcon className='chevron' />
    </AriaButton>
  )
  const onlyEntry = lineUp[0]
  const isOrdered = lineUp.length > 1
  const box = useRef<HTMLDivElement>(null)

  // A row taken by the round that opens, or given back by the game's end,
  // is a list laid out anew: the rows that stay do not travel for it.
  useCrossFadeOnReshape({
    box,
    shape: `${isOrdered ? 'ordered' : 'only'}:${isEveningOver}:${coming.length}`
  })

  return (
    <section className='evening-rounds'>
      <EveningHeading
        firstNumber={(coming[0]?.roundAt ?? upcoming) + 1}
        isEveningOver={isEveningOver}
        view={view}
      />
      <EveningOrder
        isLive={isLive}
        isOpen={isOrdered && !isEveningOver}
        onSettingsChange={change}
        settings={view.settings}
      />
      <div
        className='undo-fold'
        data-open={undoable !== null || undefined}
        inert={undoable === null}
      >
        <div>
          <div className='evening-undo' role='status'>
            <span key={lastUndo?.name}>
              {lastUndo !== null &&
                translate('host.evening.takenOut', { name: lastUndo.name })}
            </span>
            <Button
              isDisabled={!isLive || undoable === null}
              onPress={() => {
                if (undoable !== null) {
                  change(undoable.settings)
                }
              }}
              size='small'
              variant='underlined'
            >
              {translate('host.evening.undo')}
            </Button>
          </div>
        </div>
      </div>
      <div className='rounds' data-ordered={isOrdered || undefined} ref={box}>
        {!isOrdered && onlyEntry !== undefined && (
          <ul aria-label={roundsLabel} className='only-list'>
            <OnlyRound
              actions={actions}
              entry={onlyEntry}
              isEveningOver={isEveningOver}
              rowRef={returnTo}
              view={view}
            />
          </ul>
        )}
        {isOrdered && (
          <OrderedRounds
            actions={actions}
            coming={coming}
            label={roundsLabel}
            onArrange={(rows) => {
              change(arranged(rows))
            }}
            rowRef={returnTo}
            view={view}
          />
        )}
        {isOrdered && !isEveningOver && (
          <PastThePlan
            coming={coming}
            isLive={isLive}
            onOpenDraw={onOpenDraw}
            onSettingsChange={change}
            settings={view.settings}
            upcoming={upcoming}
          />
        )}
        <div className='add' data-open={canAdd || undefined} inert={!canAdd}>
          <div>{addRow}</div>
        </div>
      </div>
      <EveningLevel
        isEveningOver={isEveningOver}
        isLive={isLive}
        onSettingsChange={change}
        settings={view.settings}
      />
      <OverTheCount
        coming={isOrdered ? coming : []}
        isLive={isLive}
        onSettingsChange={change}
        settings={view.settings}
      />
    </section>
  )
}

/**
 * Before the game, how many rounds the evening holds; once it is under way,
 * which of them are still to come.
 */
const EveningHeading: React.FC<{
  /** The number of the first round the list shows. */
  firstNumber: number
  isEveningOver: boolean
  view: HostRoomView
}> = ({ firstNumber, isEveningOver, view }) => {
  const translate = useTranslate()
  const { roundCount } = view.settings
  const isLobby = view.phase === 'lobby'

  const span = (() => {
    if (isLobby) {
      return roundCount === null
        ? translate(
            racesToTheFinish(view.settings)
              ? 'host.evening.span.race'
              : 'host.evening.span.endless'
          )
        : translate('host.evening.span.all', { count: roundCount })
    }

    if (isEveningOver) {
      return null
    }

    if (roundCount === null) {
      return translate('host.evening.span.from', { from: firstNumber })
    }

    if (firstNumber === roundCount) {
      return translate('host.evening.span.last', { number: roundCount })
    }

    return firstNumber < roundCount
      ? translate('host.evening.span.rest', {
          from: firstNumber,
          to: roundCount
        })
      : null
  })()

  return (
    <h3 className='evening-heading'>
      {translate(isLobby ? 'host.evening.rounds' : 'host.evening.next')}
      {span !== null && <span className='span'>{span}</span>}
    </h3>
  )
}

const OnlyRound: React.FC<{
  actions: EveningActions
  entry: GameSettings
  isEveningOver: boolean
  rowRef: React.RefCallback<HTMLElement>
  view: HostRoomView
}> = ({ actions, entry, isEveningOver, rowRef, view }) => {
  const [summary] = useLineUpEntrySummaries([entry])
  const timesPlayed = view.lineUpPlayed[0] ?? 0
  const stamp = eveningStampOf({
    entry,
    isEveningOver,
    isNext: view.settings.lineUpAt === 0,
    isOnlyEntry: true,
    phase: view.phase,
    played: timesPlayed
  })

  return (
    <li
      className='only'
      data-played-out={stamp === 'played' || undefined}
      style={spineOf(entry.kind)}
    >
      <AriaButton
        className='round'
        data-entry-at={0}
        onPress={() => {
          actions.open(0)
        }}
        ref={rowRef}
      >
        <span className='band' />
        <GameIcon game={entry.kind} />
        <span className='name'>{summary?.name}</span>
        <EntryDetail
          deck={view.deckSummaries[0] ?? null}
          game={entry.kind}
          settings={summary?.settings ?? null}
        />
        {stamp !== null && <EveningStamp kind={stamp} played={timesPlayed} />}
      </AriaButton>
      <EntryMenu
        actions={actions}
        at={0}
        label={summary?.nameAlone ?? ''}
        name={summary?.nameAlone ?? ''}
        row={null}
      />
    </li>
  )
}

/**
 * What an entry is set to, and what is left of the questions it brings — told
 * on its next round's row alone, which is the one that deals the next of them.
 */
const EntryDetail: React.FC<{
  /** The entry's deck, or `null` for none or on a row past its next. */
  deck: DeckSummary | null
  game: GameKind
  /** What the entry is set to, or `null` when it is set to nothing worth saying. */
  settings: string | null
}> = ({ deck, game, settings }) => {
  const translate = useTranslate()
  // A game whose board seats fewer than a room says so where it is listed.
  const cap = seatCapOf(game)

  return settings === null && deck === null && cap === null ? null : (
    <span className='detail'>
      {settings}
      {deck !== null && <DeckNote game={game} left={deck.size - deck.played} />}
      {cap !== null && (
        <span className='seat-cap'>
          {translate('host.seatCap.tag', { cap })}
        </span>
      )}
    </span>
  )
}

/**
 * Each round to come with a key that follows it through a drag: which of the
 * rounds on its entry it is.
 */
const keyedRounds = (coming: readonly ComingRound[]) =>
  coming.map((round, index) => {
    const nth = coming
      .slice(0, index)
      .filter((other) => other.at === round.at).length

    return { ...round, id: `entry:${round.at}:${nth}` }
  })

const OrderedRounds: React.FC<{
  actions: EveningActions
  coming: readonly ComingRound[]
  label: string
  onArrange: (rows: number[]) => void
  rowRef: React.RefCallback<HTMLElement>
  view: HostRoomView
}> = ({ actions, coming, label, onArrange, rowRef, view }) => {
  const translate = useTranslate()
  const { lineUp } = view.settings
  const summaries = useLineUpEntrySummaries(lineUp)
  const rounds = keyedRounds(coming)
  const list = useRef<HTMLDivElement>(null)
  const order = rounds.map((round) => round.id).join(' ')
  const isEditable = actions.canMove
  const [isUnfolded, setIsUnfolded] = useState(false)
  const foldedCount = rounds.length - ROWS_SHOWN_FOLDED
  const isFoldable = foldedCount >= FEWEST_ROWS_WORTH_FOLDING
  const isFolded = isFoldable && !isUnfolded
  const shownFoldedCount = useLastShown(isFoldable ? foldedCount : null)
  const toggle = useRef<HTMLDivElement>(null)
  const foldInView = useFoldInView({ list, toggle })

  const arrange = ({ at, ids }: { at: number; ids: ReadonlySet<string> }) => {
    remember()

    const moving = rounds.filter((round) => ids.has(round.id))
    const rest = rounds.filter((round) => !ids.has(round.id))

    onArrange(rest.toSpliced(at, 0, ...moving).map((round) => round.at))
  }

  usePointerReorder({
    grip: '.grip',
    list,
    onMove: (id, at) => {
      arrange({ at, ids: new Set([id]) })
    },
    order,
    rows: ROWS_BEFORE_THE_FOLD
  })

  const remember = useRowsTravel({ list, order, pace: 'reorder' })

  useEffect(() => {
    const element = list.current

    if (element === null) {
      return
    }

    const unfoldOnFocusPastTheFold = (event: FocusEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest(FOLDED_OR_PAST_IT) !== null
      ) {
        setIsUnfolded(true)
      }
    }

    element.addEventListener('focusin', unfoldOnFocusPastTheFold)

    return () => {
      element.removeEventListener('focusin', unfoldOnFocusPastTheFold)
    }
  }, [])

  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    // Disabled rather than withheld: `GridList` calls the drag hooks only when
    // it is handed them, so handing them over mid-life changes its hook order
    // and React throws — which is what the first round's start used to do.
    isDisabled: !isEditable,
    onReorder: ({ keys, target }) => {
      const ids = new Set([...keys].map(String))

      if (ids.has(String(target.key))) {
        return
      }

      const targetAt = rounds
        .filter((round) => !ids.has(round.id))
        .findIndex((round) => round.id === target.key)

      arrange({
        at: target.dropPosition === 'after' ? targetAt + 1 : targetAt,
        ids
      })
    },
    renderDropIndicator: (target) => (
      <DropIndicator className='drop-line' target={target} />
    )
  })

  return (
    <>
      <GridList
        aria-label={label}
        className='order'
        dragAndDropHooks={dragAndDropHooks}
        items={rounds}
        onAction={(key) => {
          const at = rounds.find((round) => round.id === key)?.at

          if (at !== undefined) {
            actions.open(at)
          }
        }}
        ref={list}
      >
        {(round) => {
          const entry = lineUp[round.at]
          const summary = summaries[round.at]
          const nameAlone = summary?.nameAlone ?? ''
          const number = round.roundAt + 1
          const roundName = translate('host.evening.roundNamed', {
            name: nameAlone,
            number
          })
          const index = rounds.indexOf(round)

          return (
            <GridListItem
              className='order-round'
              data-entry-at={round.at}
              data-folded={
                (isFolded && index >= ROWS_SHOWN_FOLDED) || undefined
              }
              data-past-the-end={round.isPastTheEnd || undefined}
              ref={rowRef}
              style={entry === undefined ? undefined : spineOf(entry.kind)}
              textValue={roundName}
            >
              {isEditable ? (
                <AriaButton
                  aria-label={translate('host.evening.drag', {
                    name: nameAlone,
                    number
                  })}
                  className='band grip'
                  slot='drag'
                >
                  {number}
                  <GripIcon />
                </AriaButton>
              ) : (
                <span className='band'>{number}</span>
              )}
              {entry !== undefined && <GameIcon game={entry.kind} />}
              <span className='name'>{summary?.name}</span>
              {entry !== undefined && (
                <EntryDetail
                  deck={
                    rounds.find((next) => next.at === round.at) === round
                      ? (view.deckSummaries[round.at] ?? null)
                      : null
                  }
                  game={entry.kind}
                  settings={summary?.settings ?? null}
                />
              )}
              {round.isPastTheEnd && <EveningStamp kind='beyond' played={0} />}
              <EntryMenu
                actions={actions}
                at={round.at}
                label={roundName}
                name={nameAlone}
                row={{ count: rounds.length, index }}
              />
            </GridListItem>
          )
        }}
      </GridList>
      <div
        className='order-toggle'
        data-open={isFoldable || undefined}
        data-unfolded={isUnfolded || undefined}
        inert={!isFoldable}
        ref={toggle}
      >
        <div>
          <Button
            aria-expanded={isUnfolded}
            icon={<ChevronIcon />}
            onPress={() => {
              const firstFolded =
                list.current?.querySelectorAll(ROWS_BEFORE_THE_FOLD)[
                  ROWS_SHOWN_FOLDED
                ]

              if (isUnfolded && firstFolded !== undefined) {
                foldInView.fold(firstFolded)
              } else {
                foldInView.release()
              }

              setIsUnfolded(!isUnfolded)
            }}
            size='small'
            variant='underlined'
          >
            <span className='control-label' key={String(isUnfolded)}>
              {isUnfolded
                ? translate('host.evening.fold.fewer')
                : translate('host.evening.fold.more', {
                    count: shownFoldedCount ?? 0
                  })}
            </span>
          </Button>
        </div>
      </div>
    </>
  )
}

/**
 * What can be done to one planned game without opening it: its settings, a
 * copy of it, and — in an evening of several — its place among the rounds to
 * come, and taking it out.
 */
const EntryMenu: React.FC<{
  actions: EveningActions
  /** The entry's index in the line-up. */
  at: number
  /** The row as the list names it, which names the menu. */
  label: string
  /** The entry's own name, which the undo repeats. */
  name: string
  /** Where the row sits among the rounds to come; `null` for a room of one game. */
  row: { count: number; index: number } | null
}> = ({ actions, at, label, name, row }) => {
  const translate = useTranslate()

  return (
    <ActionMenu aria-label={translate('host.evening.actions', { name: label })}>
      <ActionMenuItem
        icon={<ControlsIcon />}
        onAction={() => {
          actions.open(at)
        }}
      >
        {translate('host.evening.settings')}
      </ActionMenuItem>
      <ActionMenuItem
        icon={<CopyIcon />}
        isDisabled={!actions.canDuplicate}
        onAction={() => {
          actions.duplicate(at)
        }}
      >
        {translate('host.evening.duplicate')}
      </ActionMenuItem>
      {row !== null && <ActionMenuSeparator />}
      {row !== null && (
        <ActionMenuItem
          icon={<ChevronUpIcon />}
          isDisabled={!actions.canMove || row.index === 0}
          onAction={() => {
            actions.move({ from: row.index, to: row.index - 1 })
          }}
        >
          {translate('host.evening.earlier')}
        </ActionMenuItem>
      )}
      {row !== null && (
        <ActionMenuItem
          icon={<ChevronIcon />}
          isDisabled={!actions.canMove || row.index === row.count - 1}
          onAction={() => {
            actions.move({ from: row.index, to: row.index + 1 })
          }}
        >
          {translate('host.evening.later')}
        </ActionMenuItem>
      )}
      {row !== null && <ActionMenuSeparator />}
      {row !== null && (
        <ActionMenuItem
          icon={<CrossIcon />}
          isDestructive
          isDisabled={!actions.canTakeOut}
          onAction={() => {
            actions.takeOut({ at, name })
          }}
        >
          {translate('host.lineUp.takeOut')}
        </ActionMenuItem>
      )}
    </ActionMenu>
  )
}

/**
 * The rounds past the evening's rows: whether they play the order again or
 * are drawn — asked only where every entry holds a row — and, drawn, so many
 * or until the host stops, opening the page of the games they are drawn
 * among. Nothing when the count ends on the last row, or a row already lies
 * past it.
 */
const PastThePlan: React.FC<{
  coming: readonly ComingRound[]
  isLive: boolean
  onOpenDraw: () => void
  onSettingsChange: (settings: RoomSettings) => void
  settings: RoomSettings
  /** The round about to open, counted from 0. */
  upcoming: number
}> = ({ coming, isLive, onOpenDraw, onSettingsChange, settings, upcoming }) => {
  const translate = useTranslate()

  if (coming.some((round) => round.isPastTheEnd)) {
    return null
  }

  const from = (coming.at(-1)?.roundAt ?? upcoming - 1) + 2

  if (settings.roundCount !== null && settings.roundCount < from) {
    return null
  }

  const isRepeated = repeatsTheOrder(settings)

  return (
    <div className='past-the-plan' data-repeated={isRepeated || undefined}>
      {canRepeatTheOrder({
        deals: orderDealsOf(settings),
        lineUp: settings.lineUp
      }) && (
        <SegmentedControl
          className='choice'
          isDisabled={!isLive}
          description={translate(
            isRepeated
              ? 'host.evening.pastThePlan.hint.repeat'
              : 'host.evening.pastThePlan.hint.draw'
          )}
          label={translate('host.evening.pastThePlan.label')}
          onChange={(value) => {
            onSettingsChange({
              ...settings,
              repeatsRunningOrder: value === 'repeat'
            })
          }}
          options={[
            {
              label: translate('host.evening.pastThePlan.draw'),
              value: 'draw'
            },
            {
              label: translate('host.evening.pastThePlan.repeat'),
              value: 'repeat'
            }
          ]}
          value={isRepeated ? 'repeat' : 'draw'}
        />
      )}
      <div className='drawn' inert={isRepeated}>
        <DrawnRounds
          from={from}
          isLive={isLive}
          onOpen={onOpenDraw}
          settings={settings}
        />
      </div>
    </div>
  )
}

/** The rounds past the evening's rows, drawn as they come, from round `from`. */
const DrawnRounds: React.FC<{
  /** The first of them, counted from 1. */
  from: number
  isLive: boolean
  onOpen: () => void
  settings: RoomSettings
}> = ({ from, isLive, onOpen, settings }) => {
  const translate = useTranslate()
  const { roundCount } = settings
  const among = translate('host.evening.chance.among', {
    count: fillersOf(settings).length
  })

  return (
    <AriaButton className='drawn-rounds' isDisabled={!isLive} onPress={onOpen}>
      <span className='band'>
        {roundCount === null
          ? `${from}+`
          : roundCount === from
            ? from
            : `${from}–${roundCount}`}
      </span>
      <DiceIcon />
      <span className='name'>
        {roundCount === null
          ? translate(
              racesToTheFinish(settings)
                ? 'host.evening.chance.race'
                : 'host.evening.chance.endless'
            )
          : translate('host.evening.chance.drawn', {
              count: roundCount - from + 1
            })}
      </span>
      <span className='detail'>{among}</span>
      <ChevronRightIcon className='chevron' />
    </AriaButton>
  )
}

/**
 * One level for every game of the evening that deals at one, read back while
 * they agree and lifting none once two differ. Folded away while fewer than
 * two games take a level: one game's level is set on its own page.
 */
/**
 * Whether the evening plays the order dealt and dragged in the list, or draws
 * every round as it comes; folded away while the line-up holds one game.
 */
export const EveningOrder: React.FC<{
  isLive: boolean
  isOpen: boolean
  onSettingsChange: (settings: RoomSettings) => void
  settings: RoomSettings
}> = ({ isLive, isOpen, onSettingsChange, settings }) => {
  const translate = useTranslate()

  return (
    <div
      className='evening-order'
      data-open={isOpen || undefined}
      inert={!isOpen}
    >
      <SegmentedControl
        className='choice'
        isDisabled={!isLive}
        description={translate(
          settings.drawsEveryRound
            ? 'host.evening.order.hint.random'
            : 'host.evening.order.hint.balanced'
        )}
        label={translate('host.evening.order.label')}
        onChange={(value) => {
          onSettingsChange({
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
    </div>
  )
}

const EveningLevel: React.FC<{
  /** Folds the level away once the last round is played. */
  isEveningOver: boolean
  isLive: boolean
  onSettingsChange: (settings: RoomSettings) => void
  settings: RoomSettings
}> = ({ isEveningOver, isLive, onSettingsChange, settings }) => {
  const shown = eveningDifficultyOf(settings.lineUp)
  const isOpen = shown !== null && !isEveningOver
  const shownLevel = useLastShown(shown)

  return (
    <div
      className='evening-level'
      data-open={isOpen || undefined}
      inert={!isOpen}
    >
      <DifficultyChoice
        isDisabled={!isLive}
        isEvening
        onChange={(difficulty) => {
          onSettingsChange(withEveningDifficulty({ difficulty, settings }))
        }}
        value={shownLevel ?? 'custom'}
      />
    </div>
  )
}

/** What the count lacks, as the strip last said it while it was open. */
type Shortfall = {
  count: number
  needed: number
  raised: number
  total: number
}

const isSameShortfall = (left: Shortfall, right: Shortfall): boolean =>
  JSON.stringify(left) === JSON.stringify(right)

const shortfallOf = ({
  coming,
  roundCount
}: {
  coming: readonly ComingRound[]
  roundCount: number | null
}): Shortfall | null => {
  const pastTheEnd = coming.filter((round) => round.isPastTheEnd)
  const lastPast = pastTheEnd.at(-1)

  if (lastPast === undefined) {
    return null
  }

  const needed = lastPast.roundAt + 1

  return {
    count: pastTheEnd.length,
    needed,
    raised: roundCountHolding(needed),
    total: roundCount ?? 0
  }
}

/**
 * How many rounds the count lacks for every entry the host brought, folded
 * away while it lacks none.
 */
const OverTheCount: React.FC<{
  /** The rounds still to come, empty while the line-up holds one entry. */
  coming: readonly ComingRound[]
  isLive: boolean
  onSettingsChange: (settings: RoomSettings) => void
  settings: RoomSettings
}> = ({ coming, isLive, onSettingsChange, settings }) => {
  const translate = useTranslate()
  const shortfall = shortfallOf({ coming, roundCount: settings.roundCount })
  const shown = useLastShown(shortfall, isSameShortfall)
  const raisedTo =
    shown !== null && shown.raised >= shown.needed ? shown.raised : null
  const shownRaise = useLastShown(raisedTo)

  const isOpen = shortfall !== null
  const isRaiseOpen = raisedTo !== null

  return (
    <div
      className='chance-fold'
      data-open={isOpen || undefined}
      inert={!isOpen}
    >
      <div className='evening-chance'>
        <span className='count'>{shown?.count}</span>
        <span className='said'>
          <span className='headline'>
            {translate('host.evening.chance.over', {
              total: shown?.total ?? 0
            })}
          </span>
          <span className='hint'>
            {translate('host.evening.chance.overHint')}
          </span>
        </span>
        <div
          className='raise-fold'
          data-open={isRaiseOpen || undefined}
          inert={!isRaiseOpen}
        >
          <div>
            <Button
              className='raise'
              isDisabled={!isLive || !isOpen}
              onPress={() => {
                if (raisedTo !== null) {
                  onSettingsChange({ ...settings, roundCount: raisedTo })
                }
              }}
              size='small'
              variant='outlined'
            >
              {translate('host.evening.chance.raise', {
                count: shownRaise ?? 0
              })}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
