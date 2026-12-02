import { Hono } from 'hono'

import {
  answerNotFound,
  answerUnexpected
} from '@/infrastructure/http/error-responses'
import { withSecurityHeaders } from '@/infrastructure/http/security-headers'

/** The Hono app both runtimes build on, already answering a miss and a throw in the API's error body, every answer with the security headers. */
export const createHttpApp = (): Hono => {
  const app = new Hono()

  app.use(withSecurityHeaders)
  app.notFound(answerNotFound)
  app.onError(answerUnexpected)

  return app
}
