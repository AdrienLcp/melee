import { describe, expect, it } from 'vite-plus/test'

import { homeCountryFor } from './home-country'

describe('homeCountryFor', () => {
  it('[home-country] seats a French host at a French table', () => {
    expect(homeCountryFor('fr')).toBe('FRA')
  })

  it('[home-country] seats a Portuguese host at a Portuguese table', () => {
    expect(homeCountryFor('pt')).toBe('PRT')
  })

  it('[home-country] seats an English host at a table with no country of its own', () => {
    expect(homeCountryFor('en')).toBeNull()
  })
})
