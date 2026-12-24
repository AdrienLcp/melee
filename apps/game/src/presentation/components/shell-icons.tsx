import {
  House,
  type LucideIcon,
  type LucideProps,
  Menu,
  MessageCircle,
  Settings,
  Volume2,
  VolumeX
} from 'lucide-react'
import type React from 'react'

/**
 * The family every glyph is drawn in, so none arrives in someone else's
 * weight: `1.25em`, and 3.5 units of stroke on the 24-unit grid — the stem
 * weight of the display face's heaviest cut. Lucide's 2-unit round hairline
 * read as another product beside lettering this heavy. Butt caps and miter
 * joins because nothing here is round but the buzzer.
 *
 * Decorative: a glyph sits beside the word, or its control carries the name.
 */
export const FAMILY = {
  'aria-hidden': true,
  focusable: false,
  size: '1.25em',
  strokeLinecap: 'butt',
  strokeLinejoin: 'miter',
  strokeWidth: 3.5
} as const satisfies LucideProps

/** A Lucide glyph drawn in the family, `overrides` laid over it. */
export const inFamily =
  (Glyph: LucideIcon, overrides: LucideProps = {}): React.FC<LucideProps> =>
  (props) => <Glyph {...FAMILY} {...overrides} {...props} />

/**
 * The glyph the shell draws on every page. It lives apart from `icons.tsx`
 * because a module lands whole in the entry chunk once the shell imports it,
 * and every glyph of every game would ride along.
 */
export const MenuIcon = inFamily(Menu, {
  className: 'menu-icon',
  strokeLinecap: 'round',
  strokeWidth: 2.6
})

/**
 * The corner's other press, drawn by the shell for a screen that keeps a
 * panel of settings behind it, and the podium's press that opens the same
 * settings. A cog, never the sliders: those open one entry's settings in the
 * running order.
 */
export const SettingsIcon = inFamily(Settings, {
  strokeLinejoin: 'round',
  strokeWidth: 2.6
})

const IN_THE_CORNER = {
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
  strokeWidth: 2.6
} as const satisfies LucideProps

/** The sound of the round, not playing on this screen. */
export const SoundOffIcon = inFamily(VolumeX, IN_THE_CORNER)
export const SoundOnIcon = inFamily(Volume2, IN_THE_CORNER)

/** The corner's press to the table's chat. */
export const ChatIcon = inFamily(MessageCircle, IN_THE_CORNER)

/** The corner's way back to the games, on a page away from any room. */
export const HomeIcon = inFamily(House)
