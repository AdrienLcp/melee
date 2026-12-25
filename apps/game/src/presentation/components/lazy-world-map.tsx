import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'
import { useEffect, useRef, useState } from 'react'

import type { GameSettings } from '@melee/protocol/game'

import type { Size } from '@/helpers/map-view'
import { onceIdle, reloadPage } from '@/infrastructure/browser'
import { reportUnrenderedError } from '@/infrastructure/diagnostics'
import { lazyModule } from '@/infrastructure/lazy-module'
import type { MapRegion } from '@/infrastructure/map/world-geometry'
import { holdWhileReloading } from '@/infrastructure/stale-build'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { Button } from './button'
import { useLeavingValue } from './use-leaving-value'
import type { WorldMapProps } from './world-map'

import './world-map.sass'

const worldMapModule = lazyModule(() => import('./world-map'))
const importWorldGeometry = holdWhileReloading(
  () => import('@/infrastructure/map/world-geometry')
)

const placesAhead = (lineUp: readonly GameSettings[]) =>
  new Set(
    lineUp.flatMap((entry) => (entry.kind === 'atlas' ? entry.places : []))
  )

/**
 * Fetches the map and projects its outlines while the room is quiet, once the
 * evening holds an Atlas: left to the round, the chunk lands after the stage
 * has entered, and projecting the world is a long task that stalls the
 * entrance it lands in. One region per idle moment, since each is one.
 */
export const useWorldMapAhead = (lineUp: readonly GameSettings[]): void => {
  const places = placesAhead(lineUp)
  const isWorldAhead = places.has('countries') || places.has('worldCapitals')
  const isFranceAhead = places.has('frenchCities')
  const isPortugalAhead = places.has('portugueseCities')

  useEffect(() => {
    const regions: readonly MapRegion[] = [
      ...(isWorldAhead ? (['world'] as const) : []),
      ...(isFranceAhead ? (['france'] as const) : []),
      ...(isPortugalAhead ? (['portugal'] as const) : [])
    ]

    if (regions.length === 0) {
      return undefined
    }

    const controller = new AbortController()
    let cancelIdle = onceIdle(() => {
      // Dropped when lost: the round that draws the map asks again and says so.
      worldMapModule.load().catch(() => undefined)
      importWorldGeometry().then(
        ({ mapGeometryOf }) => {
          const projectFrom = (pending: readonly MapRegion[]): void => {
            const [region, ...rest] = pending

            if (controller.signal.aborted || region === undefined) {
              return
            }

            cancelIdle = onceIdle(() => {
              mapGeometryOf(region)
              projectFrom(rest)
            })
          }

          projectFrom(regions)
        },
        () => undefined
      )
    })

    return () => {
      controller.abort()
      cancelIdle()
    }
  }, [isFranceAhead, isPortugalAhead, isWorldAhead])
}

/**
 * The map behind its own chunk: the 1:50m outlines weigh more than the rest of
 * a player's screen together, and a join page or a lobby never draws them.
 *
 * The frame is drawn here, sea and all, so it enters with the stage whether or
 * not the chunk has landed; the map fades in over it, and the sheen that
 * crossed the sea while it waited fades out.
 *
 * A map that never lands leaves the sea alone and the round standing: read
 * with `use`, its failure took the player's whole screen down, on a reveal
 * whose place and distances are written beside it. A round still asking its
 * question offers the reload.
 */
export const LazyWorldMap: React.FC<WorldMapProps> = (props) => {
  const translate = useTranslate()
  const frameRef = useRef<HTMLDivElement>(null)
  const [frame, setFrame] = useState<Size | null>(null)
  const [loaded, setLoaded] = useState(worldMapModule.loaded)
  const [isLost, setIsLost] = useState(false)
  const waiting = useLeavingValue(loaded === null && !isLost ? true : null)

  useEffect(() => {
    const element = frameRef.current

    if (element === null) {
      return
    }

    worldMapModule.load().then(setLoaded, (error: unknown) => {
      reportUnrenderedError(error)
      setIsLost(true)
    })

    const observer = new ResizeObserver(() => {
      setFrame({ height: element.clientHeight, width: element.clientWidth })
    })

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [])

  return (
    <div className='world-map' ref={frameRef}>
      {loaded !== null &&
        frame !== null &&
        frame.width > 0 &&
        frame.height > 0 && <loaded.WorldMap {...props} frame={frame} />}
      {isLost && props.revealed === undefined && (
        <div className='lost'>
          <Button onPress={reloadPage} size='large'>
            {translate('error.screen.reload')}
          </Button>
        </div>
      )}
      {waiting.drawn !== null && (
        <div
          className='waiting'
          data-leaving={waiting.isLeaving || undefined}
          onAnimationEnd={waiting.onAnimationEnd}
        >
          <span aria-hidden='true' className='bone' />
          <WaitingStatus label={translate('atlas.map.loading')} />
        </div>
      )}
    </div>
  )
}
