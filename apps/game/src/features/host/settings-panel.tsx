import type React from 'react'
import { useState } from 'react'

import {
  type AtlasDirection,
  atlasDirectionSchema,
  atlasPlacesSchema
} from '@melee/protocol/atlas'
import {
  BLACK_SQUARE_CELL_COUNT,
  BLACK_SQUARE_MIN_ANSWER_COUNT,
  blackSquareDomains
} from '@melee/protocol/black-square'
import { QUANTITY_TOPICS } from '@melee/protocol/estimate'
import {
  fiveCluesSubjects,
  MAX_CLUE_DURATION_MS,
  MIN_CLUE_DURATION_MS
} from '@melee/protocol/five-clues'
import {
  DEFAULT_FIVE_CLUES_SETTINGS,
  DEFAULT_THINK_ALIKE_SETTINGS,
  type QuizSettings
} from '@melee/protocol/game'
import {
  DEFAULT_LIGHTS_WINDOW_MS,
  MAX_LIGHTS_WINDOW_MS,
  MIN_LIGHTS_WINDOW_MS
} from '@melee/protocol/lights'
import {
  type MatchsticksGoal,
  matchsticksGoals
} from '@melee/protocol/matchsticks'
import {
  MYSTERY_WORD_MAX_LENGTH,
  MYSTERY_WORD_MIN_LENGTH
} from '@melee/protocol/mystery-word'
import { type PuzzleKind, puzzleKinds } from '@melee/protocol/puzzles'
import {
  isAskedInEveryLanguage,
  questionCategories,
  questionLanguages
} from '@melee/protocol/question'
import {
  type AnswerMode,
  answerModes,
  DEFAULT_MODE_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'
import { SCALE_ROUND_MS } from '@melee/protocol/scale'
import { MAX_SLATE_ITEMS, MIN_SLATE_ITEMS } from '@melee/protocol/slate'
import { SWATCH_SHOW_MS } from '@melee/protocol/swatch'
import {
  MAX_THINK_ALIKE_ROUND_MS,
  MIN_THINK_ALIKE_ROUND_MS
} from '@melee/protocol/think-alike'
import {
  erasOfThemes,
  timelineEras,
  timelineThemes
} from '@melee/protocol/timeline'

import { pinsItsOwnFloor } from '@melee/core/blindtest/track-answers'
import {
  ESTIMATE_FORMATS,
  inEstimateFormat,
  isEstimateFormat
} from '@melee/core/estimate/estimate-format'
import {
  inReflexFormat,
  isReflexFormat,
  REFLEX_FORMATS
} from '@melee/core/reflex/reflex-format'
import {
  answerModesFor,
  isPlayableWithTeams
} from '@melee/core/room/game-capabilities'
import { isJudgedByHost, modeOfferedBy } from '@melee/core/room/game-modes'

import { tickedShown, tickedStored } from '@/helpers/none-means-every'
import { LanguageChoice } from '@/presentation/components/language-choice'
import { NumberField } from '@/presentation/components/number-field'
import { SegmentedControl } from '@/presentation/components/segmented-control'
import { Switch } from '@/presentation/components/switch'
import { ToggleGroup } from '@/presentation/components/toggle-group'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import {
  answerModeLabelKey,
  type PlainTranslationKey,
  questionCategoryKey
} from '@/presentation/i18n/translation'

import { DifficultyChoice } from './difficulty-choice'
import { HomeContentChoice } from './home-content-choice'
import { NO_LIMIT, NumberChoice, useDurationLabels } from './number-choice'
import { PetitBacSetup } from './petit-bac-setup'
import { SlateKeyEditor } from './slate-key-editor'
import { SlateLabelsEditor } from './slate-labels-editor'

import './settings-panel.sass'

const CLIP_DURATIONS_MS = [10_000, 20_000, 30_000] as const

/** How much of the clip the room hears: all of it, or a flash of it. */
const CLIP_WINDOWS_MS = [NO_LIMIT, 2_000, 1_000, 500] as const

/**
 * Longer than a clip at both ends: a question has to be read before it can be
 * answered, and a typed answer has to be spelled out where a pick is a press.
 */
const QUESTION_DURATIONS_MS = [15_000, 30_000, 60_000] as const

const PUZZLE_DURATIONS_MS = [30_000, 60_000, 120_000] as const

const TIMELINE_DURATIONS_MS = [30_000, 45_000, 90_000] as const

const BLACK_SQUARE_DURATIONS_MS = [45_000, 60_000, 90_000] as const

/** Fifteen seconds is a gut call, a minute is long enough to reason it out loud. */
const ESTIMATE_DURATIONS_MS = [15_000, 30_000, 60_000] as const

/** Five seconds is a gut call between the two, twenty lets the table argue the pair. */
const HIGHER_LOWER_DURATIONS_MS = [5_000, 10_000, 20_000] as const

/** One minute is a race to the word, four lets a table work through all six tries. */
const MYSTERY_WORD_DURATIONS_MS = [60_000, 120_000, 240_000] as const

/** Half a minute is a race for whatever word comes, a minute and a half lets a table hunt for the nine. */
const LONGEST_WORD_DURATIONS_MS = [30_000, 45_000, 90_000] as const

/** Three quarters of a minute is a race to the nearest, a minute and a half lets a table hunt for the exact count. */
const MAKE_NUMBER_DURATIONS_MS = [45_000, 60_000, 90_000] as const

/** Five seconds a clue is a dare on every rung, thirty lets the table argue each one out. */
const CLUE_DURATIONS_MS = [
  MIN_CLUE_DURATION_MS,
  DEFAULT_FIVE_CLUES_SETTINGS.clueDurationMs,
  20_000,
  MAX_CLUE_DURATION_MS
] as const

/** Fifteen seconds is a sprint, thirty a race the hands feel by the end. */
const LIGHTS_WINDOWS_MS = [
  MIN_LIGHTS_WINDOW_MS,
  DEFAULT_LIGHTS_WINDOW_MS,
  25_000,
  MAX_LIGHTS_WINDOW_MS
] as const

/** Ten seconds is the first word that comes, a minute lets a slower hand write it out. */
const THINK_ALIKE_DURATIONS_MS = [
  MIN_THINK_ALIKE_ROUND_MS,
  DEFAULT_THINK_ALIKE_SETTINGS.roundDurationMs,
  MAX_THINK_ALIKE_ROUND_MS
] as const

const MYSTERY_WORD_LENGTHS = Array.from(
  { length: MYSTERY_WORD_MAX_LENGTH - MYSTERY_WORD_MIN_LENGTH + 1 },
  (_, index) => MYSTERY_WORD_MIN_LENGTH + index
)

/** Fifteen seconds is a country the table knows, a minute a town it has to hunt for. */
const ATLAS_DURATIONS_MS = [15_000, 30_000, 60_000] as const

const SWATCH_REBUILD_MS = [10_000, 20_000, 30_000] as const

/** Fifteen seconds is a table that knows itself, a minute one that argues first. */
const MOST_LIKELY_DURATIONS_MS = [15_000, 30_000, 60_000] as const

const MATCHSTICKS_GOAL_KEYS = {
  biggest: 'matchsticks.goals.biggest',
  equation: 'matchsticks.goals.equation',
  smallest: 'matchsticks.goals.smallest'
} as const satisfies Record<MatchsticksGoal, PlainTranslationKey>

const asMatchsticksGoal = (
  value: string | number
): MatchsticksGoal | undefined =>
  matchsticksGoals.find((goal) => goal === value)

const PUZZLE_KIND_KEYS = {
  pipes: 'puzzles.kinds.pipes',
  slidingBlocks: 'puzzles.kinds.slidingBlocks',
  slidingTiles: 'puzzles.kinds.slidingTiles',
  tiling: 'puzzles.kinds.tiling'
} as const satisfies Record<PuzzleKind, PlainTranslationKey>

const asPuzzleKind = (value: string | number): PuzzleKind | undefined =>
  puzzleKinds.find((puzzle) => puzzle === value)

/** Thirty seconds is the sprint, a minute the default, five let everyone reach the hard board. */
const PUZZLES_ROUND_MS = [30_000, 60_000, 180_000] as const

const ANSWER_WINDOWS_MS = [5_000, 10_000, 20_000, NO_LIMIT] as const

/** The four questions the bank asks whoever is drawing from it. */
const QuestionBankSettings: React.FC<{
  game: QuizSettings
  isDisabled: boolean
  onChange: (game: QuizSettings) => void
}> = ({ game, isDisabled, onChange }) => {
  const translate = useTranslate()

  return (
    <>
      {/*
        The host's alone, and never the reader's: the interface locale is stored
        per device, so two players in one room can hold different ones and
        drawing from them would deal each player their own question. It opens on
        whatever the host was reading and moves independently after that — a
        room can play in French on an English console.
      */}
      <div
        className='fold'
        data-open={!isAskedInEveryLanguage(game.categories) || undefined}
        inert={isAskedInEveryLanguage(game.categories)}
      >
        <LanguageChoice
          isDisabled={isDisabled}
          label={translate('quiz.language')}
          languages={questionLanguages}
          onChange={(language) => {
            onChange({ ...game, language })
          }}
          value={game.language}
        />
      </div>
      <ToggleGroup
        className='question-subjects'
        isDisabled={isDisabled}
        label={translate('quiz.category.label')}
        tickAll={{
          every: translate('home.tickAll'),
          none: translate('home.untickAll')
        }}
        onSelectionChange={(keys) => {
          const categories = tickedStored({ every: questionCategories, keys })

          if (categories !== null) {
            onChange({ ...game, categories })
          }
        }}
        options={questionCategories.map((category) => ({
          label: translate(questionCategoryKey(category)),
          value: category
        }))}
        selectedKeys={tickedShown({
          every: questionCategories,
          ticked: game.categories
        })}
      />
      <DifficultyChoice
        isDisabled={isDisabled}
        onChange={(difficulty) => {
          onChange({ ...game, difficulty })
        }}
        value={game.difficulty}
      />
    </>
  )
}

const isAtlasDirection = (value: string): value is AtlasDirection =>
  atlasDirectionSchema.safeParse(value).success

const isAnswerMode = (value: string): value is AnswerMode =>
  answerModes.some((mode) => mode === value)

type SettingsPanelProps = {
  /** The socket is open. Every control here sends a frame, so none of them work without it. */
  isLive: boolean
  /**
   * A round is under way. Every number here still moves and lands on the next
   * round — the round on screen keeps the mode and the clock it opened with —
   * but the slate's sheet is what that round *is*, so its setup waits.
   */
  isRoundInPlay: boolean
  /** The lobby's stage carries the sheet's own setup, so the fold does not repeat it. */
  isSheetOnStage: boolean
  /** This console holds a seat, so a judged game is one it sits out rather than one somebody else judges. */
  isSeated: boolean
  /** Applied to the room as it is pressed; nothing here waits for the launch. */
  onChange: (settings: RoomSettings) => void
  /** Files one key on this tab; the room hears of it only when the sheets open. */
  onPrepareSlateKey: (itemIndex: number, key: string) => void
  /** The slate's answer key as this host prepared it, by item index. */
  preparedSlateKeys: readonly (string | null)[]
  settings: RoomSettings
}

/**
 * What the game on the shelf asks of a round — how it is answered, what it is
 * drawn from, how long it runs — reachable for as long as the game does. Every
 * one lands on the round after the one on screen.
 */
export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  isLive,
  isRoundInPlay,
  isSeated,
  isSheetOnStage,
  onChange,
  onPrepareSlateKey,
  preparedSlateKeys,
  settings
}) => {
  const translate = useTranslate()
  const isDisabled = !isLive
  const game = settings.game
  const mode = settings.mode
  const offeredModes = answerModesFor(game).filter((offered) =>
    isPlayableWithTeams({ mode: offered, teams: settings.teams })
  )
  const pinsItsOwnDifficulty =
    game?.kind === 'blindtest' && pinsItsOwnFloor(game.source)
  const offersLoneFinds = game?.kind === 'blacksquare' && mode.kind === 'typed'
  // Buzzer-moded and still nothing to hold: a reflex press takes no floor
  // and waits for no verdict, nor does a count stopping, and nobody buzzes a
  // challenge at all, so how long a player has to answer is a setting about a
  // moment neither has.
  const asksAnswerWindow =
    mode.kind === 'buzzer' &&
    game?.kind !== 'reflex' &&
    game?.kind !== 'innerclock' &&
    game?.kind !== 'challenge'
  const [lastAnswerWindowMs, setLastAnswerWindowMs] = useState(
    mode.kind === 'buzzer' ? mode.answerWindowMs : null
  )

  if (mode.kind === 'buzzer' && mode.answerWindowMs !== lastAnswerWindowMs) {
    setLastAnswerWindowMs(mode.answerWindowMs)
  }

  const offersModes = offeredModes.length > 1
  const editsSheet = !isSheetOnStage && !isRoundInPlay

  const { openEnded: openEndedSecondsLabel, seconds: secondsLabel } =
    useDurationLabels()

  return (
    <section className='settings-panel'>
      {/*
        Hidden rather than disabled when the game offers one mode: a control
        with a single segment asks the host to choose something they have no
        choice about.
      */}
      {game !== null && (
        <div
          className='fold'
          data-open={offersModes || undefined}
          inert={!offersModes}
        >
          <SegmentedControl
            className='answer-mode'
            isDisabled={isDisabled}
            label={translate('host.answerMode.label')}
            onChange={(next) => {
              if (isAnswerMode(next)) {
                onChange({ ...settings, mode: DEFAULT_MODE_SETTINGS[next] })
              }
            }}
            options={offeredModes.map((offered) => ({
              label: translate(answerModeLabelKey(offered)),
              mark: isJudgedByHost({ game: game.kind, mode: offered })
                ? translate(
                    isSeated ? 'host.judgedMark.you' : 'host.judgedMark.host'
                  )
                : undefined,
              value: offered
            }))}
            value={mode.kind}
          />
        </div>
      )}

      {game?.kind === 'atlas' && (
        <>
          <SegmentedControl
            className='atlas-direction'
            isDisabled={isDisabled}
            label={translate('atlas.direction.label')}
            onChange={(next) => {
              if (isAtlasDirection(next)) {
                const moved = { ...game, direction: next }

                onChange({
                  ...settings,
                  game: moved,
                  mode: modeOfferedBy({
                    game: moved,
                    preferred: DEFAULT_MODE_SETTINGS.choice
                  })
                })
              }
            }}
            options={atlasDirectionSchema.options.map((direction) => ({
              label: translate(`atlas.direction.${direction}`),
              value: direction
            }))}
            value={game.direction}
          />
          <ToggleGroup
            className='atlas-places'
            isDisabled={isDisabled}
            label={translate(`atlas.places.label.${game.direction}`)}
            onSelectionChange={(keys) => {
              const ticked = atlasPlacesSchema.options.filter((places) =>
                keys.has(places)
              )

              // The server refuses a map with nothing to draw from, so the
              // last kind stays ticked rather than being sent and bounced.
              if (ticked.length > 0) {
                onChange({ ...settings, game: { ...game, places: ticked } })
              }
            }}
            options={atlasPlacesSchema.options.map((places) => ({
              label: translate(`atlas.places.${places}`),
              value: places
            }))}
            selectedKeys={game.places}
          />
          <DifficultyChoice
            isDisabled={isDisabled}
            onChange={(difficulty) => {
              onChange({ ...settings, game: { ...game, difficulty } })
            }}
            value={game.difficulty}
          />
          <NumberChoice
            isDisabled={isDisabled}
            label={translate('atlas.roundDuration')}
            onChange={(roundDurationMs) => {
              onChange({ ...settings, game: { ...game, roundDurationMs } })
            }}
            optionLabel={secondsLabel}
            options={ATLAS_DURATIONS_MS}
            value={game.roundDurationMs}
          />
        </>
      )}

      {game?.kind === 'blindtest' && (
        <div
          className='fold'
          data-open={!pinsItsOwnDifficulty || undefined}
          inert={pinsItsOwnDifficulty}
        >
          <DifficultyChoice
            isDisabled={isDisabled}
            onChange={(difficulty) => {
              onChange({ ...settings, game: { ...game, difficulty } })
            }}
            value={game.difficulty}
          />
        </div>
      )}

      {game?.kind === 'buzzer' && (
        <Switch
          isDisabled={isDisabled}
          isSelected={game.locksOutOnMiss}
          label={translate('buzzer.lockout')}
          onChange={(locksOutOnMiss) => {
            onChange({ ...settings, game: { ...game, locksOutOnMiss } })
          }}
        />
      )}

      {game?.kind === 'slate' && (
        <>
          <div
            className='fold'
            data-open={!isSheetOnStage || undefined}
            inert={isSheetOnStage}
          >
            <NumberField
              className='item-count'
              isDisabled={isDisabled}
              label={translate('slate.items.label')}
              maxValue={MAX_SLATE_ITEMS}
              minValue={MIN_SLATE_ITEMS}
              onChange={(itemCount) => {
                if (Number.isInteger(itemCount)) {
                  onChange({ ...settings, game: { ...game, itemCount } })
                }
              }}
              value={game.itemCount}
            />
          </div>

          {/*
            The lobby's copy of the editor. Once the sheets are open the
            console carries one beside the answer key, sized to the sheet as it
            has grown.
          */}
          <div
            className='fold'
            data-open={editsSheet || undefined}
            inert={!editsSheet}
          >
            <SlateLabelsEditor
              isDisabled={isDisabled}
              itemCount={game.itemCount}
              labels={game.labels}
              onChange={(labels) => {
                onChange({ ...settings, game: { ...game, labels } })
              }}
            />
          </div>

          <div
            className='fold'
            data-open={editsSheet || undefined}
            inert={!editsSheet}
          >
            <SlateKeyEditor
              hint={translate('slate.key.hint')}
              isDisabled={false}
              itemCount={game.itemCount}
              keys={preparedSlateKeys}
              labels={game.labels}
              onSetKey={onPrepareSlateKey}
            />
          </div>
        </>
      )}

      {game?.kind === 'quiz' && (
        <QuestionBankSettings
          game={game}
          isDisabled={isDisabled}
          onChange={(next) => {
            onChange({ ...settings, game: next })
          }}
        />
      )}

      {game?.kind === 'blindtest' && (
        <NumberChoice
          isDisabled={isDisabled}
          label={translate('blindtest.hearing.label')}
          onChange={(chosen) => {
            onChange({
              ...settings,
              game: {
                ...game,
                clipWindowMs: chosen === NO_LIMIT ? null : chosen
              }
            })
          }}
          optionLabel={(windowMs) =>
            windowMs === NO_LIMIT
              ? translate('blindtest.hearing.whole')
              : secondsLabel(windowMs)
          }
          options={CLIP_WINDOWS_MS}
          value={game.clipWindowMs ?? NO_LIMIT}
        />
      )}

      {game?.kind === 'blindtest' && (
        <NumberChoice
          isDisabled={isDisabled}
          label={translate('blindtest.clip')}
          onChange={(roundDurationMs) => {
            onChange({ ...settings, game: { ...game, roundDurationMs } })
          }}
          optionLabel={secondsLabel}
          options={CLIP_DURATIONS_MS}
          value={game.roundDurationMs}
        />
      )}

      {game?.kind === 'quiz' && (
        <NumberChoice
          isDisabled={isDisabled}
          label={translate('quiz.duration')}
          onChange={(roundDurationMs) => {
            onChange({ ...settings, game: { ...game, roundDurationMs } })
          }}
          optionLabel={secondsLabel}
          options={QUESTION_DURATIONS_MS}
          value={game.roundDurationMs}
        />
      )}

      {game?.kind === 'matchsticks' && (
        <ToggleGroup
          className='matchsticks-goals'
          isDisabled={isDisabled}
          label={translate('matchsticks.goals.label')}
          onSelectionChange={(keys) => {
            const goals = [...keys]
              .map(asMatchsticksGoal)
              .filter((goal) => goal !== undefined)

            // A room is dealt at least one kind: unticking the last is a press
            // the server would refuse, so it is not sent.
            if (goals.length > 0) {
              onChange({ ...settings, game: { ...game, goals } })
            }
          }}
          options={matchsticksGoals.map((goal) => ({
            label: translate(MATCHSTICKS_GOAL_KEYS[goal]),
            value: goal
          }))}
          selectedKeys={game.goals}
        />
      )}

      {game?.kind === 'matchsticks' && (
        <NumberChoice
          isDisabled={isDisabled}
          label={translate('matchsticks.duration')}
          onChange={(roundDurationMs) => {
            onChange({ ...settings, game: { ...game, roundDurationMs } })
          }}
          optionLabel={secondsLabel}
          options={PUZZLE_DURATIONS_MS}
          value={game.roundDurationMs}
        />
      )}

      {game?.kind === 'blacksquare' && (
        <ToggleGroup
          className='black-square-domains'
          isDisabled={isDisabled}
          label={translate('blacksquare.domains.label')}
          onSelectionChange={(keys) => {
            const domains = blackSquareDomains.filter((domain) =>
              keys.has(domain)
            )

            if (domains.length > 0) {
              onChange({ ...settings, game: { ...game, domains } })
            }
          }}
          options={blackSquareDomains.map((domain) => ({
            label: translate(`blacksquare.domains.${domain}`),
            value: domain
          }))}
          selectedKeys={game.domains}
        />
      )}

      {game?.kind === 'blacksquare' && (
        <DifficultyChoice
          isDisabled={isDisabled}
          onChange={(difficulty) => {
            onChange({ ...settings, game: { ...game, difficulty } })
          }}
          value={game.difficulty}
        />
      )}

      {game?.kind === 'blacksquare' && (
        <NumberChoice
          isDisabled={isDisabled}
          label={translate('blacksquare.duration')}
          onChange={(roundDurationMs) => {
            onChange({ ...settings, game: { ...game, roundDurationMs } })
          }}
          optionLabel={secondsLabel}
          options={BLACK_SQUARE_DURATIONS_MS}
          value={game.roundDurationMs}
        />
      )}

      {game?.kind === 'blacksquare' && (
        <NumberField
          isDisabled={isDisabled}
          label={translate('blacksquare.answerCount.label')}
          maxValue={BLACK_SQUARE_CELL_COUNT}
          minValue={BLACK_SQUARE_MIN_ANSWER_COUNT}
          onChange={(answerCount) => {
            if (Number.isInteger(answerCount)) {
              onChange({ ...settings, game: { ...game, answerCount } })
            }
          }}
          value={game.answerCount}
        />
      )}

      {/* A spoken round has one team guessing, so every find there is its alone. */}
      {game?.kind === 'blacksquare' && (
        <div
          className='fold'
          data-open={offersLoneFinds || undefined}
          inert={!offersLoneFinds}
        >
          <Switch
            description={translate('blacksquare.lone.hint')}
            isDisabled={isDisabled}
            isSelected={game.doublesLoneFinds}
            label={translate('blacksquare.lone.label')}
            onChange={(doublesLoneFinds) => {
              onChange({ ...settings, game: { ...game, doublesLoneFinds } })
            }}
          />
        </div>
      )}

      {game?.kind === 'petitbac' && (
        <PetitBacSetup
          game={game}
          isDisabled={isDisabled}
          onChange={(next) => {
            onChange({ ...settings, game: next })
          }}
        />
      )}

      {game?.kind === 'puzzles' && (
        <>
          <ToggleGroup
            className='puzzle-kinds'
            isDisabled={isDisabled}
            label={translate('puzzles.kinds.label')}
            onSelectionChange={(keys) => {
              const puzzles = [...keys]
                .map(asPuzzleKind)
                .filter((puzzle) => puzzle !== undefined)

              // A room is dealt at least one puzzle: unticking the last is a
              // press the server would refuse, so it is not sent.
              if (puzzles.length > 0) {
                onChange({ ...settings, game: { ...game, puzzles } })
              }
            }}
            options={puzzleKinds.map((puzzle) => ({
              label: translate(PUZZLE_KIND_KEYS[puzzle]),
              value: puzzle
            }))}
            selectedKeys={game.puzzles}
          />
          <NumberChoice
            isDisabled={isDisabled}
            label={translate('puzzles.duration')}
            onChange={(roundDurationMs) => {
              onChange({ ...settings, game: { ...game, roundDurationMs } })
            }}
            optionLabel={secondsLabel}
            options={PUZZLES_ROUND_MS}
            value={game.roundDurationMs}
          />
        </>
      )}

      {game?.kind === 'scale' && (
        <NumberChoice
          isDisabled={isDisabled}
          label={translate('scale.roundDuration')}
          onChange={(roundDurationMs) => {
            onChange({ ...settings, game: { ...game, roundDurationMs } })
          }}
          optionLabel={secondsLabel}
          options={SCALE_ROUND_MS}
          value={game.roundDurationMs}
        />
      )}

      {game?.kind === 'swatch' && (
        <>
          <NumberChoice
            isDisabled={isDisabled}
            label={translate('swatch.showDuration')}
            onChange={(showMs) => {
              onChange({ ...settings, game: { ...game, showMs } })
            }}
            optionLabel={secondsLabel}
            options={SWATCH_SHOW_MS}
            value={game.showMs}
          />
          <NumberChoice
            isDisabled={isDisabled}
            label={translate('swatch.rebuildDuration')}
            onChange={(roundDurationMs) => {
              onChange({ ...settings, game: { ...game, roundDurationMs } })
            }}
            optionLabel={secondsLabel}
            options={SWATCH_REBUILD_MS}
            value={game.roundDurationMs}
          />
        </>
      )}

      {(game?.kind === 'estimate' || game?.kind === 'higherlower') && (
        <>
          <SegmentedControl
            className='estimate-format'
            isDisabled={isDisabled}
            label={translate('estimate.format.label')}
            onChange={(next) => {
              if (isEstimateFormat(next)) {
                const moved = inEstimateFormat({ format: next, game })

                onChange({
                  ...settings,
                  game: moved,
                  lineUp:
                    settings.lineUpAt === null
                      ? settings.lineUp
                      : settings.lineUp.with(settings.lineUpAt, moved),
                  mode: modeOfferedBy({ game: moved, preferred: settings.mode })
                })
              }
            }}
            options={ESTIMATE_FORMATS.map((format) => ({
              label: translate(`estimate.format.${format}`),
              value: format
            }))}
            value={game.kind}
          />
          <div
            className='fold'
            data-open={game.kind === 'estimate' || undefined}
            inert={game.kind !== 'estimate'}
          >
            <ToggleGroup
              className='estimate-topics'
              isDisabled={isDisabled}
              label={translate('estimate.topics.label')}
              onSelectionChange={(keys) => {
                const ticked = QUANTITY_TOPICS.filter((topic) =>
                  keys.has(topic)
                )

                // The server refuses a game with nothing to ask, so the last
                // topic stays ticked rather than being sent and bounced.
                if (game.kind === 'estimate' && ticked.length > 0) {
                  onChange({ ...settings, game: { ...game, topics: ticked } })
                }
              }}
              options={QUANTITY_TOPICS.map((topic) => ({
                label: translate(`estimate.topics.${topic}`),
                value: topic
              }))}
              selectedKeys={
                game.kind === 'estimate' ? game.topics : QUANTITY_TOPICS
              }
            />
          </div>
          <DifficultyChoice
            isDisabled={isDisabled}
            onChange={(difficulty) => {
              onChange({ ...settings, game: { ...game, difficulty } })
            }}
            value={game.difficulty}
          />
          <NumberChoice
            isDisabled={isDisabled}
            label={translate(
              game.kind === 'estimate'
                ? 'estimate.roundDuration'
                : 'higherlower.roundDuration'
            )}
            onChange={(roundDurationMs) => {
              onChange({ ...settings, game: { ...game, roundDurationMs } })
            }}
            optionLabel={secondsLabel}
            options={
              game.kind === 'estimate'
                ? ESTIMATE_DURATIONS_MS
                : HIGHER_LOWER_DURATIONS_MS
            }
            value={game.roundDurationMs}
          />
        </>
      )}

      {game?.kind === 'mysteryword' && (
        <>
          <LanguageChoice
            isDisabled={isDisabled}
            label={translate('mysteryword.language')}
            languages={questionLanguages}
            onChange={(language) => {
              onChange({ ...settings, game: { ...game, language } })
            }}
            value={game.language}
          />
          <ToggleGroup
            className='mystery-word-lengths'
            isDisabled={isDisabled}
            label={translate('mysteryword.wordLength')}
            onSelectionChange={(keys) => {
              const ticked = MYSTERY_WORD_LENGTHS.filter((length) =>
                keys.has(String(length))
              )

              // A round needs a length to draw: the last one stays ticked.
              if (ticked.length > 0) {
                onChange({
                  ...settings,
                  game: { ...game, wordLengths: ticked }
                })
              }
            }}
            options={MYSTERY_WORD_LENGTHS.map((length) => ({
              label: String(length),
              value: String(length)
            }))}
            selectedKeys={game.wordLengths.map(String)}
          />
          <DifficultyChoice
            isDisabled={isDisabled}
            onChange={(difficulty) => {
              onChange({ ...settings, game: { ...game, difficulty } })
            }}
            value={game.difficulty}
          />
          <NumberChoice
            isDisabled={isDisabled}
            label={translate('mysteryword.roundDuration')}
            onChange={(roundDurationMs) => {
              onChange({ ...settings, game: { ...game, roundDurationMs } })
            }}
            optionLabel={secondsLabel}
            options={MYSTERY_WORD_DURATIONS_MS}
            value={game.roundDurationMs}
          />
        </>
      )}

      {game?.kind === 'longestword' && (
        <>
          <LanguageChoice
            isDisabled={isDisabled}
            label={translate('longestword.language')}
            languages={questionLanguages}
            onChange={(language) => {
              onChange({ ...settings, game: { ...game, language } })
            }}
            value={game.language}
          />
          <NumberChoice
            isDisabled={isDisabled}
            label={translate('longestword.roundDuration')}
            onChange={(roundDurationMs) => {
              onChange({ ...settings, game: { ...game, roundDurationMs } })
            }}
            optionLabel={secondsLabel}
            options={LONGEST_WORD_DURATIONS_MS}
            value={game.roundDurationMs}
          />
        </>
      )}

      {game?.kind === 'makenumber' && (
        <NumberChoice
          isDisabled={isDisabled}
          label={translate('makenumber.roundDuration')}
          onChange={(roundDurationMs) => {
            onChange({ ...settings, game: { ...game, roundDurationMs } })
          }}
          optionLabel={secondsLabel}
          options={MAKE_NUMBER_DURATIONS_MS}
          value={game.roundDurationMs}
        />
      )}

      {game?.kind === 'thinkalike' && (
        <>
          <LanguageChoice
            isDisabled={isDisabled}
            label={translate('thinkalike.language')}
            languages={questionLanguages}
            onChange={(language) => {
              onChange({ ...settings, game: { ...game, language } })
            }}
            value={game.language}
          />
          <DifficultyChoice
            isDisabled={isDisabled}
            onChange={(difficulty) => {
              onChange({ ...settings, game: { ...game, difficulty } })
            }}
            value={game.difficulty}
          />
          <NumberChoice
            isDisabled={isDisabled}
            label={translate('thinkalike.roundDuration')}
            onChange={(roundDurationMs) => {
              onChange({ ...settings, game: { ...game, roundDurationMs } })
            }}
            optionLabel={secondsLabel}
            options={THINK_ALIKE_DURATIONS_MS}
            value={game.roundDurationMs}
          />
        </>
      )}

      {game?.kind === 'fiveclues' && (
        <>
          <ToggleGroup
            className='five-clues-subjects'
            isDisabled={isDisabled}
            label={translate('fiveclues.subjects.label')}
            onSelectionChange={(keys) => {
              const ticked = fiveCluesSubjects.filter((subject) =>
                keys.has(subject)
              )

              if (ticked.length > 0) {
                onChange({ ...settings, game: { ...game, subjects: ticked } })
              }
            }}
            options={fiveCluesSubjects.map((subject) => ({
              label: translate(`fiveclues.subjects.${subject}`),
              value: subject
            }))}
            selectedKeys={game.subjects}
          />
          <DifficultyChoice
            isDisabled={isDisabled}
            onChange={(difficulty) => {
              onChange({ ...settings, game: { ...game, difficulty } })
            }}
            value={game.difficulty}
          />
          <NumberChoice
            isDisabled={isDisabled}
            label={translate('fiveclues.clueDuration')}
            onChange={(clueDurationMs) => {
              onChange({ ...settings, game: { ...game, clueDurationMs } })
            }}
            optionLabel={secondsLabel}
            options={CLUE_DURATIONS_MS}
            value={game.clueDurationMs}
          />
        </>
      )}

      {(game?.kind === 'reflex' || game?.kind === 'lights') && (
        <>
          <SegmentedControl
            className='reflex-format'
            isDisabled={isDisabled}
            label={translate('reflex.format.label')}
            onChange={(next) => {
              if (isReflexFormat(next)) {
                const moved = inReflexFormat({ format: next, game })

                onChange({
                  ...settings,
                  game: moved,
                  lineUp:
                    settings.lineUpAt === null
                      ? settings.lineUp
                      : settings.lineUp.with(settings.lineUpAt, moved),
                  mode: modeOfferedBy({ game: moved, preferred: settings.mode })
                })
              }
            }}
            options={REFLEX_FORMATS.map((format) => ({
              label: translate(`reflex.format.${format}`),
              value: format
            }))}
            value={game.kind}
          />
          <div
            className='fold'
            data-open={game.kind === 'lights' || undefined}
            inert={game.kind !== 'lights'}
          >
            <NumberChoice
              isDisabled={isDisabled}
              label={translate('lights.window')}
              onChange={(windowMs) => {
                if (game.kind === 'lights') {
                  onChange({ ...settings, game: { ...game, windowMs } })
                }
              }}
              optionLabel={secondsLabel}
              options={LIGHTS_WINDOWS_MS}
              value={
                game.kind === 'lights'
                  ? game.windowMs
                  : DEFAULT_LIGHTS_WINDOW_MS
              }
            />
          </div>
          <div
            className='fold'
            data-open={game.kind === 'lights' || undefined}
            inert={game.kind !== 'lights'}
          >
            <Switch
              isDisabled={isDisabled}
              isSelected={game.kind === 'lights' && game.hasTraps}
              label={translate('lights.hasTraps')}
              onChange={(hasTraps) => {
                if (game.kind === 'lights') {
                  onChange({ ...settings, game: { ...game, hasTraps } })
                }
              }}
            />
          </div>
        </>
      )}

      {game?.kind === 'mostlikely' && (
        <NumberChoice
          isDisabled={isDisabled}
          label={translate('mostlikely.roundDuration')}
          onChange={(roundDurationMs) => {
            onChange({ ...settings, game: { ...game, roundDurationMs } })
          }}
          optionLabel={secondsLabel}
          options={MOST_LIKELY_DURATIONS_MS}
          value={game.roundDurationMs}
        />
      )}

      {game?.kind === 'timeline' && (
        <>
          <ToggleGroup
            className='timeline-themes'
            isDisabled={isDisabled}
            label={translate('timeline.themes.label')}
            onSelectionChange={(keys) => {
              const themes = timelineThemes.filter((theme) => keys.has(theme))
              const held = erasOfThemes(themes)
              const eras = game.eras.filter((era) => held.includes(era))

              // An era the new themes hold too few events of goes, and a
              // choice left with none opens on every era they hold.
              if (themes.length > 0) {
                onChange({
                  ...settings,
                  game: {
                    ...game,
                    eras: eras.length > 0 ? eras : [...held],
                    themes
                  }
                })
              }
            }}
            options={timelineThemes.map((theme) => ({
              label: translate(`timeline.themes.${theme}`),
              value: theme
            }))}
            selectedKeys={game.themes}
          />
          <ToggleGroup
            className='timeline-eras'
            isDisabled={isDisabled}
            label={translate('timeline.eras.label')}
            onSelectionChange={(keys) => {
              const eras = timelineEras.filter((era) => keys.has(era))

              if (eras.length > 0) {
                onChange({ ...settings, game: { ...game, eras } })
              }
            }}
            options={timelineEras.map((era) => ({
              isDisabled: !erasOfThemes(game.themes).includes(era),
              label: translate(`timeline.eras.${era}`),
              value: era
            }))}
            selectedKeys={game.eras}
          />
        </>
      )}

      {game?.kind === 'timeline' && (
        <DifficultyChoice
          isDisabled={isDisabled}
          onChange={(difficulty) => {
            onChange({ ...settings, game: { ...game, difficulty } })
          }}
          value={game.difficulty}
        />
      )}

      {game?.kind === 'timeline' && (
        <NumberChoice
          isDisabled={isDisabled}
          label={translate('timeline.duration')}
          onChange={(roundDurationMs) => {
            onChange({ ...settings, game: { ...game, roundDurationMs } })
          }}
          optionLabel={secondsLabel}
          options={TIMELINE_DURATIONS_MS}
          value={game.roundDurationMs}
        />
      )}

      {game !== null && 'homeContent' in game && (
        <HomeContentChoice
          homeCountry={game.homeCountry}
          isDisabled={isDisabled}
          isMusic={game.kind === 'blindtest'}
          onChange={(homeContent) => {
            onChange({ ...settings, game: { ...game, homeContent } })
          }}
          value={game.homeContent}
        />
      )}

      <div
        className='fold'
        data-open={asksAnswerWindow || undefined}
        inert={!asksAnswerWindow}
      >
        <NumberChoice
          className='answer-window'
          isDisabled={isDisabled}
          label={translate('host.answerWindow.label')}
          onChange={(chosen) => {
            if (mode.kind === 'buzzer') {
              onChange({
                ...settings,
                mode: {
                  ...mode,
                  answerWindowMs: chosen === NO_LIMIT ? null : chosen
                }
              })
            }
          }}
          optionLabel={openEndedSecondsLabel}
          options={ANSWER_WINDOWS_MS}
          value={lastAnswerWindowMs ?? NO_LIMIT}
        />
      </div>
    </section>
  )
}
