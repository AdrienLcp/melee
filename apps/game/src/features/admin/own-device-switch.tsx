import type React from 'react'
import { useState } from 'react'

import {
  readOwnDevice,
  writeOwnDevice
} from '@/infrastructure/storage/own-device-storage'
import { Switch } from '@/presentation/components/switch'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

/**
 * Marks this device as the owner's: every table it opens from now on is kept
 * but marked, and the statistics leave it out unless asked.
 */
export const OwnDeviceSwitch: React.FC = () => {
  const translate = useTranslate()
  const [isOwn, setIsOwn] = useState(() => {
    const stored = readOwnDevice()

    return stored.status === 'success' && stored.data
  })

  return (
    <Switch
      description={translate('admin.ownDevice.detail')}
      isSelected={isOwn}
      label={translate('admin.ownDevice.label')}
      onChange={(next) => {
        if (writeOwnDevice(next).status === 'success') {
          setIsOwn(next)
        }
      }}
    />
  )
}
