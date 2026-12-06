import type { Result } from '@adrienlcp/result'
import {
  readStoredText,
  removeStored,
  type StorageUnavailable,
  type StorageWriteError,
  writeStoredText
} from '@adrienlcp/safe-storage'

/** The `/admin` key the server last accepted on this device, dropped as soon as it refuses it. */
export const ADMIN_KEY_KEY = 'melee:admin-key'

export const readAdminKey = (): Result<string | null, StorageUnavailable> =>
  readStoredText(ADMIN_KEY_KEY)

export const writeAdminKey = (
  adminKey: string | null
): Result<void, StorageWriteError> =>
  adminKey === null
    ? removeStored(ADMIN_KEY_KEY)
    : writeStoredText({ key: ADMIN_KEY_KEY, text: adminKey })
