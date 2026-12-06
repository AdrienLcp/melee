import { useLayoutEffect, useRef } from 'react'

import { fadeOffAStillCopy } from './still-copy'

const COPY_CLASS = 'skeleton-leaving-copy'

/**
 * For a skeleton replaced where it stands by what it waited for: as it
 * unmounts — still in the page, the commit not done — a still copy of it is
 * laid over its box and faded off, so what lands is drawn under it rather than
 * cut in. Where the page goes with it, a copy laid inside the page would go
 * too, so the copy is of the whole page, laid beside it in the shell.
 */
export const useFadesOffWhenReplaced = <Element extends HTMLElement>({
  isPageReplaced = false
}: {
  /** The page the skeleton stands in is replaced with it. Defaults to `false`. */
  isPageReplaced?: boolean
} = {}): React.RefObject<Element | null> => {
  const ref = useRef<Element>(null)

  useLayoutEffect(() => {
    const skeleton = ref.current
    const element =
      isPageReplaced && skeleton !== null
        ? (skeleton.closest<HTMLElement>('.app-shell > *') ?? skeleton)
        : skeleton

    return () => {
      if (
        element?.isConnected === true &&
        element.getClientRects().length > 0 &&
        getComputedStyle(element).opacity !== '0'
      ) {
        fadeOffAStillCopy({
          className: COPY_CLASS,
          element,
          isFramed: element !== skeleton
        })
      }
    }
  }, [isPageReplaced])

  return ref
}
