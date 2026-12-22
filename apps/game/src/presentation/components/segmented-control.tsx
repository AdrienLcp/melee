import { composeClassName } from '@adrienlcp/react-aria'
import type React from 'react'
import { useId } from 'react'
import {
  Label,
  RadioButton,
  RadioField,
  RadioGroup,
  type RadioGroupProps,
  Text
} from 'react-aria-components'

import { SelectionIndicator } from './selection-indicator'

import './segmented-control.sass'

type SegmentedControlOption = {
  /** A drawing before the label, hidden from a reader: the label already says it. */
  glyph?: React.ReactNode
  /** Closed for now while the rest of the strip stays live: struck out, and skipped by the arrows. */
  isDisabled?: boolean
  label: string
  /** A word printed under the label, read with it: what choosing this one commits the room to. */
  mark?: string
  value: string
}

type SegmentedControlProps = Omit<
  RadioGroupProps,
  'children' | 'orientation'
> & {
  /** Said under the segments, and read with the group: what the chosen option does. */
  description?: string
  /** Shown above the segments; a radio group without one is unreachable by name. */
  label: string
  /** Rendered in order, one segment each. */
  options: readonly SegmentedControlOption[]
}

/**
 * A radio group wearing a segmented control's clothes. The alternative,
 * `ToggleButtonGroup`, models "several independent toggles that happen to be
 * limited to one" — a screen reader announces the difference, and this is a
 * choice among alternatives.
 *
 * `RadioField` + `RadioButton` rather than `Radio`, which react-aria deprecated
 * for the pair — the same split `Switch` already took here. The field is the
 * one that carries `value`, and the button is the one that carries hover, press
 * and focus, so `segment` goes on the button and the field is laid out away.
 */
export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  className,
  description,
  label,
  options,
  ...props
}) => {
  const strip = useId()

  return (
    <RadioGroup
      {...props}
      className={composeClassName(className, 'segmented-control')}
      orientation='horizontal'
    >
      <Label>{label}</Label>
      <div className='segments' data-one-answer>
        {options.map((option) => (
          <RadioField
            className='segment-field'
            isDisabled={option.isDisabled}
            key={option.value}
            value={option.value}
          >
            <RadioButton className='segment'>
              {({ isSelected }) => (
                <>
                  {isSelected && <SelectionIndicator strip={strip} />}
                  {option.glyph}
                  {option.label}
                  {option.mark !== undefined && (
                    <span className='mark'>{option.mark}</span>
                  )}
                </>
              )}
            </RadioButton>
          </RadioField>
        ))}
      </div>
      {description !== undefined && (
        <Text className='description' key={description} slot='description'>
          {description}
        </Text>
      )}
    </RadioGroup>
  )
}
