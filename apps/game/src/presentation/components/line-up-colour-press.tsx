import type React from 'react'
import {
  Button,
  Dialog,
  DialogTrigger,
  Popover,
  Radio,
  RadioGroup
} from 'react-aria-components'

import {
  LINE_UP_COLOURS,
  type LineUpColour
} from '@melee/core/room/saved-evening'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { CheckIcon, PaletteIcon } from './icons'
import { LabelTip } from './label-tip'

import './line-up-colour-press.sass'

/** The radio value standing for no colour: a radio group cannot hold `null`. */
const NO_COLOUR = 'none'

type LineUpColourPressProps = {
  colour: LineUpColour | null
  /** The evening's name, which the press and its choices are named after. */
  name: string
  onChange: (colour: LineUpColour | null) => void
}

/**
 * A bare press that opens the colours an evening of the host's own may take,
 * as a leaflet of swatches: the nine of the lids' family and none. A pick
 * lands at once and closes the leaflet, so a host trying colours sees each on
 * the evening behind it.
 */
export const LineUpColourPress: React.FC<LineUpColourPressProps> = ({
  colour,
  name,
  onChange
}) => {
  const translate = useTranslate()
  const label = translate('lineUpColours.labelOf', { name })

  return (
    <DialogTrigger>
      <LabelTip isShown label={translate('lineUpColours.label')}>
        <Button aria-label={label} className='line-up-colour-press'>
          <PaletteIcon />
        </Button>
      </LabelTip>
      <Popover className='line-up-colour-leaflet' placement='bottom'>
        <Dialog aria-label={label}>
          {({ close }) => (
            <RadioGroup
              aria-label={label}
              className='line-up-swatches'
              onChange={(picked) => {
                onChange(
                  LINE_UP_COLOURS.find((known) => known === picked) ?? null
                )
                close()
              }}
              value={colour ?? NO_COLOUR}
            >
              {LINE_UP_COLOURS.map((known) => (
                <Radio
                  aria-label={translate(`lineUpColours.names.${known}`)}
                  className='line-up-swatch'
                  key={known}
                  style={{ '--swatch': `var(--line-up-${known})` }}
                  value={known}
                >
                  <CheckIcon />
                </Radio>
              ))}
              <Radio
                aria-label={translate('lineUpColours.none')}
                className='line-up-swatch'
                data-none
                value={NO_COLOUR}
              >
                <CheckIcon />
              </Radio>
            </RadioGroup>
          )}
        </Dialog>
      </Popover>
    </DialogTrigger>
  )
}
