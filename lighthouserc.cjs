const ORIGIN = 'http://localhost:3100'

/**
 * A code no room is opened under in CI: the player's page loads the same
 * chunks in front of it as in front of a lobby, and asks for no live room.
 * Upper case, because the QR code encodes the link that way (`scannedUrlOf`).
 */
const PLAYER_ARRIVAL = `${ORIGIN}/PLAY/XXXX`

const FRONT_DOORS = ['/en', '/en/blindtest', '/en/credits', '/en/legal']

module.exports = {
  ci: {
    assert: {
      assertMatrix: [
        {
          aggregationMethod: 'median',
          assertions: {
            'categories:accessibility': ['error', { minScore: 1 }],
            'categories:best-practices': ['error', { minScore: 1 }]
          },
          matchingUrlPattern: '.*'
        },
        {
          aggregationMethod: 'median',
          assertions: {
            'categories:seo': ['error', { minScore: 1 }]
          },
          matchingUrlPattern: `^${ORIGIN}/(en|fr)(/|$)`
        }
      ]
    },
    // No performance score and no script budget: simulated throttling swings
    // them between two runs of one build, and a feature has to raise them by
    // hand. A part that loads shows a loader instead. The three categories
    // left score the same on every run, so one run is enough.
    collect: {
      numberOfRuns: 1,
      settings: {
        onlyCategories: ['accessibility', 'best-practices', 'seo']
      },
      startServerCommand: 'pnpm --filter @melee/server preview',
      startServerReadyPattern: 'Local:',
      url: [...FRONT_DOORS.map((path) => `${ORIGIN}${path}`), PLAYER_ARRIVAL]
    },
    upload: {
      outputDir: '.lighthouseci',
      target: 'filesystem'
    }
  }
}
