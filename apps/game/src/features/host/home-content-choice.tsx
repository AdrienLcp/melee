import type React from 'react'

import type { CountryCode } from '@melee/protocol/country-code'
import {
  type HomeContent,
  homeContentChoiceSchema,
  homeContents
} from '@melee/protocol/home-content'

import { SegmentedControl } from '@/presentation/components/segmented-control'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

/** The countries whose own content a bank holds, so whose table is asked about it. */
const NAMED_HOMES = ['FRA', 'PRT'] as const

type NamedHome = (typeof NAMED_HOMES)[number]

const namedHomeOf = (country: CountryCode | null): NamedHome | null =>
  NAMED_HOMES.find((home) => home === country) ?? null

type HomeContentChoiceProps = {
  /** The table's own country: a table with none, or one no bank names, is not asked. */
  homeCountry: CountryCode | null
  isDisabled: boolean
  onChange: (homeContent: HomeContent) => void
  value: HomeContent
}

export const HomeContentChoice: React.FC<HomeContentChoiceProps> = ({
  homeCountry,
  isDisabled,
  onChange,
  value
}) => {
  const translate = useTranslate()
  const home = namedHomeOf(homeCountry)

  if (home === null) {
    return null
  }

  return (
    <SegmentedControl
      className='home-content'
      isDisabled={isDisabled}
      label={translate(`host.homeContent.label.${home}`)}
      onChange={(next) => {
        const parsed = homeContentChoiceSchema.safeParse(next)

        if (parsed.success) {
          onChange(parsed.data)
        }
      }}
      options={homeContents.map((homeContent) => ({
        label: translate(`host.homeContent.${homeContent}`),
        value: homeContent
      }))}
      value={value}
    />
  )
}
