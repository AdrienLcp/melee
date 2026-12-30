import { copyText } from '@adrienlcp/browser'
import { useEffect, useState } from 'react'

import type { PlainTranslationKey } from '@/presentation/i18n/translation'

/** Long enough to be read from where the host is standing, gone before the next glance. */
const CONFIRMATION_MS = 2_000

export const COPY_STATES = ['idle', 'copied', 'failed'] as const

export type CopyState = (typeof COPY_STATES)[number]

export const COPY_OUTCOME_KEYS: Record<
  Exclude<CopyState, 'idle'>,
  PlainTranslationKey
> = {
  copied: 'invite.copied',
  failed: 'invite.copyFailed'
}

/** Copies a text, and says for a moment how it went. */
export const useCopy = () => {
  const [state, setState] = useState<CopyState>('idle')
  const [hasCopied, setHasCopied] = useState(false)

  useEffect(() => {
    if (state === 'idle') {
      return
    }

    const timer = window.setTimeout(() => {
      setState('idle')
    }, CONFIRMATION_MS)

    return () => {
      window.clearTimeout(timer)
    }
  }, [state])

  return {
    copy: async (value: string): Promise<void> => {
      const copied = await copyText(value)

      setHasCopied(true)
      setState(copied.status === 'success' ? 'copied' : 'failed')
    },
    /** `undefined` until the first press, so a page laying the press down plays nothing. */
    outcome: hasCopied ? state : undefined,
    state
  }
}
