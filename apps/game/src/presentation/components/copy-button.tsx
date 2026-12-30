import type React from 'react'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import type { PlainTranslationKey } from '@/presentation/i18n/translation'

import { Button } from './button'
import { CheckIcon, CopyIcon } from './icons'
import { COPY_OUTCOME_KEYS, COPY_STATES, useCopy } from './use-copy'

import './copy-button.sass'

type CopyButtonProps = Pick<
  React.ComponentProps<typeof Button>,
  'aria-describedby' | 'isDisabled'
> & {
  /** Names what is copied — the code, the link — never a bare *copy*. */
  label: PlainTranslationKey
  /** What lands in the clipboard; a press while it is still empty copies nothing. */
  value: string
}

/**
 * The label is the whole feedback, which is why it is the button's own text
 * rather than a note beside it: a control that renames itself to "Copied" is
 * announced to a screen reader on the press it just took, and takes no room on
 * the screen when it has nothing to say.
 *
 * The word stays beside the glyph rather than giving way to it. Both a child
 * and a grandparent are expected here, and a bare icon asks them to already
 * know what it means.
 *
 * It names what it copies rather than saying *this*, because the code and the
 * link sit side by side on the invitation and a host sending one has to know
 * which they are holding.
 */
export const CopyButton: React.FC<CopyButtonProps> = ({
  label,
  value,
  ...props
}) => {
  const translate = useTranslate()
  const { copy, outcome, state } = useCopy()

  return (
    <Button
      {...props}
      className='copy-button'
      data-outcome={outcome}
      onPress={() => {
        if (value !== '') {
          void copy(value)
        }
      }}
      size='small'
      variant='outlined'
    >
      {state === 'copied' ? <CheckIcon /> : <CopyIcon />}
      <span className='copy-words'>
        {COPY_STATES.map((each) => (
          <span
            aria-hidden={each !== state || undefined}
            className='control-label'
            data-shown={each === state || undefined}
            key={each}
          >
            {translate(each === 'idle' ? label : COPY_OUTCOME_KEYS[each])}
          </span>
        ))}
      </span>
    </Button>
  )
}
