import type React from 'react'
import { Dialog, Modal, ModalOverlay } from 'react-aria-components'

import { NoticeCard } from '@/presentation/components/notice-card'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './too-small-screen.sass'

/**
 * Laid over the whole app, an open menu included, on a screen no game fits:
 * nothing on it closes it. The app stays mounted under it, so a phone unfolded
 * finds its seat and its round where they were.
 */
export const TooSmallScreen: React.FC<{
  /** The device's screen is one no game fits. */
  isShown: boolean
}> = ({ isShown }) => {
  const translate = useTranslate()

  return (
    <ModalOverlay
      className='too-small-screen'
      isKeyboardDismissDisabled
      isOpen={isShown}
    >
      <Modal className='too-small-notice'>
        <Dialog
          aria-label={translate('tooSmallScreen.title')}
          className='too-small-dialog'
          role='alertdialog'
        >
          <NoticeCard
            detail={translate('tooSmallScreen.detail')}
            title={translate('tooSmallScreen.title')}
          />
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
