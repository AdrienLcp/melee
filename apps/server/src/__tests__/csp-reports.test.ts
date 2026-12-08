import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  apiErrorResponseSchema,
  CSP_REPORT_BODY_MAX_BYTES,
  type CspReportBatch,
  type LegacyCspReport
} from '@melee/protocol/http'
import { API_ROUTES } from '@melee/protocol/routes'

import {
  CSP_FIELD_MAX,
  CSP_LINES_PER_REPORT_MAX
} from '@/infrastructure/http/csp-reports'
import { logger } from '@/infrastructure/logging/logger'
import { createApp } from '@/infrastructure/node/node-app'

const ADDRESS = '203.0.113.7'

const VIOLATION: CspReportBatch[number] = {
  body: {
    blockedURL: 'https://images.example/cover.jpg?token=secret',
    disposition: 'report',
    documentURL: 'https://melee.adrienlcp.com/play/ABCD?from=qr',
    effectiveDirective: 'img-src',
    lineNumber: 12,
    sourceFile: 'https://melee.adrienlcp.com/assets/index-B3x9q.js?v=2'
  },
  type: 'csp-violation'
}

const LEGACY: LegacyCspReport = {
  'csp-report': {
    'blocked-uri': 'inline',
    'document-uri': 'https://melee.adrienlcp.com/fr?q=nickname',
    'violated-directive': 'script-src-elem'
  }
}

const posted = ({
  body,
  contentType
}: {
  body: string
  contentType: string
}): RequestInit => ({
  body,
  headers: { 'cf-connecting-ip': ADDRESS, 'content-type': contentType },
  method: 'POST'
})

const postBatch = (body: string): RequestInit =>
  posted({ body, contentType: 'application/reports+json' })

const loggedLines = (warn: ReturnType<typeof vi.spyOn>): string =>
  JSON.stringify(warn.mock.calls)

describe('content policy reports', () => {
  let warn: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    warn = vi.spyOn(logger, 'warn').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('[csp-reports] logs a batch from the Reporting API, one line per distinct violation', async () => {
    const { app } = createApp()

    const response = await app.request(
      API_ROUTES.cspReports,
      postBatch(JSON.stringify([VIOLATION, VIOLATION]))
    )

    expect(response.status).toBe(204)
    expect(warn).toHaveBeenCalledOnce()
    expect(warn).toHaveBeenCalledWith('A page broke its content policy', {
      blocked: 'https://images.example',
      count: 2,
      directive: 'img-src',
      disposition: 'report',
      document: '/play/ABCD',
      line: 12,
      source: 'https://melee.adrienlcp.com/assets/index-B3x9q.js'
    })
  })

  it('[csp-reports] logs a report-uri report, and no query, token or address', async () => {
    const { app } = createApp()

    const response = await app.request(
      API_ROUTES.cspReports,
      posted({
        body: JSON.stringify(LEGACY),
        contentType: 'application/csp-report; charset=utf-8'
      })
    )

    expect(response.status).toBe(204)
    expect(warn).toHaveBeenCalledWith('A page broke its content policy', {
      blocked: 'inline',
      count: 1,
      directive: 'script-src-elem',
      disposition: 'report',
      document: '/fr',
      line: null,
      source: null
    })
    expect(loggedLines(warn)).not.toMatch(/nickname|secret|from=qr|203\.0/)
  })

  it('[csp-reports] logs a few short lines however much a report holds', async () => {
    const { app } = createApp()
    const long = 'x'.repeat(2_000)
    const batch = Array.from({ length: 12 }, (_, index) => ({
      ...VIOLATION,
      body: {
        ...VIOLATION.body,
        effectiveDirective: `${index}-${long}`,
        sourceFile: `https://melee.adrienlcp.com/${long}`
      }
    }))

    const response = await app.request(
      API_ROUTES.cspReports,
      postBatch(JSON.stringify(batch))
    )

    expect(response.status).toBe(204)
    expect(warn).toHaveBeenCalledTimes(CSP_LINES_PER_REPORT_MAX)

    for (const [, violation] of warn.mock.calls) {
      expect(violation).toMatchObject({
        directive: expect.stringMatching(new RegExp(`^.{1,${CSP_FIELD_MAX}}$`)),
        source: expect.stringMatching(new RegExp(`^.{1,${CSP_FIELD_MAX}}$`))
      })
    }
  })

  it('[csp-reports] refuses a body past its budget, declared or not', async () => {
    const { app } = createApp()
    const padded = JSON.stringify([
      {
        ...VIOLATION,
        body: {
          ...VIOLATION.body,
          originalPolicy: 'x'.repeat(CSP_REPORT_BODY_MAX_BYTES)
        }
      }
    ])

    const response = await app.request(API_ROUTES.cspReports, postBatch(padded))

    expect(response.status).toBe(413)
    expect(warn).not.toHaveBeenCalled()
  })

  it('[csp-reports] refuses what is not a violation report', async () => {
    const { app } = createApp()

    for (const body of [
      '{not json',
      '[]',
      JSON.stringify([{ ...VIOLATION, type: 'deprecation' }]),
      JSON.stringify({ 'csp-report': { 'blocked-uri': 'inline' } })
    ]) {
      const response = await app.request(
        API_ROUTES.cspReports,
        posted({
          body,
          contentType: body.startsWith('{')
            ? 'application/csp-report'
            : 'application/reports+json'
        })
      )

      expect(response.status).toBe(400)
      expect(apiErrorResponseSchema.parse(await response.json()).code).toBe(
        'invalid_input'
      )
    }

    expect(warn).not.toHaveBeenCalled()
  })

  it('[csp-reports] refuses a body of any other type', async () => {
    const { app } = createApp()

    const response = await app.request(
      API_ROUTES.cspReports,
      posted({ body: JSON.stringify([VIOLATION]), contentType: 'text/plain' })
    )

    expect(response.status).toBe(415)
    expect(warn).not.toHaveBeenCalled()
  })
})
