import type { Context, ErrorHandler, NotFoundHandler } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { z } from 'zod'

import type { ApiErrorResponse } from '@melee/protocol/http'

import { newErrorId } from '@/infrastructure/ids'
import { logger } from '@/infrastructure/logging/logger'
import { recordServerReport } from '@/infrastructure/reports/server-reports'

/** `executionCtx` throws where the runtime gives none — Node, and a test's `app.request`. */
const keepAlive = (context: Context, work: Promise<void>): void => {
  try {
    context.executionCtx.waitUntil(work)
  } catch {
    void work
  }
}

/**
 * The platform's own id for the request where it gave one, so the fault is
 * found beside its request in Cloudflare's log too; minted otherwise.
 */
const errorIdOf = (context: Context): string => {
  const ray = context.req.header('cf-ray')

  return ray !== undefined && /^[\w-]{1,64}$/.test(ray) ? ray : newErrorId()
}

type ValidationOutcome =
  | { error: z.core.$ZodError; success: false }
  | { success: true }

/** The one hook every `zValidator` takes, so a refused body reads the same on every route. */
export const invalidInput = (
  outcome: ValidationOutcome,
  context: Context
): Response | undefined => {
  if (outcome.success) {
    return undefined
  }

  const body: ApiErrorResponse = {
    code: 'invalid_input',
    message: z.prettifyError(outcome.error)
  }

  return context.json(body, 400)
}

export const answerNotFound: NotFoundHandler = (context) => {
  const body: ApiErrorResponse = {
    code: 'not_found',
    message: `Nothing is served at ${context.req.path}`
  }

  return context.json(body, 404)
}

/**
 * An `HTTPException` is Hono refusing the request itself — a body that is not
 * JSON — so it keeps its status. Anything else is a bug, logged once here
 * rather than caught route by route, under one id the body, the log line and
 * the stored report share.
 */
export const answerUnexpected: ErrorHandler = (error, context) => {
  if (error instanceof HTTPException) {
    const body: ApiErrorResponse = {
      code: 'invalid_input',
      message: error.message
    }

    return context.json(body, error.status)
  }

  const errorId = errorIdOf(context)

  logger.error('Unhandled error', {
    errorId,
    message: error.message,
    path: context.req.path,
    stack: error.stack
  })
  keepAlive(
    context,
    recordServerReport({
      error: {
        message: error.message,
        name: error.name,
        stack: error.stack ?? null
      },
      errorId,
      kind: 'server-error',
      route: context.req.path
    })
  )

  const body: ApiErrorResponse = {
    code: 'internal_error',
    errorId,
    message: 'Something went wrong on the server'
  }

  return context.json(body, 500)
}
