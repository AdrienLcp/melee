import { classNames } from '@adrienlcp/react'
import type React from 'react'
import { useState } from 'react'
import { Button, Tooltip, TooltipTrigger } from 'react-aria-components'

type StatTipProps = {
  children: React.ReactNode
  className?: string
  /** Whether it is a label or a heading, which a dotted rule marks as explained. */
  isLabel?: boolean
  /** What the figure counts, said on hover, on keyboard focus and on a tap. */
  tip: string
}

/**
 * A figure of the back office and what it counts. Hover and focus are
 * react-aria's; a tap toggles it, since a touch screen has neither. A bare
 * press rather than the house `Button`: it carries a figure, not an action.
 */
export const StatTip: React.FC<StatTipProps> = ({
  children,
  className,
  isLabel = false,
  tip
}) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <TooltipTrigger
      closeDelay={0}
      delay={250}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
    >
      <Button
        className={classNames('stat-tip', className)}
        data-label={isLabel || undefined}
        onPress={(event) => {
          if (event.pointerType === 'touch') {
            setIsOpen((wasOpen) => !wasOpen)
          }
        }}
      >
        {children}
      </Button>
      <Tooltip className='stat-tooltip' offset={8} placement='top'>
        {tip}
      </Tooltip>
    </TooltipTrigger>
  )
}
