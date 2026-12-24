import type React from 'react'

import {
  chatAllowances,
  type ChatSettings,
  chatMoments
} from '@melee/protocol/chat'

import { SegmentedControl } from '@/presentation/components/segmented-control'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './chat-setup.sass'

type ChatSetupProps = {
  /** The socket is closed. */
  isDisabled: boolean
  onChange: (settings: ChatSettings) => void
  settings: ChatSettings
}

/**
 * What the seats may say to the table, and when: each change reaches every
 * screen at once. When folds away with the chat turned off, and is kept.
 */
export const ChatSetup: React.FC<ChatSetupProps> = ({
  isDisabled,
  onChange,
  settings
}) => {
  const translate = useTranslate()
  const isOn = settings.allows !== 'nothing'

  return (
    <div className='chat-setup'>
      <SegmentedControl
        className='chat-allows'
        isDisabled={isDisabled}
        label={translate('chat.allows.label')}
        onChange={(value) => {
          const allows = chatAllowances.find((allowed) => allowed === value)

          if (allows !== undefined) {
            onChange({ ...settings, allows })
          }
        }}
        options={chatAllowances.map((allowed) => ({
          label: translate(`chat.allows.${allowed}`),
          value: allowed
        }))}
        value={settings.allows}
      />
      <div className='chat-when' data-open={isOn || undefined} inert={!isOn}>
        <div>
          <SegmentedControl
            className='chat-opens'
            isDisabled={isDisabled}
            label={translate('chat.opens.label')}
            onChange={(value) => {
              const opens = chatMoments.find((moment) => moment === value)

              if (opens !== undefined) {
                onChange({ ...settings, opens })
              }
            }}
            options={chatMoments.map((moment) => ({
              label: translate(`chat.opens.${moment}`),
              value: moment
            }))}
            value={settings.opens}
          />
          <p
            className='chat-warning'
            data-open={settings.opens === 'always' || undefined}
          >
            <span>{translate('chat.opens.alwaysHint')}</span>
          </p>
        </div>
      </div>
    </div>
  )
}
