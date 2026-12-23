import type React from 'react'
import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { Button } from './button'
import { Link } from './link'

import './asked-twice.sass'

type AskedTwiceProps = {
  /** The exit it asks about: its label, what it costs and the words that confirm it. */
  exit: 'changeGame' | 'closeRoom' | 'endGame'
  /** Where confirming leads, for the exit that leaves the page. */
  href?: string
  isLive: boolean
  /** `false` once the room has nothing left to exit, which puts it back to asking. */
  isOffered?: boolean
  /**
   * Among the quiet presses under a stage measured to its last pixel: two
   * underlined words trading in place, with no line of warning to make room for.
   */
  isQuiet?: boolean
  onConfirm: () => void
}

/**
 * A press that costs the table its game, so the first one asks and only the
 * second acts. The confirm lands where the press asking for it was and takes
 * its focus, saying what it costs to whoever hears the screen, and the warning
 * unfolds under both.
 */
export const AskedTwice: React.FC<AskedTwiceProps> = ({
  exit,
  href,
  isLive,
  isOffered = true,
  isQuiet = false,
  onConfirm
}) => {
  const [isConfirming, setIsConfirming] = useState(false)
  const confirm = useRef<HTMLElement>(null)
  const warningId = useId()
  const translate = useTranslate()

  // A game that ends under an open menu folds the press away, and it must come
  // back asking rather than already confirming.
  if (!isOffered && isConfirming) {
    setIsConfirming(false)
  }

  return (
    <div className='asked-twice' data-confirming={isConfirming || undefined}>
      <div className='presses'>
        <Button
          className='ask'
          isDisabled={!isLive || isConfirming}
          onPress={() => {
            flushSync(() => {
              setIsConfirming(true)
            })
            confirm.current?.focus()
          }}
          variant={isQuiet ? 'underlined' : 'outlined'}
        >
          {translate(`host.${exit}.label`)}
        </Button>
        {href === undefined ? (
          <Button
            aria-describedby={isQuiet ? undefined : warningId}
            className='confirm'
            isDisabled={!isLive || !isConfirming}
            onPress={onConfirm}
            ref={(element) => {
              confirm.current = element
            }}
            variant={isQuiet ? 'underlined' : undefined}
          >
            {translate(`host.${exit}.confirm`)}
          </Button>
        ) : (
          <Link
            aria-describedby={isQuiet ? undefined : warningId}
            className='confirm'
            href={href}
            onPress={onConfirm}
            ref={(element) => {
              confirm.current = element
            }}
          >
            {translate(`host.${exit}.confirm`)}
          </Link>
        )}
      </div>
      {!isQuiet && (
        <p className='warning' id={warningId} inert={!isConfirming}>
          {translate(`host.${exit}.warning`)}
        </p>
      )}
    </div>
  )
}
