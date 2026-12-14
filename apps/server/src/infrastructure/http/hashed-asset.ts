/** Where the game's build writes every file named after its content hash. */
export const HASHED_ASSET_ROUTE = '/assets/*'

/**
 * A hashed file never changes under its name, so a browser keeps it rather
 * than asking again on every page load: the asset server's own
 * `max-age=0, must-revalidate` cost each lazy screen a round trip per chunk,
 * and the menu's first open waited on twenty of them.
 */
export const HASHED_ASSET_CACHE_CONTROL = 'public, max-age=31536000, immutable'

const NOT_MODIFIED = 304

const isTheAssetItself = (response: Response): boolean =>
  response.ok || response.status === NOT_MODIFIED

/**
 * The asset server answers any path it does not hold with the SPA's shell,
 * which is right for a room's address and wrong for a chunk: a stylesheet
 * answered with HTML is dropped by the browser without a word, and a tab opened
 * before a deploy lost its style and its icons that way. A hashed file that is
 * gone is a 404, which is what lets the page notice and reload — and a 404 is
 * never cached for a year.
 */
export const servedHashedAsset = (response: Response): Response => {
  if (response.headers.get('Content-Type')?.startsWith('text/html') === true) {
    return new Response('No such asset in this build', { status: 404 })
  }

  if (!isTheAssetItself(response)) {
    return response
  }

  const cached = new Response(response.body, response)
  cached.headers.set('Cache-Control', HASHED_ASSET_CACHE_CONTROL)

  return cached
}

/**
 * The waits before each new ask of a hashed file the asset server answered
 * 5xx, eight seconds in all. Its failures come in bursts on one file, and a
 * chunk passed on as a 500 makes the page reload, then crash on the second
 * one: on 14 December a chunk answered 500 for half a minute after a deploy,
 * then 200 six tenths of a second after the last failure.
 */
export const ASSET_RETRY_DELAYS_MS = [250, 500, 1000, 2000, 4250] as const

const isServerFailure = (response: Response): boolean => response.status >= 500

/**
 * Asks the asset server for a hashed file until it stops failing or the
 * waits run out, and says how many asks it took.
 */
export const fetchHashedAsset = async ({
  fetchAsset,
  wait
}: {
  /** One ask of the asset server. */
  fetchAsset: () => Promise<Response>
  /** Resolves once the given milliseconds have passed. */
  wait: (ms: number) => Promise<void>
}): Promise<{ asks: number; response: Response }> => {
  let response = await fetchAsset()
  let asks = 1

  for (const delay of ASSET_RETRY_DELAYS_MS) {
    if (!isServerFailure(response)) {
      break
    }

    await wait(delay)
    response = await fetchAsset()
    asks += 1
  }

  return { asks, response }
}
