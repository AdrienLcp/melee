import { composeClassName } from '@adrienlcp/react-aria'
import type React from 'react'
import {
  FieldError,
  Input,
  Label,
  TextField as ReactAriaTextField,
  type TextFieldProps as ReactAriaTextFieldProps,
  Text,
  TextArea
} from 'react-aria-components'

import { useLastShown } from './use-last-shown'

import './text-field.sass'

type TextFieldProps = ReactAriaTextFieldProps & {
  /** Forces the on-screen keyboard's letter case. `'characters'` for a room code. */
  autoCapitalize?: 'off' | 'characters'
  /** Guidance shown under the input, folding away for `errorMessage` while the field is invalid. */
  description?: React.ReactNode
  /**
   * What the on-screen keyboard's action key says and does. `'send'` on a
   * single-field form, which already submits on Enter — that key is then the
   * whole submit affordance, and the button below it can be under the keyboard
   * without costing anyone the round. `'next'` on a field whose Enter moves
   * to the following one rather than submitting anything.
   */
  enterKeyHint?: 'done' | 'go' | 'next' | 'send'
  errorMessage?: string
  /**
   * The input itself, for a form that hands the keyboard back to it after a
   * press on its button took the focus.
   */
  inputRef?: React.RefObject<HTMLElement | null>
  /**
   * Wraps a long line onto as many rows as it takes rather than scrolling it
   * out of sight, for a line meant to be read whole before it is sent. Enter
   * still inserts nothing: the value stays one line.
   */
  isMultiline?: boolean
  label: string
  placeholder?: string
  /**
   * The rows a multiline field opens on where `field-sizing` is unknown, and
   * grows from where it is. `2` by default; `1` for a word, which a taller
   * field leaves sitting at its top.
   */
  rows?: number
}

export const TextField: React.FC<TextFieldProps> = ({
  autoCapitalize,
  className,
  description,
  enterKeyHint,
  errorMessage,
  inputRef,
  isInvalid = false,
  isMultiline = false,
  label,
  placeholder,
  rows = 2,
  ...props
}) => {
  const leavingError = useLastShown(isInvalid ? (errorMessage ?? null) : null)
  const holdInput = (node: HTMLElement | null): void => {
    if (inputRef !== undefined) {
      inputRef.current = node
    }
  }

  return (
    <ReactAriaTextField
      {...props}
      className={composeClassName(className, 'text-field')}
      isInvalid={isInvalid}
    >
      <Label>{label}</Label>
      {isMultiline ? (
        <TextArea
          autoCapitalize={autoCapitalize}
          enterKeyHint={enterKeyHint}
          onKeyDown={refuseLineBreak}
          placeholder={placeholder}
          ref={holdInput}
          rows={rows}
          spellCheck={false}
        />
      ) : (
        <Input
          autoCapitalize={autoCapitalize}
          enterKeyHint={enterKeyHint}
          placeholder={placeholder}
          ref={holdInput}
          spellCheck={false}
        />
      )}
      {description !== undefined && (
        <Text
          className='react-aria-Text fold'
          data-open={!isInvalid || undefined}
          inert={isInvalid}
          slot='description'
        >
          <span>{description}</span>
        </Text>
      )}
      <div
        className='fold'
        data-open={isInvalid || undefined}
        inert={!isInvalid}
      >
        <div>
          {isInvalid ? (
            <FieldError>
              {errorMessage === undefined ? undefined : (
                <span role='alert'>{errorMessage}</span>
              )}
            </FieldError>
          ) : (
            <span className='react-aria-FieldError'>{leavingError}</span>
          )}
        </div>
      </div>
    </ReactAriaTextField>
  )
}

const refuseLineBreak = (event: React.KeyboardEvent): void => {
  if (event.key === 'Enter') {
    event.preventDefault()
  }
}
