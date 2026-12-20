import {
  type GeoProjection,
  geoBounds,
  geoConicConformal,
  geoContains,
  geoEqualEarth,
  geoGraticule,
  geoGraticule10,
  geoInterpolate,
  geoPath,
  geoTransform,
  geoTransverseMercator
} from 'd3-geo'
import { merge } from 'topojson-client'
import atlas from 'world-atlas/countries-50m.json' with { type: 'json' }
import { z } from 'zod'

import type { GeoPoint } from '@melee/protocol/atlas'
import type { CountryCode } from '@melee/protocol/country-code'

import {
  COUNTRY_CODE_BY_ATLAS_ID,
  COUNTRY_CODE_BY_ATLAS_NAME
} from '@melee/core/atlas/atlas-country-codes'
import type { Ring } from '@melee/core/atlas/distance'

/**
 * The one module that reads the world's outlines in the browser and projects
 * them: Natural Earth's 1:50m TopoJSON — the file the server judges a marker
 * against, so a coastline on screen is the coastline that scores. The world is
 * drawn in Equal Earth, which keeps every country its true size; France and
 * Portugal each in the conformal projection its own maps use — Lambert's conic
 * and PT-TM06's transverse Mercator — which keeps a city's surroundings their
 * true shape. Imported only by the map's lazy chunk, so a join page never
 * downloads the world.
 */
const shapeSchema = z.discriminatedUnion('type', [
  z.object({
    arcs: z.array(z.array(z.number())),
    id: z.string().optional(),
    properties: z.object({ name: z.string() }),
    type: z.literal('Polygon')
  }),
  z.object({
    arcs: z.array(z.array(z.array(z.number()))),
    id: z.string().optional(),
    properties: z.object({ name: z.string() }),
    type: z.literal('MultiPolygon')
  })
])
type AtlasShape = z.infer<typeof shapeSchema>

const pairSchema = z.tuple([z.number(), z.number()])

const topologySchema = z.object({
  arcs: z.array(z.array(z.array(z.number()))),
  objects: z.object({
    countries: z.object({
      geometries: z.array(shapeSchema),
      type: z.literal('GeometryCollection')
    })
  }),
  transform: z.object({ scale: pairSchema, translate: pairSchema }),
  type: z.literal('Topology')
})

/** A point on the drawn map, in its own units: `MAP_WIDTH` across. */
export type MapPoint = readonly [x: number, y: number]

export type ProjectedCountry = {
  code: CountryCode
  path: string
}

/** A country as the reveal points at it, in map units. */
export type CountryOutline = {
  /** In map units squared: times the view's scale squared, what it covers on screen. */
  area: number
  /** Its main landmass: France framed without Guiana, Chile without Easter Island. */
  box: { max: MapPoint; min: MapPoint }
  centre: MapPoint
  /** The longitudes its main landmass reaches: what a reveal centres the map on, with the pawns. */
  mainlandLongitudes: readonly number[]
  /**
   * Its outlines on the globe, overseas parts included, since the server
   * measures to all of them — a city is the one point it rings.
   */
  rings: readonly Ring[]
}

/** The shortest way over the globe from one point to another, as one map draws it. */
export type Reach = {
  /**
   * Its SVG path through `place`, which turns a map point into the frame's
   * pixels: a great circle, curved by the projection and split where it
   * leaves the map's edge.
   */
  pathThrough: (place: (at: MapPoint) => MapPoint) => string
  /** The map point a share of the way along it, from `0` at its start. */
  pointAt: (share: number) => MapPoint
}

export type ProjectedWorld = {
  countries: readonly ProjectedCountry[]
  graticule: string
  height: number
  /** The globe's edge, which is also the sea. */
  outline: string
  /** The globe's edge inked, or `null` on a framed map, whose edge is the frame's own. */
  rim: string | null
  width: number
}

const MAP_WIDTH = 1000
/** A hundredth of a unit is under a pixel at the deepest zoom, and keeps the paths well short of their full length. */
const PATH_DIGITS = 2
const SPHERE = { type: 'Sphere' } as const

const codeOf = (shape: AtlasShape): CountryCode | null =>
  (shape.id === undefined
    ? COUNTRY_CODE_BY_ATLAS_NAME[shape.properties.name]
    : COUNTRY_CODE_BY_ATLAS_ID[shape.id]) ?? null

type Outline = ReturnType<typeof merge>

let outlinesByCode: ReadonlyMap<CountryCode, Outline> | null = null

/**
 * Parsed on the first call rather than at import: the chunk can arrive with
 * the round's prompt, and the work waits for the map. The atlas ships with
 * the app, so a file that does not parse is a broken build.
 */
const countryOutlines = (): ReadonlyMap<CountryCode, Outline> => {
  if (outlinesByCode !== null) {
    return outlinesByCode
  }

  const topology = topologySchema.parse(atlas)
  const shapesByCode = new Map<CountryCode, AtlasShape[]>()

  for (const shape of topology.objects.countries.geometries) {
    const code = codeOf(shape)

    if (code !== null) {
      shapesByCode.set(code, [...(shapesByCode.get(code) ?? []), shape])
    }
  }

  outlinesByCode = new Map(
    [...shapesByCode].map(([code, shapes]) => [code, merge(topology, shapes)])
  )

  return outlinesByCode
}

/** Which map a round is played on: the world for a country, a country's own for one of its cities. */
export type MapRegion = 'france' | 'portugal' | 'world'

/** One map's projection and everything drawn or measured through it. */
export type MapGeometry = {
  /** The country drawn on this map that holds a point, or `null` at sea. */
  countryAt: (point: GeoPoint) => CountryCode | null
  /** The country's outline projected, or `null` for a code the atlas does not draw. */
  countryOutlineOf: (code: CountryCode) => CountryOutline | null
  /**
   * The geographic point under a spot on the map, or `null` off it — the
   * corners of the world's frame are not anywhere on Earth, and Equal Earth's
   * inverse answers them anyway, so the point is projected back to check.
   */
  geoPointAt: (at: MapPoint) => GeoPoint | null
  /** Where a geographic point is drawn. */
  mapPointOf: (point: GeoPoint) => MapPoint
  projected: ProjectedWorld
  reachBetween: (ends: { from: GeoPoint; to: GeoPoint }) => Reach
}

/** How far a projected round trip may drift and still be the spot it started from. */
const ROUND_TRIP_TOLERANCE = 0.5

/**
 * Metropolitan France and Corsica with a margin of sea and neighbours, as the
 * points the conic projection is fitted to: its corners and the middles of its
 * long edges, since a parallel bows under a conic projection.
 */
const FRANCE_FRAME = {
  coordinates: [
    [-5.8, 41.2],
    [2.2, 41.2],
    [10.2, 41.2],
    [-5.8, 51.3],
    [2.2, 51.3],
    [10.2, 51.3]
  ],
  type: 'MultiPoint'
} satisfies GeoJSON.MultiPoint

/** The standard parallels of France's own Lambert maps, and its middle meridian. */
const FRANCE_PARALLELS: [number, number] = [44, 49]
const FRANCE_MERIDIAN = 3

/** The countries worth drawing around France: any whose box reaches this one. */
const FRANCE_SURROUNDINGS = { east: 18, north: 57, south: 35, west: -14 }

/**
 * Mainland Portugal with a margin of sea and Spain, widened to nearly square
 * so a wall frames it as well as a phone: Madeira and the Azores fall outside,
 * as France's overseas territories do.
 */
const PORTUGAL_FRAME = {
  coordinates: [
    [-11.6, 36.5],
    [-7.8, 36.5],
    [-4, 36.5],
    [-11.6, 42.6],
    [-7.8, 42.6],
    [-4, 42.6]
  ],
  type: 'MultiPoint'
} satisfies GeoJSON.MultiPoint

/** PT-TM06's central meridian, the one Portugal's own maps are drawn on. */
const PORTUGAL_MERIDIAN = -8.1331

const PORTUGAL_SURROUNDINGS = { east: 1, north: 47, south: 32, west: -16 }

type Surroundings = typeof FRANCE_SURROUNDINGS

const reaches =
  (surroundings: Surroundings) =>
  (outline: Outline): boolean => {
    const [[west, south], [east, north]] = geoBounds(outline)
    // A box whose west edge is east of its east edge crosses the antimeridian, and spans every longitude.
    const spansEveryLongitude = west > east

    return (
      south <= surroundings.north &&
      north >= surroundings.south &&
      (spansEveryLongitude ||
        (west <= surroundings.east && east >= surroundings.west))
    )
  }

const geometryOver = ({
  graticule,
  height,
  isOnTheMap,
  outline,
  outlines,
  projection,
  rim
}: {
  graticule: GeoJSON.MultiLineString
  height: number
  /** Whether a spot of the frame is somewhere this map draws. */
  isOnTheMap: (at: MapPoint) => boolean
  /** The map's edge, which is also the sea. */
  outline: string
  outlines: ReadonlyMap<CountryCode, Outline>
  projection: GeoProjection
  rim: string | null
}): MapGeometry => {
  const draw = geoPath(projection).digits(PATH_DIGITS)
  const measure = geoPath(projection)

  const mapPointOf = ({ latitude, longitude }: GeoPoint): MapPoint => {
    const [x = 0, y = 0] = projection([longitude, latitude]) ?? []

    return [x, y]
  }

  return {
    countryAt: ({ latitude, longitude }) =>
      [...outlines].find(([, countryOutline]) =>
        geoContains(countryOutline, [longitude, latitude])
      )?.[0] ?? null,
    countryOutlineOf: (code) => {
      const countryOutline = countryOutlines().get(code)

      if (countryOutline === undefined) {
        return null
      }

      const landmasses = countryOutline.coordinates.map(
        (coordinates) => ({ coordinates, type: 'Polygon' }) as const
      )
      const mainland = landmasses.toSorted(
        (left, right) => measure.area(right) - measure.area(left)
      )[0]
      const [[minX, minY], [maxX, maxY]] = measure.bounds(
        mainland ?? countryOutline
      )

      return {
        area: measure.area(countryOutline),
        box: { max: [maxX, maxY], min: [minX, minY] },
        centre: measure.centroid(mainland ?? countryOutline),
        mainlandLongitudes: (
          mainland?.coordinates ?? countryOutline.coordinates.flat()
        )
          .flat()
          .map(([longitude = 0]) => longitude),
        rings: countryOutline.coordinates
          .flat()
          .map((ring) =>
            ring.map(
              ([longitude = 0, latitude = 0]) => [longitude, latitude] as const
            )
          )
      }
    },
    geoPointAt: (at) => {
      const inverted = projection.invert?.([at[0], at[1]])

      if (inverted === null || inverted === undefined || !isOnTheMap(at)) {
        return null
      }

      const [longitude, latitude] = inverted
      const [x, y] = mapPointOf({ latitude, longitude })
      const isOnTheGlobe =
        Math.abs(longitude) <= 180 &&
        Math.abs(latitude) <= 90 &&
        Math.hypot(x - at[0], y - at[1]) < ROUND_TRIP_TOLERANCE

      return isOnTheGlobe ? { latitude, longitude } : null
    },
    mapPointOf,
    projected: {
      countries: [...outlines].map(([code, countryOutline]) => ({
        code,
        path: draw(countryOutline) ?? ''
      })),
      graticule: draw(graticule) ?? '',
      height: Math.ceil(height),
      outline,
      rim,
      width: MAP_WIDTH
    },
    reachBetween: ({ from, to }) => {
      const ends: [[number, number], [number, number]] = [
        [from.longitude, from.latitude],
        [to.longitude, to.latitude]
      ]
      const along = geoInterpolate(...ends)

      return {
        pathThrough: (place) => {
          const placed = geoTransform({
            // A method rather than an arrow: d3 hands it the next stream as `this`.
            point(x, y) {
              const [placedX, placedY] = place([x, y])

              this.stream.point(placedX, placedY)
            }
          })
          const path = geoPath({
            stream: (output) => projection.stream(placed.stream(output))
          })

          return path({ coordinates: ends, type: 'LineString' }) ?? ''
        },
        pointAt: (share) => {
          const [longitude, latitude] = along(share)

          return mapPointOf({ latitude, longitude })
        }
      }
    }
  }
}

const worldGeometry = (centralMeridian: number): MapGeometry => {
  const projection = geoEqualEarth()
    .rotate([-centralMeridian, 0])
    .fitWidth(MAP_WIDTH, SPHERE)
  const draw = geoPath(projection).digits(PATH_DIGITS)
  const [, [, height]] = draw.bounds(SPHERE)

  return geometryOver({
    graticule: geoGraticule10(),
    height,
    isOnTheMap: () => true,
    outline: draw(SPHERE) ?? '',
    outlines: countryOutlines(),
    projection,
    rim: draw(SPHERE) ?? ''
  })
}

/**
 * A country framed edge to edge: the frame is a rectangle of the projection
 * rather than the globe's rim, and only the countries reaching it are drawn
 * at all. The drawing runs half the rectangle past it on every side, with no ink,
 * so a screen of another shape shows more of the neighbours where it would
 * have shown a rectangle's edge inside its own frame.
 */
const framedGeometry = ({
  frame,
  graticuleStepDegrees,
  projection,
  surroundings
}: {
  frame: GeoJSON.MultiPoint
  graticuleStepDegrees: number
  projection: GeoProjection
  surroundings: Surroundings
}): MapGeometry => {
  projection.fitWidth(MAP_WIDTH, frame)

  const [, [, frameBottom]] = geoPath(projection).bounds(frame)
  const height = Math.ceil(frameBottom)

  const bleed = { x: MAP_WIDTH / 2, y: height / 2 }

  projection.clipExtent([
    [-bleed.x, -bleed.y],
    [MAP_WIDTH + bleed.x, height + bleed.y]
  ])

  return geometryOver({
    graticule: geoGraticule().step([
      graticuleStepDegrees,
      graticuleStepDegrees
    ])(),
    height,
    isOnTheMap: ([x, y]) => x >= 0 && x <= MAP_WIDTH && y >= 0 && y <= height,
    outline: `M${-bleed.x},${-bleed.y}H${MAP_WIDTH + bleed.x}V${height + bleed.y}H${-bleed.x}Z`,
    outlines: new Map(
      [...countryOutlines()].filter(([, countryOutline]) =>
        reaches(surroundings)(countryOutline)
      )
    ),
    projection,
    rim: null
  })
}

const franceGeometry = (): MapGeometry =>
  framedGeometry({
    frame: FRANCE_FRAME,
    graticuleStepDegrees: 2,
    projection: geoConicConformal()
      .parallels(FRANCE_PARALLELS)
      .rotate([-FRANCE_MERIDIAN, 0]),
    surroundings: FRANCE_SURROUNDINGS
  })

const portugalGeometry = (): MapGeometry =>
  framedGeometry({
    frame: PORTUGAL_FRAME,
    graticuleStepDegrees: 1,
    projection: geoTransverseMercator().rotate([-PORTUGAL_MERIDIAN, 0]),
    surroundings: PORTUGAL_SURROUNDINGS
  })

const FRAMED_GEOMETRY_OF = {
  france: franceGeometry,
  portugal: portugalGeometry
} as const satisfies Record<Exclude<MapRegion, 'world'>, () => MapGeometry>

const geometries = new Map<MapRegion, MapGeometry>()
/** One world turned off Greenwich at a time: a reveal across the date line turns it, and most evenings never do. */
let turnedWorld: { centralMeridian: number; geometry: MapGeometry } | null =
  null

/**
 * Projected on the first call for each map, and kept: a round never redraws a
 * coastline. The world is centred on `centralMeridian`, Greenwich by default;
 * a country is always centred on itself.
 */
export const mapGeometryOf = (
  region: MapRegion,
  centralMeridian = 0
): MapGeometry => {
  if (region === 'world' && centralMeridian !== 0) {
    if (turnedWorld?.centralMeridian !== centralMeridian) {
      turnedWorld = {
        centralMeridian,
        geometry: worldGeometry(centralMeridian)
      }
    }

    return turnedWorld.geometry
  }

  const known = geometries.get(region)

  if (known !== undefined) {
    return known
  }

  const geometry =
    region === 'world' ? worldGeometry(0) : FRAMED_GEOMETRY_OF[region]()

  geometries.set(region, geometry)

  return geometry
}
