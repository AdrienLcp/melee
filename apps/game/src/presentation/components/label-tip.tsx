import type React from 'react'
import { Children, isValidElement } from 'react'
import { Tooltip, TooltipTrigger } from 'react-aria-components'

import './label-tip.sass'

type LabelTipProps = {
  /** The press, focusable, that the tip names. */
  children: React.ReactElement
  /** What the press does, said on hover and keyboard focus. */
  label: string | undefined
  /** Whether the press shows no words of its own, so its name needs saying. */
  isShown: boolean
}

const saysWords = (node: React.ReactNode): boolean =>
  Children.toArray(node).some((child) =>
    typeof child === 'string' || typeof child === 'number'
      ? String(child).trim() !== ''
      : isValidElement<{ children?: React.ReactNode }>(child) &&
        saysWords(child.props.children)
  )

/** Whether a press drawn from these children names itself in words. */
export const isWordless = (
  children: React.ReactNode | ((values: never) => React.ReactNode)
): boolean => typeof children !== 'function' && !saysWords(children)

/**
 * The name of a press that shows only a glyph, written beside it on hover
 * and keyboard focus — what its `aria-label` already says to a screen reader.
 */
export const LabelTip: React.FC<LabelTipProps> = ({
  children,
  isShown,
  label
}) =>
  isShown && label !== undefined ? (
    <TooltipTrigger closeDelay={0} delay={400}>
      {children}
      <Tooltip className='label-tip' offset={6} placement='top'>
        {label}
      </Tooltip>
    </TooltipTrigger>
  ) : (
    children
  )
