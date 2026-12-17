import type React from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import type { GameKind } from '@melee/protocol/game'

import { longestRunWidth } from '@/helpers/answer-fitting'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey } from '@/presentation/i18n/translation'

import { drawnTitlesOf, GameTitles } from './game-titles'
import { SpineMark } from './spine-mark'
import { VisuallyHidden } from './visually-hidden'

import './podium.sass'

/** One place on the podium: a seat, or a winning team. */
export type PodiumEntry = {
  id: string
  isYou: boolean
  name: string
  /** The pawn standing on the card. */
  pawn: React.ReactNode
  rank: number
  /** The line under the name: the points, or the case on a track. */
  score: string
  /** The games it played best, in the evening's order; none draws nothing. */
  titles: readonly GameKind[]
}

/**
 * How a place's titles are printed under its card: `named`, each mark beside
 * the game's name while they fit two lines of the card's width, then the
 * marks alone; `marks`, the marks alone, the fourth turning into `+n`.
 */
export type PodiumTitles = 'marks' | 'named'

type PodiumProps = {
  entries: readonly PodiumEntry[]
  /**
   * Hears the games whose marks the podium prints with no name beside them —
   * the places whose titles outgrew their card — so the board can name those
   * marks once at its foot. Called with the whole set each time it changes.
   */
  onUnnamedChange?: (unnamed: ReadonlySet<GameKind>) => void
  titles: PodiumTitles
}

/**
 * Each place is one piece: its pawn standing on a card that carries the rank,
 * the name and the score, so nothing about a winner can sit apart from it.
 * The first stands in the middle and highest, a tie keeping its cards the
 * same height side by side. The titles a place won are printed under its
 * card, never a figure per game.
 */
export const Podium: React.FC<PodiumProps> = ({
  entries,
  onUnnamedChange,
  titles
}) => {
  const translate = useTranslate()
  const [unnamed, setUnnamed] = useState<
    ReadonlyMap<string, readonly GameKind[]>
  >(new Map())
  const hearUnnamed = useEffectEvent(
    (next: ReadonlyMap<string, readonly GameKind[]>) => {
      onUnnamedChange?.(new Set([...next.values()].flat()))
    }
  )

  useEffect(() => {
    hearUnnamed(unnamed)
  }, [unnamed])

  const report = ({
    id,
    kinds
  }: {
    id: string
    kinds: readonly GameKind[]
  }) => {
    setUnnamed((current) => {
      const held = current.get(id) ?? []

      if (
        held.length === kinds.length &&
        held.every((kind, at) => kind === kinds[at])
      ) {
        return current
      }

      return new Map(current).set(id, kinds)
    })
  }

  return (
    <ol
      className='podium-cards'
      data-count={entries.length}
      style={{
        '--podium-count': entries.length,
        '--podium-rows': entries.some(hasTitles) ? 2 : 1
      }}
    >
      {entries.map((entry, at) => (
        <li
          data-rank={entry.rank}
          data-you={entry.isYou || undefined}
          key={entry.id}
          style={{ '--podium-at': at }}
        >
          <span className='stand'>
            {entry.pawn}
            <span className='card'>
              <span className='rank'>
                {translate('player.final.rank', { rank: entry.rank })}
              </span>
              <span
                className='name'
                style={{ '--longest-word-width': longestRunWidth(entry.name) }}
              >
                {entry.name}
                {entry.isYou && (
                  <VisuallyHidden elementType='span'>{` (${translate('player.you')})`}</VisuallyHidden>
                )}
              </span>
              <span className='score'>{entry.score}</span>
            </span>
          </span>
          {hasTitles(entry) &&
            (titles === 'named' ? (
              <NamedTitles
                // Mounted anew for other titles, so it observes their chips.
                key={entry.titles.join(' ')}
                kinds={entry.titles}
                onUnnamed={(kinds) => {
                  report({ id: entry.id, kinds })
                }}
              />
            ) : (
              <span className='titles'>
                <GameTitles kinds={entry.titles} />
              </span>
            ))}
        </li>
      ))}
    </ol>
  )
}

const hasTitles = (entry: PodiumEntry): boolean => entry.titles.length > 0

/** The gap between two marks, in the titles' em (`game-titles.sass`). */
const MARK_GAP_EM = 0.2

/**
 * The titles named in words, laid over the same titles as marks alone: the
 * named list is always laid out, so whether it fits is read off it whatever
 * shows, and the two never chase each other. Folded, the marks keep to the
 * two lines the names had, the rest counted.
 */
const NamedTitles: React.FC<{
  kinds: readonly GameKind[]
  /** Hears the marks drawn bare: none while the names fit. */
  onUnnamed: (kinds: readonly GameKind[]) => void
}> = ({ kinds, onUnnamed }) => {
  const translate = useTranslate()
  const named = useRef<HTMLUListElement>(null)
  const marks = useRef<HTMLSpanElement>(null)
  const [fit, setFit] = useState<{ isFolded: boolean; marks: number }>({
    isFolded: false,
    marks: kinds.length
  })
  const hearUnnamed = useEffectEvent((next: readonly GameKind[]) => {
    onUnnamed(next)
  })

  useEffect(() => {
    const list = named.current

    if (list === null) {
      return
    }

    // Read off the chips' layout boxes, never the list's scroll size: a chip
    // still rising into place counts its travel in that, and folded the list
    // for good.
    const observer = new ResizeObserver(() => {
      const gap =
        MARK_GAP_EM * Number.parseFloat(getComputedStyle(list).fontSize)
      const mark = marks.current?.querySelector<HTMLElement>('.title')
      const perLine = Math.max(
        1,
        Math.floor(
          (list.clientWidth + gap) /
            ((mark?.offsetWidth ?? list.clientWidth) + gap)
        )
      )
      const isFolded = [...list.children].some(
        (chip) =>
          chip instanceof HTMLElement &&
          (chip.offsetTop + chip.offsetHeight > list.clientHeight + 1 ||
            chip.offsetLeft + chip.offsetWidth > list.clientWidth + 1)
      )

      setFit((current) =>
        current.isFolded === isFolded && current.marks === perLine * 2
          ? current
          : { isFolded, marks: perLine * 2 }
      )
    })

    // The chips too: the list is clamped, so content outgrowing it or
    // shrinking back into it can leave the list's own box unchanged.
    for (const box of [list, ...list.children]) {
      observer.observe(box)
    }

    return () => {
      observer.disconnect()
    }
  }, [])

  const drawn = drawnTitlesOf({ kinds, shown: fit.marks })

  useEffect(() => {
    hearUnnamed(fit.isFolded ? drawn : [])
  }, [drawn, fit.isFolded])

  return (
    <span className='titles' data-folded={fit.isFolded || undefined}>
      <ul aria-hidden={fit.isFolded || undefined} className='named' ref={named}>
        {kinds.map((kind, at) => (
          <li key={kind} style={{ '--title-at': at }}>
            <SpineMark game={kind} />
            {translate(gameNameKey(kind))}
          </li>
        ))}
      </ul>
      <span
        aria-hidden={!fit.isFolded || undefined}
        className='marks'
        ref={marks}
      >
        <GameTitles kinds={kinds} shown={fit.marks} />
      </span>
    </span>
  )
}
