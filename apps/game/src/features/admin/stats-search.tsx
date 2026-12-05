import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import {
  ComboBox,
  Header,
  Input,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover
} from 'react-aria-components'

import { SearchIcon } from '@/presentation/components/icons'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import type { AdminView } from './admin-views'

export type SearchEntry = {
  group: 'contents' | 'games' | 'reports'
  id: string
  label: string
  meta: string
  view: AdminView
}

const MOST_RESULTS = 8

const folded = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** One field over the games, the questions and the reports; a pick opens the view that holds it. Ctrl K reaches it from anywhere. */
export const StatsSearch: React.FC<{
  entries: readonly SearchEntry[]
  onOpen: (view: AdminView) => void
}> = ({ entries, onOpen }) => {
  const translate = useTranslate()
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const focusOnShortcut = (event: KeyboardEvent) => {
      if (event.key === 'k' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault()
        input.current?.focus()
      }
    }

    addEventListener('keydown', focusOnShortcut)

    return () => {
      removeEventListener('keydown', focusOnShortcut)
    }
  }, [])

  const wanted = folded(query.trim())
  const hits =
    wanted === ''
      ? []
      : entries
          .filter((entry) =>
            folded(`${entry.label} ${entry.meta}`).includes(wanted)
          )
          .slice(0, MOST_RESULTS)
  const groups = (['contents', 'games', 'reports'] as const)
    .map((group) => ({
      group,
      hits: hits.filter((hit) => hit.group === group)
    }))
    .filter(({ hits: grouped }) => grouped.length > 0)

  return (
    <ComboBox
      allowsEmptyCollection={wanted !== ''}
      aria-label={translate('admin.search.label')}
      className='stats-search'
      defaultFilter={() => true}
      inputValue={query}
      menuTrigger='input'
      onInputChange={setQuery}
      onSelectionChange={(key) => {
        const picked = entries.find(({ id }) => id === key)

        if (picked !== undefined) {
          onOpen(picked.view)
          setQuery('')
        }
      }}
      selectedKey={null}
    >
      <span className='search-field'>
        <SearchIcon />
        <Input
          placeholder={translate('admin.search.placeholder')}
          ref={input}
        />
        <kbd aria-hidden>Ctrl K</kbd>
      </span>
      <Popover className='search-results' offset={6} placement='bottom start'>
        <ListBox
          aria-label={translate('admin.search.label')}
          renderEmptyState={() => (
            <p className='search-none'>{translate('admin.search.empty')}</p>
          )}
        >
          {groups.map(({ group, hits: grouped }) => (
            <ListBoxSection
              aria-label={translate(`admin.search.groups.${group}`)}
              id={group}
              key={group}
            >
              <Header>{translate(`admin.search.groups.${group}`)}</Header>
              {grouped.map((hit) => (
                <ListBoxItem id={hit.id} key={hit.id} textValue={hit.label}>
                  <span className='search-label'>{hit.label}</span>
                  <small>{hit.meta}</small>
                </ListBoxItem>
              ))}
            </ListBoxSection>
          ))}
        </ListBox>
      </Popover>
    </ComboBox>
  )
}
