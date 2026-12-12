import type React from 'react'

import { HeldPress } from '@/presentation/components/app-menu-leaflet'
import { Button } from '@/presentation/components/button'
import { SoundIcon, StopIcon } from '@/presentation/components/icons'
import { MenuMusicChoice } from '@/presentation/components/menu-music-choice'
import { Slider } from '@/presentation/components/slider'
import { useConnection } from '@/presentation/connection/connection-provider'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useRoomActions } from '@/presentation/room-actions/room-actions-provider'

import './room-sound.sass'

/**
 * How loud the room's speaker plays, what it plays between the game's own
 * sounds, and the sample that checks both. The table's sound, not this
 * screen's — it reaches whichever screen is sounding — so it is set with the
 * room's running order rather than in the menu beside the language.
 */
export const RoomSound: React.FC = () => {
  const translate = useTranslate()
  const connection = useConnection()
  const { isTestingSound, roomVolume, setRoomVolume, testSound } =
    useRoomActions()

  if (roomVolume === null || setRoomVolume === null) {
    return null
  }

  return (
    <div className='room-sound menu-items'>
      <Slider
        formatOptions={{ style: 'percent' }}
        label={translate('preferences.volume')}
        maxValue={1}
        minValue={0}
        onChange={setRoomVolume}
        step={0.01}
        value={roomVolume}
      />

      <MenuMusicChoice />

      {/* Under the level it checks: the same press stops the sample while
          the level is set. */}
      <HeldPress isOpen={testSound !== null}>
        <Button
          className='sound-check-press'
          isDisabled={connection?.status !== 'open'}
          onPress={() => {
            testSound?.()
          }}
          size='small'
          variant='outlined'
        >
          {isTestingSound ? <StopIcon /> : <SoundIcon />}
          {translate(
            isTestingSound
              ? 'preferences.soundCheck.stop'
              : 'preferences.soundCheck.press'
          )}
        </Button>
      </HeldPress>
    </div>
  )
}
