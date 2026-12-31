import { z } from 'zod'

const placedRequestSchema = z.object({ cf: z.object({ city: z.string() }) })

/**
 * The city Cloudflare guesses from the address, which it hangs on the request
 * as `cf`; `null` when it cannot tell, and under Node.
 */
export const requestCityOf = (request: Request): string | null => {
  const placed = placedRequestSchema.safeParse(request)

  return placed.success ? placed.data.cf.city : null
}
