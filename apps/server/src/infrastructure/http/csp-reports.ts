import type { Hono, MiddlewareHandler } from 'hono'

import {
  type ApiErrorResponse,
  CSP_REPORT_BODY_MAX_BYTES,
  CSP_REPORT_CONTENT_TYPES,
  cspReportBatchSchema,
  legacyCspReportSchema
} from '@melee/protocol/http'
import { API_ROUTES } from '@melee/protocol/routes'

import { limitBody } from '@/infrastructure/http/body-limit'
import { logger } from '@/infrastructure/logging/logger'

type CspReportContentType = (typeof CSP_REPORT_CONTENT_TYPES)[number]

/** One violation as it is logged: where, what, and nothing about who. */
export type CspViolation = {
  /** An origin, a scheme, or a keyword such as `inline` or `eval` — never a path or a query. */
  blocked: string
  directive: string
  disposition: 'enforce' | 'report'
  /** The page's path, which names at most a room code. */
  document: string
  line: number | null
  /** The script's origin and path, without its query. */
  source: string | null
}

const BLOCKED_KEYWORD_MAX = 40

/**
 * What one report may cost the logs: a few lines of a couple of hundred
 * characters each. A real page breaks its policy in one or two ways at once,
 * and a body crafted to fill the logs gets no further than this.
 */
export const CSP_LINES_PER_REPORT_MAX = 5
export const CSP_FIELD_MAX = 200

const cut = (text: string): string => text.slice(0, CSP_FIELD_MAX)

const WEB_SCHEMES = new Set(['http:', 'https:', 'ws:', 'wss:'])

const parsedUrl = (text: string): URL | null => {
  try {
    return new URL(text)
  } catch {
    return null
  }
}

/**
 * A blocked address is cut to its origin, because its path and query are
 * whatever the page asked for — a search, a token — and a script injected by
 * an extension to its scheme alone.
 */
export const blockedSource = (blocked: string | null | undefined): string => {
  const url = parsedUrl(blocked ?? '')

  if (url === null) {
    return (blocked ?? '').slice(0, BLOCKED_KEYWORD_MAX)
  }

  return WEB_SCHEMES.has(url.protocol) ? url.origin : url.protocol
}

const pathOf = (address: string): string =>
  cut(parsedUrl(address)?.pathname ?? '')

const sourceOf = (address: string | null | undefined): string | null => {
  const url = parsedUrl(address ?? '')

  return url === null ? null : cut(`${url.origin}${url.pathname}`)
}

const contentTypeOf = (
  header: string | undefined
): CspReportContentType | null => {
  const essence = header?.split(';')[0]?.trim().toLowerCase()

  return CSP_REPORT_CONTENT_TYPES.find((type) => type === essence) ?? null
}

const parsedJson = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

/** The violations a body holds, or `null` when it is not a report of either shape. */
export const cspViolationsIn = ({
  contentType,
  text
}: {
  contentType: CspReportContentType
  text: string
}): CspViolation[] | null => {
  const json = parsedJson(text)

  if (contentType === 'application/csp-report') {
    const legacy = legacyCspReportSchema.safeParse(json)

    if (!legacy.success) {
      return null
    }

    const report = legacy.data['csp-report']

    return [
      {
        blocked: blockedSource(report['blocked-uri']),
        directive: cut(
          report['effective-directive'] ??
            report['violated-directive'].split(' ')[0] ??
            ''
        ),
        disposition: report.disposition ?? 'report',
        document: pathOf(report['document-uri']),
        line: report['line-number'] ?? null,
        source: sourceOf(report['source-file'])
      }
    ]
  }

  const batch = cspReportBatchSchema.safeParse(json)

  return batch.success
    ? batch.data.map(({ body }) => ({
        blocked: blockedSource(body.blockedURL),
        directive: cut(body.effectiveDirective),
        disposition: body.disposition,
        document: pathOf(body.documentURL),
        line: body.lineNumber ?? null,
        source: sourceOf(body.sourceFile)
      }))
    : null
}

const reportRefused: ApiErrorResponse = {
  code: 'invalid_input',
  message: 'A content policy report is a violation report a browser sends'
}

const reportTooLarge: ApiErrorResponse = {
  code: 'invalid_input',
  message: 'A content policy report fits in 64 KiB'
}

const unsupportedType: ApiErrorResponse = {
  code: 'invalid_input',
  message:
    'A content policy report is application/reports+json or application/csp-report'
}

/**
 * Where the browser sends what the content policy would have blocked. Nobody
 * reads the answer, so it is counted before anything else, its body refused
 * past its budget before it is read, and one line is
 * logged per distinct violation in a batch, up to `CSP_LINES_PER_REPORT_MAX`:
 * the field data that says whether
 * the policy can be enforced. Workers Logs keep it seven days, like every log.
 */
export const registerCspReportRoute = ({
  app,
  limit
}: {
  app: Hono
  /** Counted per address, apart from the screens' own error reports. */
  limit: MiddlewareHandler
}): void => {
  app.post(
    API_ROUTES.cspReports,
    limit,
    limitBody({ maxBytes: CSP_REPORT_BODY_MAX_BYTES, refusal: reportTooLarge }),
    async (context) => {
      const contentType = contentTypeOf(context.req.header('Content-Type'))

      if (contentType === null) {
        return context.json(unsupportedType, 415)
      }

      const text = await context.req.text()

      const violations = cspViolationsIn({ contentType, text })

      if (violations === null) {
        return context.json(reportRefused, 400)
      }

      const counted = new Map<string, CspViolation & { count: number }>()

      for (const violation of violations) {
        const key = JSON.stringify(violation)
        const seen = counted.get(key)

        counted.set(key, { ...violation, count: (seen?.count ?? 0) + 1 })
      }

      for (const violation of [...counted.values()].slice(
        0,
        CSP_LINES_PER_REPORT_MAX
      )) {
        logger.warn('A page broke its content policy', violation)
      }

      return context.body(null, 204)
    }
  )
}
