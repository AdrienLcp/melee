import { describe, expect, it } from 'vite-plus/test'

import { hasHomeDoor, isAdminPage, pagePathOf } from './navigation'

describe('pages with a house icon beside the menu', () => {
  it('[menu] matches admin, assistant, compose, credits, legal and their children', () => {
    expect(hasHomeDoor('/admin')).toBe(true)
    expect(hasHomeDoor('/admin/')).toBe(true)
    expect(hasHomeDoor('/admin/scenes')).toBe(true)
    expect(hasHomeDoor('/assistant')).toBe(true)
    expect(hasHomeDoor('/host/compose')).toBe(true)
    expect(hasHomeDoor('/credits')).toBe(true)
    expect(hasHomeDoor('/legal')).toBe(true)
  })

  it('[menu] excludes home, games, rooms and prefix lookalikes', () => {
    expect(hasHomeDoor('/')).toBe(false)
    expect(hasHomeDoor('/quiz')).toBe(false)
    expect(hasHomeDoor('/host/new')).toBe(false)
    expect(hasHomeDoor('/host/ABCD')).toBe(false)
    expect(hasHomeDoor('/play/ABCD')).toBe(false)
    expect(hasHomeDoor('/wall')).toBe(false)
    expect(hasHomeDoor('/wall/ABCD')).toBe(false)
    expect(hasHomeDoor('/pair/ABCD')).toBe(false)
    expect(hasHomeDoor('/invite/ABCD')).toBe(false)
    expect(hasHomeDoor('/administer')).toBe(false)
  })
})

describe('admin back-office pages', () => {
  it('[menu] are one page whatever the address has open, the scenes apart', () => {
    expect(pagePathOf('/admin')).toBe('/admin')
    expect(pagePathOf('/admin/sessions/t1/r1')).toBe('/admin')
    expect(pagePathOf('/admin/scenes')).toBe('/admin/scenes')
    expect(pagePathOf('/host/ABCD')).toBe('/host/ABCD')
  })

  it('[menu] matches /admin and its sub-pages only', () => {
    expect(isAdminPage('/admin')).toBe(true)
    expect(isAdminPage('/admin/')).toBe(true)
    expect(isAdminPage('/admin/scenes')).toBe(true)
    expect(isAdminPage('/assistant')).toBe(false)
    expect(isAdminPage('/credits')).toBe(false)
    expect(isAdminPage('/legal')).toBe(false)
    expect(isAdminPage('/host/compose')).toBe(false)
    expect(isAdminPage('/administrator')).toBe(false)
  })
})
