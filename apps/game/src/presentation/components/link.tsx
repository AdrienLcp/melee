import type React from 'react'
import {
  composeRenderProps,
  Link as ReactAriaLink,
  type LinkProps as ReactAriaLinkProps
} from 'react-aria-components'

import { type ControlAppearance, controlClassName } from './control-appearance'
import { wrapLabelText } from './control-label'
import { PendingGlyph } from './pending-glyph'

import './link.sass'

type LinkProps = ReactAriaLinkProps &
  ControlAppearance & {
    /** A glyph after the label, in the box a button holds its own in, traded for a spinner while the link waits on its page. */
    icon?: React.ReactNode
    /** The rendered `<a>`, for a caller that moves the focus to it. */
    ref?: React.Ref<HTMLAnchorElement>
  }

/**
 * A navigation shaped like a control. Client-side routing comes from the
 * react-aria `RouterProvider` mounted in `app-shell.tsx`; without it an `href`
 * would reload the whole page and drop the socket.
 *
 * A link inside a sentence is `TextLink`, not a variant of this one. There is
 * no plain `<a>` in the product.
 */
export const Link: React.FC<LinkProps> = ({
  children,
  className,
  icon,
  size,
  variant,
  ...props
}) => (
  <ReactAriaLink
    {...props}
    className={controlClassName({
      className,
      rootClassName: 'link',
      size,
      variant
    })}
  >
    {composeRenderProps(children, (resolved) => (
      <>
        {wrapLabelText(resolved)}
        {icon !== undefined && (
          <span className='control-icon'>
            <PendingGlyph>{icon}</PendingGlyph>
          </span>
        )}
      </>
    ))}
  </ReactAriaLink>
)
