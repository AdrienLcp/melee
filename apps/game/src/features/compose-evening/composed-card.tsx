import type React from 'react'
import { useRef, useState } from 'react'
import {
  Button as AriaButton,
  Disclosure,
  DisclosurePanel,
  GridListItem
} from 'react-aria-components'

import type { RoomSettings } from '@melee/protocol/room'
import type { TrackSource } from '@melee/protocol/track'

import { cardOf } from '@melee/core/room/shelf-cards'

import { PlaylistPicker } from '@/features/host/playlist-picker'
import { SettingsPanel } from '@/features/host/settings-panel'
import {
  ChevronIcon,
  CopyIcon,
  CrossIcon,
  GameIcon,
  GripIcon
} from '@/presentation/components/icons'
import { LabelTip } from '@/presentation/components/label-tip'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { answerModeLabelKey } from '@/presentation/i18n/translation'

import type { ComposedCard as Card } from './use-composition'

import './composed-card.sass'

type ComposedCardProps = {
  card: Card
  /** The settings the card's entry is set on, as the lobby's page of the entry reads them. */
  entrySettings: RoomSettings
  /**
   * Whether its settings fold open under it, as on a phone. Otherwise a press
   * selects it, and the page shows its settings beside the list.
   */
  isFolding: boolean
  /** Open under it while folding, selected otherwise. */
  isOpen: boolean
  /** What the card is called: its game, and what sets it apart from another of the same game. */
  name: string
  onOpenChange: (isOpen: boolean) => void
  /** Copies the card, set as it is, right after it. */
  onDuplicate: () => void
  onRemove: () => void
  onSettingsChange: (settings: RoomSettings) => void
  onSourceChange: (source: TrackSource) => void
}

type ComposedCardSettingsProps = Pick<
  ComposedCardProps,
  'entrySettings' | 'onSettingsChange' | 'onSourceChange'
>

/** One entry's own settings — the lobby's, fed the same way. */
export const ComposedCardSettings: React.FC<ComposedCardSettingsProps> = ({
  entrySettings,
  onSettingsChange,
  onSourceChange
}) => {
  const entry = entrySettings.game

  return entry === null ? null : (
    <div className='card-settings'>
      {entry.kind === 'blindtest' && (
        <PlaylistPicker onSourceChange={onSourceChange} settings={entry} />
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
  )
}

/**
 * One line-up entry on the ticket: its grip, its game, a copy of it and its
 * removal, and its own settings — folded under it on a phone, beside the list
 * on a wider screen, where pressing it selects it.
 */
export const ComposedCard: React.FC<ComposedCardProps> = ({
  card,
  entrySettings,
  isFolding,
  isOpen,
  name,
  onDuplicate,
  onOpenChange,
  onRemove,
  onSettingsChange,
  onSourceChange
}) => {
  const translate = useTranslate()
  const head = useRef<HTMLDivElement>(null)
  const [isLeaving, setIsLeaving] = useState(false)
  const entry = entrySettings.game

  // The card slides out first, and leaves the list once its motion is done.
  const leave = async () => {
    setIsLeaving(true)
    await new Promise(requestAnimationFrame)
    // The head's parent is react-aria's gridcell; the motion is on the row.
    const row = head.current?.closest('.composed-card')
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
  const duplicateLabel = translate('compose.entry.duplicate', { name })
  const removeLabel = translate('compose.entry.remove', { name })

  return (
    <GridListItem
      className='composed-card'
      data-leaving={isLeaving || undefined}
      data-open={(isFolding && isOpen) || undefined}
      data-beside={!isFolding || undefined}
      data-shown={(!isFolding && isOpen) || undefined}
      id={card.id}
      style={{
        '--spine': `var(--spine-${game})`,
        '--spine-ink': `var(--on-spine-${game})`
      }}
      textValue={name}
    >
      <div className='card-head' ref={head}>
        <AriaButton
          aria-label={translate('compose.entry.drag', { name })}
          className='grip'
          slot='drag'
        >
          <GripIcon />
        </AriaButton>
        <AriaButton
          aria-current={!isFolding && isOpen ? 'true' : undefined}
          aria-expanded={isFolding ? isOpen : undefined}
          className='card-toggle'
          onPress={() => {
            onOpenChange(!isFolding || !isOpen)
          }}
        >
          <GameIcon game={game} />
          <span className='card-name'>{name}</span>
          <span className='card-mode'>{modeName}</span>
          <ChevronIcon />
        </AriaButton>
        <span className='card-actions'>
          <LabelTip isShown label={duplicateLabel}>
            <AriaButton
              aria-label={duplicateLabel}
              className='step'
              onPress={onDuplicate}
            >
              <CopyIcon />
            </AriaButton>
          </LabelTip>
          <LabelTip isShown label={removeLabel}>
            <AriaButton
              aria-label={removeLabel}
              className='step'
              onPress={() => {
                void leave()
              }}
            >
              <CrossIcon />
            </AriaButton>
          </LabelTip>
        </span>
      </div>
      {isFolding && (
        <Disclosure
          className='card-fold'
          isExpanded={isOpen}
          onExpandedChange={onOpenChange}
        >
          <DisclosurePanel className='card-body'>
            <div className='card-body-content'>
              <ComposedCardSettings
                entrySettings={entrySettings}
                onSettingsChange={onSettingsChange}
                onSourceChange={onSourceChange}
              />
            </div>
          </DisclosurePanel>
        </Disclosure>
      )}
    </GridListItem>
  )
}
