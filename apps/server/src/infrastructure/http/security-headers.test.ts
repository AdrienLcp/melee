import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vite-plus/test'

import { createHttpApp } from '@/infrastructure/http/http-app'
import { SECURITY_HEADERS } from '@/infrastructure/http/security-headers'

const appAnswering = (response: () => Response) => {
  const app = createHttpApp()

  app.get('/served', response)
  app.get('/throws', () => {
    throw new Error('boom')
  })

  return app
}

describe('withSecurityHeaders', () => {
  it('[security-headers] writes every header on a route, a miss and a throw', async () => {
    const app = appAnswering(() => new Response('ok'))

    for (const path of ['/served', '/nowhere', '/throws']) {
      const response = await app.request(path)

      for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
        expect(response.headers.get(name)).toBe(value)
      }
    }
  })

  it('[security-headers] writes them on a fetched response, whose headers are immutable', async () => {
    const fetched = await fetch('data:text/html,<p>shell</p>')
    const app = appAnswering(() => fetched)

    const response = await app.request('/served')

    expect(response.headers.get('X-Frame-Options')).toBe('DENY')
    expect(await response.text()).toBe('<p>shell</p>')
  })
})

const ASSET_HEADERS_FILE = resolve(
  import.meta.dirname,
  '../../../../game/public/_headers'
)

/** The headers the asset server sends on every path, read from `_headers`. */
const assetServerHeaders = async (): Promise<Record<string, string>> => {
  const lines = (await readFile(ASSET_HEADERS_FILE, 'utf8')).split('\n')
  const headers: Record<string, string> = {}

  for (const line of lines.slice(lines.indexOf('/*') + 1)) {
    const header = /^\s+([\w-]+):\s*(.+)$/.exec(line)

    if (header?.[1] === undefined || header[2] === undefined) {
      break
    }

    headers[header[1]] = header[2]
  }

  return headers
}

describe('SECURITY_HEADERS', () => {
  it('[security-headers] are what the asset server sends on every path', async () => {
    expect(await assetServerHeaders()).toEqual(SECURITY_HEADERS)
  })

  it('[security-headers] report against a content policy that names every source the game loads', () => {
    const policy = SECURITY_HEADERS['Content-Security-Policy-Report-Only']
    const directives = new Map(
      policy.split('; ').map((directive) => {
        const [name = '', ...sources] = directive.split(' ')

        return [name, sources]
      })
    )

    expect(directives.get('default-src')).toEqual(["'self'"])
    expect(directives.get('script-src')).toEqual(
      expect.arrayContaining(["'self'", 'https://analytics.adrienlcp.com'])
    )
    expect(directives.get('script-src')).not.toContain("'unsafe-inline'")
    expect(directives.get('script-src')).not.toContain("'unsafe-eval'")
    expect(directives.get('connect-src')).toEqual(
      expect.arrayContaining([
        "'self'",
        'wss://melee.adrienlcp.com',
        'https://analytics.adrienlcp.com'
      ])
    )
    expect(directives.get('img-src')).toEqual(["'self'", 'data:'])
    expect(directives.get('media-src')).toContain('https://*.dzcdn.net')
    expect(directives.get('object-src')).toEqual(["'none'"])
    expect(directives.get('frame-ancestors')).toEqual(["'none'"])
    expect(directives.get('base-uri')).toEqual(["'self'"])
    expect(directives.get('form-action')).toEqual(["'self'"])
    expect(directives.get('report-uri')).toEqual(['/api/csp-reports'])
    expect(directives.get('report-to')).toEqual(['csp'])
    expect(SECURITY_HEADERS['Reporting-Endpoints']).toBe(
      'csp="/api/csp-reports"'
    )
  })
})
