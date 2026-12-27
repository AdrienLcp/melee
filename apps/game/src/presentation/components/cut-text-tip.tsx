import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { Tooltip, TooltipTrigger } from 'react-aria-components'

import { useConnection } from '@/presentation/connection/connection-provider'

import './label-tip.sass'

const HOVER_DELAY_MS = 400
/** How long a tapped name stays written whole: a finger has no way to leave it. */
const TAPPED_FOR_MS = 2500

const isCut = (element: Element): element is HTMLElement =>
  element instanceof HTMLElement &&
  element.scrollWidth > element.clientWidth &&
  getComputedStyle(element).textOverflow === 'ellipsis'

/** The cut text under a pointer, or the first in the row it points at. */
const cutTextAt = (target: EventTarget | null): HTMLElement | null => {
  if (!(target instanceof Element)) {
    return null
  }

  const row = target.closest('li, button')

  return [target, ...(row?.querySelectorAll('*') ?? [])].find(isCut) ?? null
}

/** Whether a press opens a sheet, which the tip would be written over. */
const opensASheet = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest('[aria-expanded]') !== null

/**
 * The whole of any text a room's screen cuts on an ellipsis — a nickname
 * above all — written over it on hover, and for a moment on a tap. One
 * listener for every list, since a name is cut in some forty of them. A
 * screen reader already reads the text whole.
 */
export const CutTextTip: React.FC = () => {
  const isInARoom = useConnection() !== null
  const cut = useRef<HTMLElement>(null)
  const [text, setText] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isInARoom) {
      return
    }

    let timer: ReturnType<typeof setTimeout> | undefined

    const close = () => {
      clearTimeout(timer)
      cut.current = null
      setIsOpen(false)
    }

    const open = (element: HTMLElement) => {
      setText(element.textContent)
      setIsOpen(true)
    }

    const onPointerOver = ({ pointerType, target }: PointerEvent) => {
      if (pointerType !== 'mouse') {
        return
      }

      const element = cutTextAt(target)

      if (element === cut.current) {
        return
      }

      close()

      if (element !== null) {
        cut.current = element
        timer = setTimeout(() => {
          open(element)
        }, HOVER_DELAY_MS)
      }
    }

    const onClick = ({ target }: MouseEvent) => {
      const element = opensASheet(target) ? null : cutTextAt(target)

      close()

      if (element !== null) {
        cut.current = element
        open(element)
        timer = setTimeout(close, TAPPED_FOR_MS)
      }
    }

    // Captured: a press keeps its click from bubbling, and a list scrolls in
    // a box of its own.
    document.addEventListener('pointerover', onPointerOver, true)
    document.addEventListener('click', onClick, true)
    document.addEventListener('scroll', close, true)

    return () => {
      close()
      document.removeEventListener('pointerover', onPointerOver, true)
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('scroll', close, true)
    }
  }, [isInARoom])

  // The trigger wraps nothing: a tooltip reads whether it is open off one, and
  // is laid against the cut text rather than against a child.
  return (
    <TooltipTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
      <Tooltip
        className='label-tip'
        offset={6}
        placement='top'
        triggerRef={cut}
      >
        {text}
      </Tooltip>
    </TooltipTrigger>
  )
}
