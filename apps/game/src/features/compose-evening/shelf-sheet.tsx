import type React from 'react'
import {
  Button as AriaButton,
  Dialog,
  Heading,
  Modal,
  ModalOverlay
} from 'react-aria-components'

import type { GameKind, ShelvedGame } from '@melee/protocol/game'

import { cardOf } from '@melee/core/room/shelf-cards'
import {
  gamesOfFamily,
  hostTools,
  shelfFamilies
} from '@melee/core/room/shelf-families'

import { Button } from '@/presentation/components/button'
import { GameIcon, MinusIcon, PlusIcon } from '@/presentation/components/icons'
import { LabelTip } from '@/presentation/components/label-tip'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey, gameTaglineKey } from '@/presentation/i18n/translation'

import './shelf-sheet.sass'

type ShelfSheetProps = {
  /** The line-up's games, entry by entry: what each spine counts. */
  games: readonly GameKind[]
  isOpen: boolean
  onAdd: (game: ShelvedGame) => void
  onOpenChange: (isOpen: boolean) => void
  /** Takes back the last card of `game`, so a press too many is undone here. */
  onRemoveLast: (game: ShelvedGame) => void
}

/**
 * The shelf as a sheet rising over the ticket, by family, the host's tools
 * last. A press adds a card and leaves the sheet up, the spine counting the
 * cards of its game, so a host adds three games in three presses, and the
 * minus beside a counted game takes its last one back; _OK_, a press on the
 * veil or Escape lets it down.
 */
export const ShelfSheet: React.FC<ShelfSheetProps> = ({
  games,
  isOpen,
  onAdd,
  onOpenChange,
  onRemoveLast
}) => {
  const translate = useTranslate()
  const rows = [
    ...shelfFamilies.map((family) => ({
      games: gamesOfFamily[family],
      title: translate(`home.families.${family}`)
    })),
    { games: hostTools, title: translate('home.hostTools') }
  ]

  return (
    <ModalOverlay
      className='shelf-sheet-veil'
      isDismissable
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      <Modal className='shelf-sheet'>
        <Dialog className='shelf-dialog'>
          <header className='shelf-top'>
            <Heading slot='title'>{translate('compose.shelf.title')}</Heading>
            <Button
              onPress={() => {
                onOpenChange(false)
              }}
            >
              {translate('compose.shelf.done')}
            </Button>
          </header>
          <div className='shelf-rows'>
            {rows.map((row) => (
              <section className='shelf-family' key={row.title}>
                <h3 className='family-title'>{row.title}</h3>
                <div className='family-games'>
                  {row.games.map((game) => {
                    const count = games.filter(
                      (kind) => cardOf(kind) === game
                    ).length

                    const name = translate(gameNameKey(game))
                    const removeLabel = translate('compose.shelf.removeOne', {
                      name
                    })

                    return (
                      <div
                        className='pick-slot'
                        data-count={count || undefined}
                        key={game}
                        style={{
                          '--spine': `var(--spine-${game})`,
                          '--spine-ink': `var(--on-spine-${game})`
                        }}
                      >
                        <AriaButton
                          className='pick'
                          onPress={() => {
                            onAdd(game)
                          }}
                        >
                          <span className='pick-count' key={count}>
                            {count === 0 ? <PlusIcon /> : count}
                          </span>
                          <GameIcon game={game} />
                          <span className='pick-text'>
                            <span className='pick-name'>{name}</span>
                            <span className='pick-tagline'>
                              {translate(gameTaglineKey(game))}
                            </span>
                          </span>
                        </AriaButton>
                        <LabelTip isShown label={removeLabel}>
                          <AriaButton
                            aria-label={removeLabel}
                            className='unpick'
                            isDisabled={count === 0}
                            onPress={() => {
                              onRemoveLast(game)
                            }}
                          >
                            <MinusIcon />
                          </AriaButton>
                        </LabelTip>
                      </div>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
