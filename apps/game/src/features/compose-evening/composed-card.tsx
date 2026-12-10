import type React from 'react'
import { useRef, useState } from 'react'
import {
  Button as AriaButton,
  Disclosure,
  DisclosurePanel,
  GridListItem,
  Group,
  Input,
  NumberField
} from 'react-aria-components'

import type { RoomSettings } from '@melee/protocol/room'
import { LINE_UP_TOURS_MAX } from '@melee/protocol/room'
import type { TrackSource } from '@melee/protocol/track'

import { cardOf } from '@melee/core/room/shelf-cards'

import { PlaylistPicker } from '@/features/host/playlist-picker'
import { SettingsPanel } from '@/features/host/settings-panel'
import { Button } from '@/presentation/components/button'
import {
  ChevronIcon,
  CrossIcon,
  GameIcon,
  GripIcon,
  MinusIcon,
  PlusIcon,
  VariantIcon
} from '@/presentation/components/icons'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { answerModeLabelKey } from '@/presentation/i18n/translation'

import type { ComposedCard as Card } from './use-composition'

import './composed-card.sass'

type ComposedCardProps = {
  card: Card
  /** The settings the card's entry is set on, as the lobby's page of the entry reads them. */
  entrySettings: RoomSettings
  isOpen: boolean
  /** What the card is called: its game, and what sets it apart from another of the same game. */
  name: string
  onOpenChange: (isOpen: boolean) => void
  onRemove: () => void
  onSettingsChange: (settings: RoomSettings) => void
  onSourceChange: (source: TrackSource) => void
  onToursChange: (tours: number) => void
  onVariant: () => void
  /** How many passes of the list the card plays in. */
  tours: number
  /** Which card of its game it is, from 0: the second on wears a pattern. */
  variant: number
}

/**
 * One line-up entry on the ticket: its grip, its game, how many passes it
 * plays in, and folded under it the entry's own settings — the lobby's, fed
 * the same way — then a variant of it and its removal.
 */
export const ComposedCard: React.FC<ComposedCardProps> = ({
  card,
  entrySettings,
  isOpen,
  name,
  onOpenChange,
  onRemove,
  onSettingsChange,
  onSourceChange,
  onToursChange,
  onVariant,
  tours,
  variant
}) => {
  const translate = useTranslate()
  const head = useRef<HTMLDivElement>(null)
  const [isLeaving, setIsLeaving] = useState(false)
  const entry = entrySettings.game

  // The card slides out first, and leaves the list once its motion is done.
  const leave = async () => {
    setIsLeaving(true)
    await new Promise(requestAnimationFrame)
    const row = head.current?.parentElement
    // Settled, not resolved: the arrival a leave replaces is cancelled.
    await Promise.allSettled(
      (row?.getAnimations() ?? []).map((motion) => motion.finished)
    )
    onRemove()
  }

  if (entry === null) {
    return null
  }

  const game = cardOf(entry.kind)
  const modeName = translate(answerModeLabelKey(entrySettings.mode.kind))

  return (
    <GridListItem
      className='composed-card'
      data-leaving={isLeaving || undefined}
      data-open={isOpen || undefined}
      id={card.id}
      style={{
        '--spine': `var(--spine-${game})`,
        '--spine-ink': `var(--on-spine-${game})`
      }}
      textValue={name}
    >
      <div className='card-head' data-variant={variant || undefined} ref={head}>
        <AriaButton
          aria-label={translate('compose.entry.drag', { name })}
          className='grip'
          slot='drag'
        >
          <GripIcon />
        </AriaButton>
        <AriaButton
          aria-expanded={isOpen}
          className='card-toggle'
          onPress={() => {
            onOpenChange(!isOpen)
          }}
        >
          <GameIcon game={game} />
          <span className='card-name'>{name}</span>
          <span className='card-mode'>{modeName}</span>
          <ChevronIcon />
        </AriaButton>
        <NumberField
          aria-label={translate('compose.entry.tours')}
          className='tours'
          maxValue={LINE_UP_TOURS_MAX}
          minValue={1}
          onChange={(value) => {
            if (Number.isFinite(value)) {
              onToursChange(value)
            }
          }}
          value={tours}
        >
          <Group className='tours-group'>
            <AriaButton
              aria-label={translate('compose.entry.fewerTours')}
              className='step'
              slot='decrement'
            >
              <MinusIcon />
            </AriaButton>
            <span aria-hidden='true' className='times'>
              {translate('compose.entry.times')}
            </span>
            <Input className='tours-figure' key={tours} />
            <AriaButton
              aria-label={translate('compose.entry.moreTours')}
              className='step'
              slot='increment'
            >
              <PlusIcon />
            </AriaButton>
          </Group>
        </NumberField>
      </div>
      <Disclosure
        className='card-fold'
        isExpanded={isOpen}
        onExpandedChange={onOpenChange}
      >
        <DisclosurePanel className='card-body'>
          <div className='card-body-content'>
            <div className='card-settings'>
              {entry.kind === 'blindtest' && (
                <PlaylistPicker
                  onSourceChange={onSourceChange}
                  settings={entry}
                />
              )}
              <SettingsPanel
                isLive
                isRoundInPlay={false}
                isSeated={false}
                isSheetOnStage
                onChange={onSettingsChange}
                onPrepareSlateKey={() => undefined}
                preparedSlateKeys={[]}
                settings={entrySettings}
              />
            </div>
            <div className='card-tools'>
              <Button
                icon={<VariantIcon />}
                onPress={onVariant}
                size='small'
                variant='underlined'
              >
                {translate('compose.entry.variant')}
              </Button>
              <Button
                icon={<CrossIcon />}
                onPress={() => {
                  void leave()
                }}
                size='small'
                variant='underlined'
              >
                {translate('compose.entry.remove')}
              </Button>
            </div>
          </div>
        </DisclosurePanel>
      </Disclosure>
    </GridListItem>
  )
}
