import { describe, expect, it } from 'vitest'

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
