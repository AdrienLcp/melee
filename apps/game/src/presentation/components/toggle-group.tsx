import { composeClassName } from '@adrienlcp/react-aria'
import type React from 'react'
import { useId, useState } from 'react'
import {
  Label,
  ToggleButton,
  ToggleButtonGroup,
  type ToggleButtonGroupProps
} from 'react-aria-components'

import { Button } from './button'
import { CheckIcon } from './icons'
import { SelectionIndicator } from './selection-indicator'

import './toggle-group.sass'

type ToggleGroupOption = {
  /** Shown and refused: an option the rest of the choice leaves no room for. */
  isDisabled?: boolean
  label: string
  value: string
}

type ToggleGroupProps = Omit<
  ToggleButtonGroupProps,
  'children' | 'selectionMode'
> & {
  /** Shown above the segments; a group without one is unreachable by name. */
  label: string
  /** Rendered in order, one segment each. */
  options: readonly ToggleGroupOption[]
  /**
   * `single` is for one answer that may also be none — pressing the chosen
   * segment again lets go of it, which a radio group cannot do. Without that
   * empty state the question belongs to `SegmentedControl`.
   */
  selectionMode?: 'multiple' | 'single'
  /**
   * The names of two presses under the strip that tick every option and
   * none, for a long list of several answers. A list whose empty choice
   * means every option shows none ticked after the second, and stores
   * nothing until one is ticked again.
   */
  tickAll?: { every: string; none: string }
}

/**
 * `SegmentedControl`'s sibling, for a question with more than one answer. This
 * is the case `ToggleButtonGroup` was built for — several independent toggles —
 * where the segmented control deliberately uses a radio group instead, because
 * a screen reader announces the difference and one answer is not several.
 *
 * They wear the same tray: `styles/_strip.sass` holds it, and both include
 * it. A strip holding several answers inks each ticked stamp and checks it
 * rather than lifting it out, so *several* never reads as *the* answer.
 */
export const ToggleGroup: React.FC<ToggleGroupProps> = ({
  className,
  label,
  options,
  selectionMode = 'multiple',
  tickAll,
  ...props
}) => {
  const [isCleared, setIsCleared] = useState(false)
  const choose: NonNullable<ToggleGroupProps['onSelectionChange']> = (keys) => {
    setIsCleared(false)
    props.onSelectionChange?.(keys)
  }
  // `RadioGroup` hands its `Label` an id through context and `ToggleButtonGroup`
  // does not, so the association is made here rather than assumed.
  const labelId = useId()
  const strip = useId()
  const holdsOneAnswer = selectionMode === 'single'

  const group = (
    <ToggleButtonGroup
      {...props}
      aria-labelledby={labelId}
      className={composeClassName(className, 'toggle-group')}
      onSelectionChange={choose}
      selectedKeys={isCleared ? [] : props.selectedKeys}
      selectionMode={selectionMode}
    >
      <Label id={labelId}>{label}</Label>
      <div className='segments' data-one-answer={holdsOneAnswer || undefined}>
        {options.map((option) => (
          <ToggleButton
            className='segment'
            id={option.value}
            isDisabled={option.isDisabled}
            key={option.value}
          >
            {({ isSelected }) => (
              <>
                {holdsOneAnswer && isSelected && (
                  <SelectionIndicator strip={strip} />
                )}
                {!holdsOneAnswer && <CheckIcon className='tick' />}
                {option.label}
              </>
            )}
          </ToggleButton>
        ))}
      </div>
    </ToggleButtonGroup>
  )

  if (tickAll === undefined) {
    return group
  }

  return (
    <div className='toggle-group-with-presets'>
      {group}
      <div className='presets'>
        <Button
          isDisabled={props.isDisabled}
          onPress={() => {
            choose(
              new Set(
                options
                  .filter((option) => option.isDisabled !== true)
                  .map((option) => option.value)
              )
            )
          }}
          size='small'
          variant='underlined'
        >
          {tickAll.every}
        </Button>
        <Button
          isDisabled={props.isDisabled}
          onPress={() => {
            choose(new Set())
            setIsCleared(true)
          }}
          size='small'
          variant='underlined'
        >
          {tickAll.none}
        </Button>
      </div>
    </div>
  )
}
