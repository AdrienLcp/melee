import type React from 'react'
import { useState } from 'react'
import { Form } from 'react-aria-components'

import { fetchAdminRooms } from '@/infrastructure/api/melee-api'
import {
  readAdminKey,
  writeAdminKey
} from '@/infrastructure/storage/admin-key-storage'
import { Button } from '@/presentation/components/button'
import { Main } from '@/presentation/components/main'
import { TextField } from '@/presentation/components/text-field'
import { useLeavingValue } from '@/presentation/components/use-leaving-value'
import { DocumentTitle } from '@/presentation/head/document-title'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { AdminConsole } from './admin-console'

import './admin-page.sass'

const KeyForm: React.FC<{
  /** Called with a key the server accepted. */
  onAdmitted: (adminKey: string) => void
}> = ({ onAdmitted }) => {
  const translate = useTranslate()
  const [draft, setDraft] = useState('')
  const [refusal, setRefusal] = useState<{
    draft: string
    reason: 'admin.key.refused' | 'admin.key.unreachable'
  } | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [admitted, setAdmitted] = useState<string | null>(null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsPending(true)

    const adminKey = draft.trim()
    const rooms = await fetchAdminRooms({ adminKey })

    setIsPending(false)

    if (rooms.status === 'success') {
      setAdmitted(adminKey)
      return
    }

    setRefusal({
      draft,
      reason:
        rooms.error === 'unreachable'
          ? 'admin.key.unreachable'
          : 'admin.key.refused'
    })
  }

  const isRefused = refusal !== null && refusal.draft === draft

  return (
    <Form
      className='key-form'
      data-leaving={admitted !== null || undefined}
      onAnimationEnd={(event) => {
        if (admitted !== null && event.target === event.currentTarget) {
          onAdmitted(admitted)
        }
      }}
      onSubmit={submit}
    >
      <TextField
        autoComplete='current-password'
        errorMessage={isRefused ? translate(refusal.reason) : undefined}
        isInvalid={isRefused}
        isRequired
        label={translate('admin.key.label')}
        name='password'
        onChange={setDraft}
        type='password'
        value={draft}
      />
      <Button isPending={isPending} type='submit' variant='filled'>
        {translate('admin.key.submit')}
      </Button>
    </Form>
  )
}

/**
 * The back office: how the tables play, the content they flag, the rooms open
 * now and the error reports kept (`docs/observability.md`). Its key is asked
 * for once and kept on the device (`melee:admin-key`), so a reload opens the
 * console at once; a request the server refuses later forgets it and sends
 * the page back to the form.
 */
export const AdminPage: React.FC = () => {
  const translate = useTranslate()
  const [adminKey, setAdminKey] = useState<string | null>(() => {
    const stored = readAdminKey()

    return stored.status === 'success' ? stored.data : null
  })
  const admitted = useLeavingValue(adminKey)

  const keepKey = (admittedKey: string | null) => {
    writeAdminKey(admittedKey)
    setAdminKey(admittedKey)
  }

  const forgetKey = () => {
    keepKey(null)
  }

  return (
    <Main
      className='admin-page'
      data-console={admitted.drawn !== null || undefined}
    >
      <DocumentTitle>{translate('admin.title')}</DocumentTitle>
      <meta content='noindex, nofollow' name='robots' />
      {admitted.drawn === null ? (
        <>
          <h1>{translate('admin.title')}</h1>
          <KeyForm onAdmitted={keepKey} />
        </>
      ) : (
        <div
          className='admin-console-frame'
          data-leaving={admitted.isLeaving || undefined}
          onAnimationEnd={admitted.onAnimationEnd}
        >
          <AdminConsole adminKey={admitted.drawn} onRefused={forgetKey} />
        </div>
      )}
    </Main>
  )
}
