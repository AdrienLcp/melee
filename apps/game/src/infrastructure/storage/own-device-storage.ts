import { Result } from '@adrienlcp/result'
import {
  readStoredText,
  removeStored,
  type StorageUnavailable,
  type StorageWriteError,
  writeStoredText
} from '@adrienlcp/safe-storage'

/** Set on `/admin` by the owner: the tables this device opens stay out of the statistics. */
export const OWN_DEVICE_KEY = 'melee:own-device'

const OWN = 'true'

export const readOwnDevice = (): Result<boolean, StorageUnavailable> => {
  const stored = readStoredText(OWN_DEVICE_KEY)

  return stored.status === 'failure'
    ? stored
    : Result.success(stored.data === OWN)
}

export const writeOwnDevice = (
  isOwn: boolean
): Result<void, StorageWriteError> =>
  isOwn
    ? writeStoredText({ key: OWN_DEVICE_KEY, text: OWN })
    : removeStored(OWN_DEVICE_KEY)
