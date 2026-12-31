import { expect, type Page, test } from '@playwright/test'

/**
 * Not a journey: the one screen that may never scroll, measured. A question and
 * its four choices are all visible at once on every viewport, at every ratio,
 * for the worst content the bank holds — and a geometry claim only a browser
 * can check.
 *
 * The room is a stub. The socket is answered in the page with a snapshot built
 * here, so the question on screen is the one under test rather than whichever
 * the server deals, and nothing waits on a countdown.
 */

// Every page arrives on `page-enter`, 8px low for 260ms, and the first viewport
// is measured inside that window: a slow runner caught the page a pixel or two
// under the fold. The geometry under test is the settled one.
test.use({ reducedMotion: 'reduce' })

/**
 * Folding phones in CSS pixels, their browser's bars taken off: an iPhone Duo
 * closed, open and split in two, then a Galaxy Z Flip open on its side and a
 * Fold Ultra open. Near square or short and wide, between the shapes below.
 * A closed Flip is left out: nobody is meant to play on a screen that small.
 */
const FOLDING_PHONES = [
  [382, 580],
  [594, 368],
  [669, 867],
  [951, 585],
  [385, 571],
  [840, 345],
  [859, 840]
] as const

const VIEWPORTS = [
  [320, 568],
  [360, 640],
  [390, 844],
  [430, 932],
  [568, 320],
  [667, 375],
  [812, 375],
  [768, 1024],
  [1024, 768],
  [900, 900],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
  [3440, 1440],
  [1080, 1920],
  ...FOLDING_PHONES
] as const

/**
 * A television's own browser: a 1080p panel at twice the density hands the
 * page 960×540 CSS pixels — short, wide, read from three metres and never
 * hovered. A family evening ran its console there with no wall.
 */
const TELEVISION = [960, 540] as const

/**
 * The same browser with its address bar still up: sixty pixels of the 540
 * are the browser's. No TCL was measured — it is a margin.
 */
const TELEVISION_UNDER_ITS_BAR = [960, 480] as const

/**
 * A 4K panel either way up and a television's browser, its bar up or down,
 * beside every viewport above. Only the screen the room reads is held to them: nobody holds a phone
 * with that many pixels.
 */
const ROOM_VIEWPORTS = [
  ...VIEWPORTS,
  TELEVISION,
  TELEVISION_UNDER_ITS_BAR,
  [3840, 2160],
  [2160, 3840]
] as const

/**
 * The wall is a television, a monitor or a tablet hung up for the evening: it
 * is held to every room viewport whose short side is at least 720px, and to a
 * television's own browser, its bar up or down.
 */
const WALL_VIEWPORTS = ROOM_VIEWPORTS.filter(
  ([width, height]) =>
    Math.min(width, height) >= 720 ||
    [TELEVISION, TELEVISION_UNDER_ITS_BAR].some(
      ([tvWidth, tvHeight]) => width === tvWidth && height === tvHeight
    )
)

/** A line in every language a screen reads, the French one standing in for Portuguese. */
const inEveryLocale = (fr: string, en: string = fr) => ({ en, fr, pt: fr })

type Question = {
  category: string
  choices: [string, string, string, string]
  id: string
  prompt: string
}

/**
 * The bank rows the redesign was measured against, verbatim. The bank's one
 * 275-character choice is not here: it was repaired to 123 in
 * `question-repairs.json`, because no screen could hold it at the floor.
 */
const LONGEST_PROMPT: Question = {
  // The longest French prompt: 192 characters.
  category: 'geography',
  choices: ['France', 'Portugal', 'République populaire de Chine', 'Brésil'],
  id: 'mintaka-8db29866',
  prompt:
    'Quel pays nous a donné la Statue de la Liberté en mille huit cent soixante-seize, pour marquer le centenaire de la Déclaration d’indépendance des États-Unis de mille sept cent soixante-seize ?'
}

const WORST_CASES: Question[] = [
  LONGEST_PROMPT,
  {
    // Four long choices at once, up to 160 characters each.
    category: 'arts',
    choices: [
      'Ils ont prononcé leurs vœux et sont devenus partenaires de vie.',
      "Ils se sont dit qu'il vaudrait mieux qu'ils arrêtent de se voir pendant un moment car Céleste doit aider le Grand Esprit.",
      'Ils se sont disputés.',
      "Rocher lui a dit que, avant il était amoureux d'une autre éléphante et que Céleste lui ressemblait, c'est pour ça qu'elle l'attirait, alors elle s'est fâchée."
    ],
    id: 'vikidia-bravelands-13',
    prompt:
      "Qu'ont fait Rocher et Céleste à la mare sacré où l'a emmené Rocher ?"
  },
  {
    // The most choice text in one row: 382 characters over four tiles.
    category: 'everyday',
    choices: [
      'Les verbes du 2e groupes sont ceux qui se terminent par -ir et qui font -issons au présent, par exemple nous finissons.',
      'Les verbes du 2e groupes sont ceux qui se terminent par -issons',
      'Les verbes du 2e groupes sont ceux qui se terminent par -ir et qui font -irons au présent, par exemple nous irons.',
      'Les verbes du 2e groupes sont ceux qui se terminent par -re, par exemple nous prenons.'
    ],
    id: 'vikidia-conjugaison-4',
    prompt: 'Quels sont les verbes du 2e groupe?'
  },
  {
    // A long question over long choices, which no other row beats on both.
    category: 'arts',
    choices: [
      "Il doit porter une vieille dame jusqu'au Camp Jupiter ; la vieille dame est Junon",
      'Il doit aider un vieux monsieur à traverser la route ; le monsieur est Neptune',
      'Il doit aller dans le tunnel et ouvrir un portail car une jeune fille le lui a demandé ; cette jeune fille est Diane',
      'Il doit protéger un homme qui est saoul ; cet homme est Bacchus'
    ],
    id: 'vikidia-heros-de-l-olympe-1',
    prompt:
      "Quand Percy arrive à l'entrée du Camp Jupiter, une personne lui demande quelque chose. Que doit il faire et qui est cette personne ?"
  }
]

const ROOM_CODE = 'KWRH'

/**
 * The stub's whole notion of time: the client only ever draws the server's
 * deadline, and a frozen one keeps the round's clock where it was dealt.
 */
const SERVER_TIME = 1_800_000_000_000

const players = [
  {
    board: null,
    colour: 1,
    head: 'round',
    id: 'p1',
    isConnected: true,
    isReady: false,
    nickname: 'Wolfgangamadeusmozar',
    score: 11
  },
  {
    board: null,
    colour: 2,
    head: 'round',
    id: 'p2',
    isConnected: true,
    isReady: false,
    nickname: 'Mamie Jo',
    score: 14
  },
  {
    board: null,
    colour: 3,
    head: 'round',
    id: 'p3',
    isConnected: true,
    isReady: false,
    nickname: 'Théo',
    score: 8
  }
]

const choosingView = (question: Question) => ({
  code: ROOM_CODE,
  isHostConnected: true,
  isPaused: false,
  isWallConnected: false,
  openingRefusedFor: null,
  phase: 'playing',
  playedGames: [],
  players,
  readyStartsAt: null,
  round: {
    activeBuzz: null,
    advancesAt: null,
    answers: [],
    awards: [],
    content: {
      choices: question.choices.map((choice) => inEveryLocale(choice)),
      kind: 'quiz',
      prompt: {
        category: question.category,
        figure: null,
        flag: null,
        id: question.id,
        photo: null,
        prompt: inEveryLocale(question.prompt),
        rebus: null,
        silhouette: null
      },
      revealedQuestion: null
    },
    countdownMs: 3_000,
    duel: null,
    id: 'r4',
    index: 4,
    isFinal: false,
    isFlaggedForReview: false,
    isReadyHold: false,
    joinedAfterStart: false,
    lineUpAt: 0,
    lockedOutPlayerIds: [],
    openedWithPlayerIds: null,
    revealedAnswers: [],
    stakes: [],
    startsAt: SERVER_TIME - 2_000,
    yourPick: null
  },
  roundElapsedMs: 2_000,
  settings: {
    autoAdvanceMs: null,
    board: { kind: 'off' },
    countdownMs: 3_000,
    game: {
      categories: [],
      kind: 'quiz',
      language: 'fr',
      roundDurationMs: 30_000,
      wellKnownOnly: false
    },
    hasJudge: false,
    lineUp: [
      {
        categories: [],
        kind: 'quiz',
        language: 'fr',
        roundDurationMs: 30_000,
        wellKnownOnly: false
      }
    ],
    lineUpAt: 0,
    mode: { kind: 'choice' },
    roundCount: 10,
    runningOrder: [],
    teams: { kind: 'off' },
    teamScoring: 'balanced'
  },
  soundsEverywhere: false,
  teams: [],
  youId: 'p1',
  yourVerdict: null
})

/**
 * The same round on a console whose host took the first seat. It is withheld
 * the answer the way a player is. No wall is paired: beside one the console is
 * the podium, whose columns scroll by design, so the screen held to the
 * viewport is the console standing alone.
 */
const seatedHostView = (question: Question) => ({
  ...choosingView(question),
  challengeHand: [],
  currentContent: { kind: 'quiz', question: null },
  deckSummaries: [],
  furthestCase: 0,
  isSpeaker: true,
  isWallConnected: false,
  lineUpPlayed: [],
  playedContentIds: [],
  remainingPoolSize: 40,
  silentClip: null,
  soundCheck: null,
  soundsEverywhere: false,
  volume: null,
  wallCount: 0,
  walls: []
})

const table = [
  'Wolfgangamadeusmozar',
  'Mamie Jo',
  'Théo',
  'Zoé',
  'Bertrand',
  'Inès',
  'Anne-Charlotte',
  'Marc'
].map((nickname, seat) => ({
  board: null,
  colour: (seat % 12) + 1,
  head: seat < 12 ? 'round' : 'square',
  id: `p${seat + 1}`,
  isConnected: true,
  isReady: false,
  nickname,
  score: seat * 3
}))

/**
 * The same round on a console nobody sat down at, which is the screen the room
 * reads: the four tiles printed, a full table of pawns, three of them in. It
 * has a header and a footer the other two do not, and the same rule.
 */
const consoleView = (question: Question) => {
  const view = seatedHostView(question)

  return {
    ...view,
    players: table,
    round: {
      ...view.round,
      answers: ['p2', 'p3', 'p6'].map((playerId) => ({
        atServerTime: SERVER_TIME - 1_000,
        playerId
      }))
    },
    youId: null
  }
}

/**
 * The same round on the screen of a seat outside its duel, which reads it over
 * a duellist's shoulder: the question and the four tiles, printed.
 */
const duelWatchedView = (question: Question) => {
  const view = choosingView(question)
  const duellists = ['p2', 'p3']

  return {
    ...view,
    round: {
      ...view.round,
      duel: { seatIds: duellists, teamIds: ['team-1', 'team-2'] },
      openedWithPlayerIds: duellists
    },
    settings: { ...view.settings, teams: { count: 2, kind: 'drawn' } },
    teams: [['p1', 'p2'], ['p3']].map((seatIds, team) => ({
      board: null,
      colour: team + 1,
      gain: 0,
      id: `team-${team + 1}`,
      name: null,
      score: 0,
      seatIds
    }))
  }
}

type Seat = {
  /** What the test is titled by. */
  name: string
  /** The route the screen is opened on. */
  path: string
  role: 'host' | 'player' | 'room'
  view: (question: Question) => object
}

const SEATS: Seat[] = [
  {
    name: 'player',
    path: `/play/${ROOM_CODE}`,
    role: 'player',
    view: choosingView
  },
  {
    name: 'player watching a duel',
    path: `/play/${ROOM_CODE}`,
    role: 'player',
    view: duelWatchedView
  },
  {
    name: 'host',
    path: `/host/${ROOM_CODE}`,
    role: 'host',
    view: seatedHostView
  },
  { name: 'room', path: `/host/${ROOM_CODE}`, role: 'room', view: consoleView }
]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/**
 * Stamps the round with the answer mode and the duration the settings carry,
 * the way the server does as a round opens — so a fixture written against the
 * settings draws the round it describes. A round that names its own wins.
 */
const withStampedRound = (view: object): object => {
  if (
    !('round' in view && isRecord(view.round)) ||
    !('settings' in view && isRecord(view.settings))
  ) {
    return view
  }

  const { game, mode } = view.settings

  return {
    ...view,
    round: {
      answerMode: isRecord(mode) ? mode.kind : null,
      durationMs: isRecord(game) ? (game.roundDurationMs ?? null) : null,
      ...view.round
    }
  }
}

/**
 * Answers the screen's socket the way the room would: a welcome carrying the
 * snapshot to the hello, a pong to every ping. The protocol version is echoed
 * from the hello, so a bump never strands this check on a stale number.
 */
/**
 * A resize returns before the page has answered it: React swaps the host's
 * panel on a media query, and a size read in that window measures the layout
 * of the previous viewport. Two frames is the swap committed and laid out.
 */
const resizeTo = async ({
  height,
  page,
  width
}: {
  height: number
  page: Page
  width: number
}): Promise<void> => {
  await page.setViewportSize({ height, width })
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((resolve) => requestAnimationFrame(resolve))
    await new Promise((resolve) => requestAnimationFrame(resolve))
  })
}

const serveRoom = async ({ page, view }: { page: Page; view: object }) => {
  await page.routeWebSocket(/\/ws\/rooms\//, (socket) => {
    socket.onMessage((raw) => {
      const message = JSON.parse(String(raw))

      if (message.type === 'hello') {
        socket.send(
          JSON.stringify({
            protocolVersion: message.protocolVersion,
            serverTime: SERVER_TIME,
            sessionId: message.sessionId,
            type: 'welcome',
            view: withStampedRound(view)
          })
        )
      }

      if (message.type === 'time.ping') {
        socket.send(
          JSON.stringify({
            clientSentAt: message.clientSentAt,
            serverTime: SERVER_TIME,
            type: 'time.pong'
          })
        )
      }
    })
  })
}

/** The legibility floor: no word of the question or a choice is drawn smaller. */
const FLOOR_PX = 14

type Overflow = {
  /** The smallest type any word of the question or the choices is set in. */
  floor: number
  /** What reaches furthest past the viewport, when anything does. */
  furthest: string | null
  page: number
  /** Every tile or card whose words run past its own box. */
  spills: string[]
  /** Every tile or card whose box runs past the viewport, or that something is drawn over. */
  strays: string[]
}

const measure = (): Overflow => {
  // A line set tighter than the face's own ascent and descent reaches past its
  // box by a sliver of an em, which no eye sees and which grows with the type:
  // a pixel at 1080p is three at 4K, where the same words are twice the size.
  const slackFor = (piece: HTMLElement): number =>
    Math.max(
      1,
      0.05 *
        Math.max(
          ...[piece, ...piece.querySelectorAll('*')].map((element) =>
            Number.parseFloat(getComputedStyle(element).fontSize)
          )
        )
    )
  const root = document.scrollingElement ?? document.documentElement
  const pieces = [
    ...document.querySelectorAll<HTMLElement>(
      '.answer-tile, .asked-question, .round-card, .stake-press'
    )
  ]

  const laidOver = [
    ...document.querySelectorAll<HTMLElement>(
      '.app-menu button, .answered-pawns, main > footer :is(button, a)'
    )
  ].filter((element) => element.checkVisibility())

  // A folded panel keeps its contents laid out under `content-visibility:
  // hidden`, which still reports a box; nobody can see it, so it reaches
  // nowhere.
  // The host's panel scrolls inside its own box, so nothing in it reaches
  // past the screen.
  const furthest = [...document.body.querySelectorAll<HTMLElement>('*')]
    .filter(
      (element) =>
        element.checkVisibility() && element.closest('.panel-screen') === null
    )
    .map((element) => ({
      bottom: element.getBoundingClientRect().bottom,
      element
    }))
    .filter(({ bottom }) => bottom > innerHeight + 0.5)
    .toSorted((a, b) => b.bottom - a.bottom)[0]

  const words = [
    ...document.querySelectorAll<HTMLElement>(
      '.answer-tile .title, .answer-tile .subtitle, .asked-question .prompt'
    )
  ]

  return {
    floor: Math.min(
      ...words.map((word) => Number.parseFloat(getComputedStyle(word).fontSize))
    ),
    furthest:
      furthest === undefined
        ? null
        : `${furthest.element.tagName.toLowerCase()}.${furthest.element.className} @${Math.round(furthest.bottom)}`,
    page: Math.max(
      root.scrollHeight - innerHeight,
      root.scrollWidth - innerWidth,
      0
    ),
    spills: pieces
      .filter((piece) => {
        const slack = slackFor(piece)
        const { down, right } = window.contentsPast(piece)

        // Half a pixel over: `scrollHeight` is rounded and this is not.
        return (
          (piece.scrollHeight > piece.clientHeight + slack &&
            down > slack + 0.5) ||
          (piece.scrollWidth > piece.clientWidth + slack && right > slack + 0.5)
        )
      })
      .map((piece) => piece.textContent?.slice(0, 24) ?? ''),
    strays: [
      ...pieces.filter((piece) => {
        const box = piece.getBoundingClientRect()

        return (
          box.top < 0 ||
          box.left < 0 ||
          box.bottom > innerHeight + 0.5 ||
          box.right > innerWidth + 0.5
        )
      }),
      // The console's pawns and presses, and the menu in its corner, are laid
      // out apart from the tiles: a stage short of height drew them over the
      // last ones without a pixel scrolling.
      ...pieces.filter(
        (piece) =>
          piece.matches('.answer-tile') &&
          laidOver.some((other) => {
            const one = piece.getBoundingClientRect()
            const two = other.getBoundingClientRect()

            return (
              Math.min(one.right, two.right) - Math.max(one.left, two.left) >
                1 &&
              Math.min(one.bottom, two.bottom) - Math.max(one.top, two.top) > 1
            )
          })
      )
    ].map((piece) => piece.textContent?.slice(0, 24) ?? '')
  }
}

declare global {
  interface Window {
    /** How far a box's contents, drawn, pass its inner edges, in CSS pixels. */
    contentsPast: (box: Element) => { down: number; right: number }
  }
}

test.beforeEach(async ({ browserName, context }) => {
  await context.addInitScript(() => {
    localStorage.setItem('melee:volume', '0')
    localStorage.setItem('melee:nickname', 'Wolfgangamadeusmozar')

    // Read beside `scrollHeight`, never without it: Firefox and WebKit count a
    // box's end padding after contents that only reach into it, and report a
    // card whose words are all inside.
    window.contentsPast = (box) => {
      const range = document.createRange()
      const edge = box.getBoundingClientRect()
      const { borderBottomWidth, borderRightWidth } = getComputedStyle(box)

      range.selectNodeContents(box)

      const contents = range.getBoundingClientRect()

      return {
        down:
          contents.bottom - edge.bottom + Number.parseFloat(borderBottomWidth),
        right: contents.right - edge.right + Number.parseFloat(borderRightWidth)
      }
    }
  })

  // Chromium and Firefox run headless without scrollbars, as a phone draws
  // them; WebKit lays the page's own out, 8px off every scroller.
  if (browserName === 'webkit') {
    await context.addInitScript(() => {
      const sheet = new CSSStyleSheet()

      sheet.replaceSync('::-webkit-scrollbar { display: none }')
      document.adoptedStyleSheets = [sheet]
    })
  }
})

for (const seat of SEATS) {
  for (const question of WORST_CASES) {
    test(`[layout] ${seat.name}, ${question.id}: the question and its four choices never scroll`, async ({
      page
    }) => {
      await serveRoom({ page, view: seat.view(question) })
      await page.setViewportSize({ height: 844, width: 390 })
      await page.goto(seat.path)
      await expect(page.locator('.answer-tile')).toHaveCount(4)
      await page.evaluate(() => document.fonts.ready.then(() => {}))

      const faults: string[] = []

      for (const [width, height] of seat.role === 'room'
        ? ROOM_VIEWPORTS
        : VIEWPORTS) {
        await resizeTo({ height, page, width })

        const overflow = await page.evaluate(measure)

        if (
          overflow.floor < FLOOR_PX ||
          overflow.furthest !== null ||
          overflow.page > 0 ||
          overflow.spills.length > 0 ||
          overflow.strays.length > 0
        ) {
          faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
        }
      }

      expect(faults).toEqual([])
      // The sweep outlasts the close of the socket StrictMode tore down, which
      // once overwrote the live one and greyed every control out.
      await expect(page.locator('.alert[role=status]')).toHaveText('')
    })
  }
}

/**
 * A staked round on a seat, before its stake and once the duo is held: the
 * three presses that say what each pays, then the two tiles the duo bought,
 * in the place the presses left. The seat holds no candidate before it stakes.
 */
const stakedView = ({
  question,
  stake,
  view
}: {
  question: Question
  stake: 'duo' | null
  view: (question: Question) => object
}): object => {
  const base = view(question)

  if (
    !('round' in base && isRecord(base.round)) ||
    !('settings' in base && isRecord(base.settings))
  ) {
    return base
  }

  const content = isRecord(base.round.content) ? base.round.content : {}

  return {
    ...base,
    round: {
      ...base.round,
      content: {
        ...content,
        choices:
          stake === null
            ? []
            : question.choices
                .slice(0, 2)
                .map((choice) => inEveryLocale(choice))
      },
      stakes: stake === null ? [] : [{ playerId: 'p1', stake }]
    },
    settings: { ...base.settings, mode: { kind: 'staked' } }
  }
}

for (const seat of SEATS.filter(
  ({ name }) => name === 'player' || name === 'host'
)) {
  for (const stake of [null, 'duo'] as const) {
    for (const question of stake === null ? [LONGEST_PROMPT] : WORST_CASES) {
      test(`[layout] ${seat.name}, staked, ${stake ?? 'the three stakes'}, ${question.id}: never scrolls`, async ({
        page
      }) => {
        await serveRoom({
          page,
          view: stakedView({ question, stake, view: seat.view })
        })
        await page.setViewportSize({ height: 844, width: 390 })
        await page.goto(seat.path)
        await expect(
          page.locator(stake === null ? '.stake-press' : '.answer-tile')
        ).toHaveCount(stake === null ? 3 : 2)
        await page.evaluate(() => document.fonts.ready.then(() => {}))

        const faults: string[] = []

        for (const [width, height] of VIEWPORTS) {
          await resizeTo({ height, page, width })

          const overflow = await page.evaluate(measure)

          if (
            overflow.floor < FLOOR_PX ||
            overflow.furthest !== null ||
            overflow.page > 0 ||
            overflow.spills.length > 0 ||
            overflow.strays.length > 0
          ) {
            faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
          }
        }

        expect(faults).toEqual([])
      })
    }
  }
}

const ATLAS_NAME_GAME = {
  direction: 'name',
  kind: 'atlas',
  places: ['countries'],
  roundDurationMs: 30_000
}

/**
 * The same seats on Atlas's `name` round, where the map is the question card's
 * picture: it asks for a share of the height a quiz prompt never did, beside
 * the longest four country names the map deals.
 */
const asNameRound = (view: object): object => {
  if (
    !('round' in view && isRecord(view.round)) ||
    !('settings' in view && isRecord(view.settings))
  ) {
    return view
  }

  return {
    ...view,
    ...('currentContent' in view ? { currentContent: null } : {}),
    round: {
      ...view.round,
      content: {
        choices: [
          {
            en: 'Democratic Republic of the Congo',
            fr: 'République démocratique du Congo',
            pt: 'República Democrática do Congo'
          },
          {
            en: 'Central African Republic',
            fr: 'République centrafricaine',
            pt: 'República Centro-Africana'
          },
          {
            en: 'Republic of the Congo',
            fr: 'République du Congo',
            pt: 'República do Congo'
          },
          { en: 'South Sudan', fr: 'Soudan du Sud', pt: 'Sudão do Sul' }
        ],
        direction: 'name',
        kind: 'atlas',
        revealedPlacements: null,
        shown: {
          kind: 'country',
          places: 'countries',
          point: { latitude: -2.9, longitude: 23.6 }
        },
        target: null
      }
    },
    settings: {
      ...view.settings,
      game: ATLAS_NAME_GAME,
      lineUp: [ATLAS_NAME_GAME]
    }
  }
}

/** The map's presses, by name, that its frame cuts or hides. */
const pressesOutsideTheMap = (): string[] => {
  const map = document.querySelector('.map-question .world-map')

  if (map === null) {
    return []
  }

  const frame = map.getBoundingClientRect()

  return [...map.querySelectorAll<HTMLElement>('.controls .button')]
    .filter((press) => {
      const box = press.getBoundingClientRect()

      return (
        box.top < frame.top - 0.5 ||
        box.left < frame.left - 0.5 ||
        box.bottom > frame.bottom + 0.5 ||
        box.right > frame.right + 0.5
      )
    })
    .map((press) => press.getAttribute('aria-label') ?? press.className)
}

for (const seat of SEATS) {
  test(`[layout] ${seat.name}, atlas name round: the map and its four choices never scroll`, async ({
    page
  }) => {
    await serveRoom({ page, view: asNameRound(seat.view(LONGEST_PROMPT)) })
    // French runs longer, and its shorter prompt once narrowed the map.
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
    })
    await page.setViewportSize({ height: 844, width: 390 })
    await page.goto(seat.path)
    await expect(page.locator('.answer-tile')).toHaveCount(4)
    await expect(page.locator('.map-question .world-map')).toBeVisible()
    // The map is a lazy chunk: measured before it lands, it has no presses to cut.
    await expect(
      page.locator('.map-question .world-map .controls .button')
    ).toHaveCount(3)
    await page.evaluate(() => document.fonts.ready.then(() => {}))

    const faults: string[] = []

    for (const [width, height] of seat.role === 'room'
      ? ROOM_VIEWPORTS
      : VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measure)
      const cutPresses = await page.evaluate(pressesOutsideTheMap)

      if (
        overflow.floor < FLOOR_PX ||
        overflow.furthest !== null ||
        overflow.page > 0 ||
        overflow.spills.length > 0 ||
        overflow.strays.length > 0 ||
        cutPresses.length > 0
      ) {
        faults.push(
          `${width}×${height} ${JSON.stringify({ ...overflow, cutPresses })}`
        )
      }
    }

    expect(faults).toEqual([])
  })
}

/**
 * The reveal on the screen the room reads: the answer, what the table said, the
 * standings and the hold bar, all inside the viewport at once — above the split
 * side by side, below it under a one-line score track, with a chip per distinct
 * answer.
 */
const said = [
  'France',
  'République populaire de Chine',
  'France',
  'Portugal',
  'France',
  'Brésil',
  'France',
  'Portugal'
]

const revealedView = (
  content: object,
  { round = {}, settings = {} }: { round?: object; settings?: object } = {}
) => {
  const view = consoleView(LONGEST_PROMPT)
  const revealedAnswers = table.map(({ id }, seat) => ({
    atServerTime: SERVER_TIME - 1_000,
    isCorrect: said[seat] === 'France',
    playerId: id,
    said: said[seat]
  }))

  return {
    ...view,
    phase: 'revealed',
    round: {
      ...view.round,
      advancesAt: SERVER_TIME + 20_000,
      awards: revealedAnswers
        .filter((answer) => answer.isCorrect)
        .map(({ playerId }, order) => ({
          isPerfect: true,
          isUnsent: false,
          playerId,
          points: 3 + Math.max(0, 3 - order),
          scoredAfterMs: null,
          speedBonus: Math.max(0, 3 - order),
          verdict: { isCorrect: true, kind: 'single' }
        })),
      content,
      countdownMs: 3_000,
      isFinal: false,
      isFlaggedForReview: false,
      isReadyHold: false,
      revealedAnswers,
      ...round
    },
    settings: { ...view.settings, autoAdvanceMs: 25_000, ...settings }
  }
}

const QUIZ_WITH_A_NOTE = {
  ...choosingView(LONGEST_PROMPT).round.content,
  revealedQuestion: {
    answer: inEveryLocale('France'),
    note: inEveryLocale(
      'Offerte par la France pour le centenaire de la Déclaration d’indépendance, elle fut inaugurée à New York en 1886, dix ans après la date prévue.'
    )
  }
}

/** A country's population under its outline, the country's name among the bank's longest. */
const OUTLINED_QUANTITY = {
  family: 'population.country',
  kind: 'bank',
  names: {
    en: 'Democratic Republic of the Congo',
    fr: 'République démocratique du Congo',
    pt: 'República Democrática do Congo'
  },
  photo: null,
  silhouette: '0ca305eca97b.svg'
}

/** The bank's longest building name under its tallest photograph, 208 by 640. */
const TALL_PHOTOGRAPHED_QUANTITY = {
  family: 'height.building',
  kind: 'bank',
  names: {
    en: 'Central Radio & TV Tower',
    fr: 'tour centrale de radio-télédiffusion de Pékin',
    pt: 'Torre Central de Rádio e TV de Pequim'
  },
  photo: { file: '8be689dd2d2c.webp', height: 640, width: 208 },
  silhouette: null
}

/** A price's sentence under the bank's widest photograph, 640 by 287. */
const WIDE_PHOTOGRAPHED_QUANTITY = {
  family: 'price.item',
  kind: 'bank',
  names: {
    en: 'A PlayStation 3 at its European launch, with its disc drive',
    fr: 'Une PlayStation 3 à sa sortie européenne, avec son lecteur de disques',
    pt: 'Uma PlayStation 3 no lançamento europeu, com leitor de discos'
  },
  photo: { file: 'b72f1e42d7b6.webp', height: 287, width: 640 },
  silhouette: null
}

/** Two buildings photographed, the bank's longest name on its tallest file beside a file lying down. */
const PHOTOGRAPHED_PAIR = {
  ask: { family: 'height.building', kind: 'bank' },
  left: TALL_PHOTOGRAPHED_QUANTITY.names,
  pictures: {
    left: { ...TALL_PHOTOGRAPHED_QUANTITY.photo, kind: 'photo' },
    right: { file: '51bb898a63d5.webp', height: 485, kind: 'photo', width: 640 }
  },
  right: { en: 'Burj Khalifa', fr: 'Burj Khalifa', pt: 'Burj Khalifa' }
}

const REVEALS = [
  {
    content: QUIZ_WITH_A_NOTE,
    name: 'quiz with a note'
  },
  {
    content: {
      kind: 'higherlower',
      pairs: [PHOTOGRAPHED_PAIR],
      revealedPairs: [
        { ...PHOTOGRAPHED_PAIR, leftValue: 405, rightValue: 828 }
      ],
      revealedSheets: table.map(({ id }, seat) => ({
        picks: [seat % 3 === 0 ? 'left' : 'right'],
        playerId: id
      })),
      yourPicks: null
    },
    name: 'plus ou moins with two photographs',
    overrides: {
      settings: {
        game: { kind: 'higherlower', roundDurationMs: 10_000 },
        mode: { kind: 'pairs' }
      }
    }
  },
  {
    content: {
      kind: 'estimate',
      question: OUTLINED_QUANTITY,
      revealedGuesses: table.map(({ id }, seat) => ({
        guess: 40_000_000 + seat * 7_000_000,
        playerId: id
      })),
      value: 109_000_000,
      yourGuess: null
    },
    name: "le juste chiffre with a country's outline",
    overrides: {
      round: {
        awards: table.map(({ id }, seat) => ({
          isPerfect: false,
          isUnsent: false,
          playerId: id,
          points: (60 + seat * 5) * 1_000,
          scoredAfterMs: null,
          speedBonus: 0,
          verdict: {
            kind: 'number',
            ratio: (40_000_000 + seat * 7_000_000) / 109_000_000
          }
        })),
        revealedAnswers: []
      },
      settings: {
        game: { kind: 'estimate', roundDurationMs: 30_000 },
        mode: { kind: 'number' }
      }
    }
  },
  {
    content: {
      kind: 'estimate',
      question: TALL_PHOTOGRAPHED_QUANTITY,
      revealedGuesses: table.map(({ id }, seat) => ({
        guess: 40_000_000 + seat * 7_000_000,
        playerId: id
      })),
      value: 109_000_000,
      yourGuess: null
    },
    name: "le juste chiffre with a tower's photograph",
    overrides: {
      round: {
        awards: table.map(({ id }, seat) => ({
          isPerfect: false,
          isUnsent: false,
          playerId: id,
          points: (60 + seat * 5) * 1_000,
          scoredAfterMs: null,
          speedBonus: 0,
          verdict: {
            kind: 'number',
            ratio: (40_000_000 + seat * 7_000_000) / 109_000_000
          }
        })),
        revealedAnswers: []
      },
      settings: {
        game: { kind: 'estimate', roundDurationMs: 30_000 },
        mode: { kind: 'number' }
      }
    }
  },
  {
    content: {
      kind: 'estimate',
      question: WIDE_PHOTOGRAPHED_QUANTITY,
      revealedGuesses: table.map(({ id }, seat) => ({
        guess: 40_000_000 + seat * 7_000_000,
        playerId: id
      })),
      value: 109_000_000,
      yourGuess: null
    },
    name: 'le juste chiffre with a panorama',
    overrides: {
      round: {
        awards: table.map(({ id }, seat) => ({
          isPerfect: false,
          isUnsent: false,
          playerId: id,
          points: (60 + seat * 5) * 1_000,
          scoredAfterMs: null,
          speedBonus: 0,
          verdict: {
            kind: 'number',
            ratio: (40_000_000 + seat * 7_000_000) / 109_000_000
          }
        })),
        revealedAnswers: []
      },
      settings: {
        game: { kind: 'estimate', roundDurationMs: 30_000 },
        mode: { kind: 'number' }
      }
    }
  },
  {
    content: {
      asksForAFilm: false,
      choices: [],
      clip: { startMs: 0, windowMs: null },
      clipId: 'clip-1',
      kind: 'blindtest',
      playback: { hasEnded: false, isPaused: false, restarts: 0 },
      revealedTrack: {
        artist: 'Jean-Jacques Goldman',
        coverUrl: null,
        film: null,
        id: 't1',
        title: '...Baby One More Time (Radio Edit)'
      }
    },
    name: 'blind test'
  }
]

type RevealOverflow = {
  furthest: string | null
  page: number
  /**
   * Every row drawn past the bottom of the list that holds it, or whose own
   * contents run past its sides.
   */
  spills: string[]
}

const measureReveal = (): RevealOverflow => {
  const root = document.scrollingElement ?? document.documentElement
  // The narrow final board hides whichever of its standings and score track
  // does not fit with `visibility`, which a bare `checkVisibility()` ignores.
  const isDrawn = (element: Element) =>
    element.checkVisibility({ visibilityProperty: true })
  const rows = [
    ...document.querySelectorAll<HTMLElement>(
      '.stage.revealed .reveal-panel li, .stage:is(.revealed, .finished, .slate-correcting) .standings li, .slate-correcting .groups li, .final-board :is(.podium-cards > li, .podium-cards .named li, .games-legend li), .slate-writing :is(.items, .progress) li'
    )
  ].filter(isDrawn)
  // The host's panel scrolls inside its own box, so nothing in it reaches
  // past the screen.
  const furthest = [...document.body.querySelectorAll<HTMLElement>('*')]
    .filter(
      (element) => isDrawn(element) && element.closest('.panel-screen') === null
    )
    .map((element) => ({
      bottom: element.getBoundingClientRect().bottom,
      element
    }))
    .filter(({ bottom }) => bottom > innerHeight + 0.5)
    .toSorted((a, b) => b.bottom - a.bottom)[0]

  return {
    furthest:
      furthest === undefined
        ? null
        : `${furthest.element.tagName.toLowerCase()}.${furthest.element.className} @${Math.round(furthest.bottom)}`,
    page: Math.max(
      root.scrollHeight - innerHeight,
      root.scrollWidth - innerWidth,
      0
    ),
    spills: rows
      .filter(
        (row) =>
          row.getBoundingClientRect().bottom >
            (row.parentElement?.getBoundingClientRect().bottom ?? 0) + 0.5 ||
          row.scrollWidth > row.clientWidth + 1
      )
      .map((row) => row.textContent?.slice(0, 24) ?? '')
  }
}

for (const reveal of REVEALS) {
  test(`[layout] room, ${reveal.name}: the reveal and the standings never scroll`, async ({
    page
  }) => {
    await serveRoom({
      page,
      view: revealedView(
        reveal.content,
        'overrides' in reveal ? reveal.overrides : {}
      )
    })
    // French runs longer, on the footer's controls most of all.
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
    })
    await page.setViewportSize({ height: 720, width: 1280 })
    await page.goto(`/host/${ROOM_CODE}`)
    await expect(page.locator('.reveal-panel .round-podium')).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of ROOM_VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measureReveal)

      if (
        overflow.furthest !== null ||
        overflow.page > 0 ||
        overflow.spills.length > 0
      ) {
        faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
      }
    }

    expect(faults).toEqual([])
  })
}

const blindTestRound = (phase: 'buzzed' | 'countdown') => {
  const view = consoleView(LONGEST_PROMPT)
  const track = {
    artist: 'Jean-Jacques Goldman',
    coverUrl: null,
    film: null,
    id: 't1',
    previewUrl: 'https://cdnt-preview.dzcdn.net/api/1/1/clip.mp3',
    title: 'Quand la musique est bonne'
  }

  return {
    ...view,
    currentContent: {
      audioUrl: null,
      kind: 'blindtest',
      track
    },
    phase,
    round: {
      ...view.round,
      activeBuzz:
        phase === 'buzzed'
          ? {
              atServerTime: SERVER_TIME,
              expiresAt: SERVER_TIME + 10_000,
              playerId: 'p7'
            }
          : null,
      content: {
        asksForAFilm: false,
        choices: [],
        clip: { startMs: 0, windowMs: null },
        clipId: 'clip-1',
        kind: 'blindtest',
        playback: { hasEnded: false, isPaused: false, restarts: 0 },
        revealedTrack: null
      },
      startsAt:
        phase === 'countdown' ? SERVER_TIME + 3_000 : view.round.startsAt
    },
    settings: {
      ...view.settings,
      game: {
        difficulty: 'mixed',
        kind: 'blindtest',
        roundDurationMs: 30_000,
        source: {
          decades: null,
          genres: [],
          hasCharts: true,
          hasFilmScores: false,
          kind: 'catalogue'
        }
      },
      lineUp: [
        {
          difficulty: 'mixed',
          kind: 'blindtest',
          roundDurationMs: 30_000,
          source: {
            decades: null,
            genres: [],
            hasCharts: true,
            hasFilmScores: false,
            kind: 'catalogue'
          }
        }
      ],
      lineUpAt: 0,
      mode: { answerWindowMs: 10_000, kind: 'buzzer' }
    }
  }
}

const FLOOR_SCREENS = [
  {
    name: 'countdown',
    ready: '.stage.solo .countdown',
    view: blindTestRound('countdown')
  },
  {
    name: 'verdict',
    ready: '.verdict-panel .choice',
    view: blindTestRound('buzzed')
  }
]

for (const screen of FLOOR_SCREENS) {
  test(`[layout] room, ${screen.name}: the stage never scrolls`, async ({
    page
  }) => {
    await serveRoom({ page, view: screen.view })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
    })
    await page.setViewportSize({ height: 720, width: 1280 })
    await page.goto(`/host/${ROOM_CODE}`)
    await expect(page.locator(screen.ready).first()).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of ROOM_VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measureReveal)

      if (overflow.furthest !== null || overflow.page > 0) {
        faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
      }
    }

    expect(faults).toEqual([])
  })
}

/** The board counts a thousand to the point every screen prints. */
const BOARD_POINT = 1_000

/**
 * Four games of an evening, each paying the seats by turns, so the "by game"
 * strip holds a tile per game and the longest name tops one of them.
 */
const playedGamesOf = (kinds: readonly string[]) =>
  kinds.map((kind, at) => ({
    kind,
    lineUpAt: null,
    roundCount: 4,
    totals: table.map((player, seat) => ({
      playerId: player.id,
      points: ((seat + at * 3) % table.length) * 40 * BOARD_POINT
    }))
  }))

const PLAYED_GAMES = playedGamesOf(['quiz', 'blindtest', 'reflex', 'atlas'])

/**
 * Every game on the shelf, the first seat topping all but the few another
 * seat takes: its titles outgrow its card, and the board names their marks
 * once at its foot.
 */
const EVERY_GAME_PLAYED = playedGamesOf([
  'blindtest',
  'buzzer',
  'challenge',
  'blacksquare',
  'innerclock',
  'matchsticks',
  'petitbac',
  'quiz',
  'reflex',
  'slate',
  'timeline',
  'atlas',
  'swatch',
  'mostlikely',
  'estimate',
  'higherlower',
  'mysteryword',
  'longestword',
  'makenumber',
  'thinkalike',
  'fiveclues',
  'lights'
]).map((game, at) => ({
  ...game,
  totals: game.totals.map((total, seat) => ({
    ...total,
    points: seat === (at % 6 === 5 ? 1 : 0) ? 990 * BOARD_POINT : total.points
  }))
}))

/**
 * The final board on the screen the room reads: the best three on their
 * cards, the games each played best under it, and every other seat ranked
 * under them. The longest legal nickname winning alone, three sharing first
 * place, and a seat that topped nearly every game on the shelf.
 */
const finishedView = (
  scores: number[],
  playedGames: readonly unknown[] = PLAYED_GAMES
) => {
  const view = consoleView(LONGEST_PROMPT)

  return {
    ...view,
    phase: 'finished',
    playedGames,
    players: table.map((player, seat) => ({
      ...player,
      score: (scores[seat] ?? 0) * BOARD_POINT
    })),
    round: null
  }
}

const LONG_NAME_WINNING = [30, 3, 6, 9, 12, 15, 18, 21]

const FINALS = [
  { name: 'a long name winning', scores: LONG_NAME_WINNING },
  { name: 'a three-way tie', scores: [21, 21, 6, 9, 12, 15, 21, 0] },
  {
    name: 'every game played',
    playedGames: EVERY_GAME_PLAYED,
    scores: LONG_NAME_WINNING
  }
]

for (const final of FINALS) {
  test(`[layout] room, final board with ${final.name}: never scrolls`, async ({
    page
  }) => {
    await serveRoom({
      page,
      view: finishedView(final.scores, final.playedGames)
    })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
    })
    await page.setViewportSize({ height: 720, width: 1280 })
    await page.goto(`/host/${ROOM_CODE}`)
    // The podium stands the best three and the standings rank the rest.
    await expect(page.locator('.final-board .podium-cards > li')).toHaveCount(3)
    await expect(page.locator('.final-board .standings li')).toHaveCount(5)

    const faults: string[] = []

    for (const [width, height] of ROOM_VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measureReveal)

      if (
        overflow.furthest !== null ||
        overflow.page > 0 ||
        overflow.spills.length > 0
      ) {
        faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
      }
    }

    expect(faults).toEqual([])
  })
}

test('[layout] console beside a wall, final board: the podium alone, inside its card', async ({
  page
}) => {
  await serveRoom({
    page,
    view: {
      ...finishedView(LONG_NAME_WINNING),
      isWallConnected: true,
      wallCount: 1
    }
  })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
  })
  await page.setViewportSize({ height: 600, width: 1366 })
  await page.goto(`/host/${ROOM_CODE}`)
  // The players' column beside the card ranks every seat already.
  await expect(page.locator('.final-board .podium-cards > li')).toHaveCount(3)
  await expect(page.locator('.final-board .standings')).toHaveCount(0)

  const faults: string[] = []

  for (const [width, height] of [
    [1366, 600],
    [960, 540]
  ] as const) {
    await resizeTo({ height, page, width })

    const above = await page.evaluate(() => {
      const card = document.querySelector('.host-console-page')
      const top = card?.getBoundingClientRect().top ?? 0

      return [...document.querySelectorAll('.final-board .podium-cards .pawn')]
        .map((pawn) => Math.round(top - pawn.getBoundingClientRect().top))
        .filter((past) => past > 0)
    })

    if (above.length > 0) {
      faults.push(
        `${width}×${height} pawns above the card by ${above.join(', ')}px`
      )
    }
  }

  expect(faults).toEqual([])
})

const SLATE_ITEMS = 26

const slateItemStates = Array.from({ length: SLATE_ITEMS }, (_, index) =>
  index < 3 ? 'marked' : index < 5 ? 'closed' : 'open'
)

/**
 * A chip tasting on the screen the room reads: twenty-six cups, three marked,
 * two waiting on the wall, the rest still being written on eight sheets.
 */
const slateView = ({
  currentItemIndex
}: {
  currentItemIndex: number | null
}) => {
  const view = consoleView(LONGEST_PROMPT)

  return {
    ...view,
    currentContent: {
      correction:
        currentItemIndex === null
          ? null
          : {
              blankPlayerIds: ['p8'],
              groups: [
                {
                  isCorrect: true,
                  key: 'paprika',
                  playerIds: ['p1', 'p3', 'p5'],
                  text: 'Paprika'
                },
                {
                  isCorrect: null,
                  key: 'barbecue',
                  playerIds: ['p2', 'p4'],
                  text: 'Barbecue'
                },
                {
                  isCorrect: false,
                  key: 'poulet thym citron',
                  playerIds: ['p6'],
                  text: 'Poulet rôti, thym et citron de Menton'
                },
                {
                  isCorrect: null,
                  key: 'sel vinaigre',
                  playerIds: ['p7'],
                  text: 'Sel et vinaigre'
                }
              ]
            },
      filledCounts: slateItemStates.map((_, index) => (index * 5) % 9),
      keys: slateItemStates.map((_, index) =>
        index === 3 ? 'Paprika fumé' : null
      ),
      kind: 'slate',
      progress: table.map(({ id }, seat) => ({
        filledCount: (seat * 7) % 27,
        playerId: id
      }))
    },
    round: {
      ...view.round,
      answers: [],
      content: {
        currentItemIndex,
        itemCount: SLATE_ITEMS,
        itemStates: slateItemStates,
        kind: 'slate',
        revealedKeys: slateItemStates.map((_, index) =>
          index === 3 ? 'Paprika fumé' : null
        ),
        yourSheet: null
      }
    },
    settings: {
      ...view.settings,
      game: { itemCount: SLATE_ITEMS, kind: 'slate', labels: [] },
      lineUp: [{ itemCount: SLATE_ITEMS, kind: 'slate', labels: [] }],
      lineUpAt: 0,
      mode: { kind: 'typed' }
    }
  }
}

const SLATE_SCREENS = [
  {
    name: 'the sheets being written',
    ready: '.slate-writing .items li',
    view: slateView({ currentItemIndex: null })
  },
  {
    name: 'an item marked on the wall',
    ready: '.slate-correcting .groups li',
    view: slateView({ currentItemIndex: 3 })
  }
]

for (const screen of SLATE_SCREENS) {
  test(`[layout] room, slate, ${screen.name}: never scrolls`, async ({
    page
  }) => {
    await serveRoom({ page, view: screen.view })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
    })
    await page.setViewportSize({ height: 720, width: 1280 })
    await page.goto(`/host/${ROOM_CODE}`)
    await expect(page.locator(screen.ready).first()).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of ROOM_VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measureReveal)

      if (
        overflow.furthest !== null ||
        overflow.page > 0 ||
        overflow.spills.length > 0
      ) {
        faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
      }
    }

    expect(faults).toEqual([])
  })
}

/**
 * The reflex race on the screen the room stares at: the wait, the flip with six
 * presses in, and the heat's finishing order with two false starts under them.
 */
const reflexView = (phase: 'playing' | 'revealed', flipsAt: number) => {
  const view = consoleView(LONGEST_PROMPT)
  const presses =
    flipsAt < SERVER_TIME
      ? ['p3', 'p6', 'p1', 'p8', 'p2', 'p4'].map((playerId, order) => ({
          atServerTime: flipsAt + 212 + order * 37,
          playerId
        }))
      : []

  return {
    ...view,
    currentContent: { kind: 'reflex' },
    phase,
    round: {
      ...view.round,
      advancesAt: phase === 'revealed' ? SERVER_TIME + 20_000 : null,
      answers: [],
      awards:
        phase === 'revealed'
          ? [
              {
                isPerfect: true,
                isUnsent: false,
                playerId: 'p3',
                points: 1,
                scoredAfterMs: null,
                speedBonus: 0,
                verdict: { isCorrect: true, kind: 'single' }
              }
            ]
          : [],
      content: { flipsAt, kind: 'reflex', presses },
      countdownMs: 3_000,
      isFinal: false,
      isFlaggedForReview: false,
      isReadyHold: false,
      lockedOutPlayerIds: phase === 'revealed' ? ['p5', 'p7'] : []
    },
    settings: {
      ...view.settings,
      autoAdvanceMs: phase === 'revealed' ? 25_000 : null,
      game: { kind: 'reflex' },
      lineUp: [{ kind: 'reflex' }],
      lineUpAt: 0,
      mode: { answerWindowMs: 10_000, kind: 'buzzer' }
    }
  }
}

const REFLEX_SCREENS = [
  {
    name: 'the wait',
    ready: '.reflex-stage .waiting',
    // Past any clock this run can hold, so the screen never flips under it.
    view: reflexView('playing', SERVER_TIME * 2)
  },
  {
    name: 'the flip',
    ready: '.reflex-stage .signal',
    view: reflexView('playing', 0)
  },
  {
    name: 'the finishing order',
    ready: '.stage.revealed .standings li',
    view: reflexView('revealed', SERVER_TIME - 5_000)
  }
]

for (const screen of REFLEX_SCREENS) {
  test(`[layout] room, reflex, ${screen.name}: never scrolls`, async ({
    page
  }) => {
    await serveRoom({ page, view: screen.view })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
    })
    await page.setViewportSize({ height: 720, width: 1280 })
    await page.goto(`/host/${ROOM_CODE}`)
    await expect(page.locator(screen.ready).first()).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of ROOM_VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measureReveal)

      if (
        overflow.furthest !== null ||
        overflow.page > 0 ||
        overflow.spills.length > 0
      ) {
        faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
      }
    }

    expect(faults).toEqual([])
  })
}

/**
 * The player's buzzer, held to the viewport the way the four tiles are: the
 * question card over it, or the floor's pawn and clock in its place, or the
 * reflex race's three outcomes, with the line under each.
 */
const buzzerView = ({
  activeBuzz = null,
  content,
  game,
  lockedOutPlayerIds = [],
  phase = 'playing'
}: {
  activeBuzz?: object | null
  content: object
  game: { kind: string }
  lockedOutPlayerIds?: string[]
  phase?: 'buzzed' | 'playing'
}) => {
  const view = choosingView(LONGEST_PROMPT)

  return {
    ...view,
    phase,
    round: { ...view.round, activeBuzz, content, lockedOutPlayerIds },
    settings: {
      ...view.settings,
      game,
      lineUp: [game],
      lineUpAt: 0,
      mode: { answerWindowMs: 10_000, kind: 'buzzer' }
    }
  }
}

const quizRound = choosingView(LONGEST_PROMPT).round.content
const quizGame = choosingView(LONGEST_PROMPT).settings.game
const reflexGame = { kind: 'reflex' }

const PLAYER_BUZZER_SCREENS = [
  {
    name: 'the longest question over the buzzer',
    ready: '.buzzer',
    view: buzzerView({ content: quizRound, game: quizGame })
  },
  {
    name: 'the floor taken under the longest question',
    ready: '.taken-floor',
    view: buzzerView({
      activeBuzz: {
        atServerTime: SERVER_TIME,
        expiresAt: SERVER_TIME + 10_000,
        playerId: 'p1'
      },
      content: quizRound,
      game: quizGame,
      phase: 'buzzed'
    })
  },
  {
    name: 'the reflex wait',
    ready: '.buzzer.armed',
    view: buzzerView({
      content: { flipsAt: SERVER_TIME + 60_000, kind: 'reflex', presses: [] },
      game: reflexGame
    })
  },
  {
    name: 'the reflex time',
    ready: '.reaction',
    view: buzzerView({
      content: {
        flipsAt: SERVER_TIME - 2_000,
        kind: 'reflex',
        presses: [{ atServerTime: SERVER_TIME - 1_766, playerId: 'p1' }]
      },
      game: reflexGame
    })
  },
  {
    name: 'the false start',
    ready: '.false-start',
    view: buzzerView({
      content: { flipsAt: SERVER_TIME + 60_000, kind: 'reflex', presses: [] },
      game: reflexGame,
      lockedOutPlayerIds: ['p1']
    })
  }
]

const measurePress = (): Overflow => {
  const root = document.scrollingElement ?? document.documentElement
  const pieces = [
    ...document.querySelectorAll<HTMLElement>(
      '.asked-question, .buzzer, .taken-floor, .reaction, .false-start, .press > p'
    )
  ]
  const prompts = [
    ...document.querySelectorAll<HTMLElement>('.asked-question .prompt')
  ]

  return {
    floor: Math.min(
      ...prompts.map((prompt) =>
        Number.parseFloat(getComputedStyle(prompt).fontSize)
      )
    ),
    furthest: null,
    page: Math.max(
      root.scrollHeight - innerHeight,
      root.scrollWidth - innerWidth,
      0
    ),
    spills: pieces
      .filter(
        (piece) =>
          piece.scrollHeight > piece.clientHeight + 1 ||
          piece.scrollWidth > piece.clientWidth + 1
      )
      .map(
        (piece) =>
          `${piece.className} ${piece.scrollWidth}/${piece.clientWidth}×${piece.scrollHeight}/${piece.clientHeight}`
      ),
    strays: pieces
      .filter((piece) => {
        const box = piece.getBoundingClientRect()

        return (
          box.top < 0 ||
          box.left < 0 ||
          box.bottom > innerHeight + 0.5 ||
          box.right > innerWidth + 0.5
        )
      })
      .map((piece) => piece.className)
  }
}

for (const screen of PLAYER_BUZZER_SCREENS) {
  test(`[layout] player, ${screen.name}: never scrolls`, async ({ page }) => {
    await serveRoom({ page, view: screen.view })
    await page.setViewportSize({ height: 844, width: 390 })
    await page.goto(`/play/${ROOM_CODE}`)
    await expect(page.locator(screen.ready)).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measurePress)

      if (
        overflow.floor < FLOOR_PX ||
        overflow.page > 0 ||
        overflow.spills.length > 0 ||
        overflow.strays.length > 0
      ) {
        faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
      }
    }

    expect(faults).toEqual([])
  })
}

const typedChoosing = choosingView(LONGEST_PROMPT)

const fullTableReveal = {
  ...revealedView(QUIZ_WITH_A_NOTE),
  youId: 'p1',
  yourVerdict: null
}

const SLATE_SAID = [
  'Paprika',
  null,
  'Poulet rôti, thym et citron de Menton',
  'Barbecue fumé au bois de hêtre'
]

/**
 * The same tasting on one sheet: the first line right, the second left blank,
 * the third passed, the fourth on the wall — and every later line written or
 * not by turns, so the grid shows both papers.
 */
const playerSlateView = ({ isAllCollected }: { isAllCollected: boolean }) => {
  const itemStates = isAllCollected
    ? slateItemStates.map((state) => (state === 'open' ? 'closed' : state))
    : slateItemStates

  return {
    ...typedChoosing,
    round: {
      ...typedChoosing.round,
      content: {
        currentItemIndex: 3,
        itemCount: SLATE_ITEMS,
        itemStates,
        kind: 'slate',
        revealedKeys: itemStates.map((_, index) =>
          index === 0 || (isAllCollected && index === 3) ? 'Paprika fumé' : null
        ),
        yourSheet: itemStates.map((_, index) => ({
          answer:
            index < SLATE_SAID.length
              ? (SLATE_SAID[index] ?? null)
              : index % 3 === 0
                ? null
                : `Chips n°${index + 1}`,
          closedBeforeYou: false,
          verdict:
            index === 0 || (isAllCollected && index === 3)
              ? true
              : index === 2
                ? false
                : null
        }))
      }
    },
    settings: {
      ...typedChoosing.settings,
      game: { itemCount: SLATE_ITEMS, kind: 'slate', labels: [] },
      lineUp: [{ itemCount: SLATE_ITEMS, kind: 'slate', labels: [] }],
      lineUpAt: 0,
      mode: { kind: 'typed' }
    }
  }
}

/**
 * The player's screens outside the framed rounds may scroll down — a lobby's
 * invitation and table are taller than a phone — but never sideways, and no
 * piece is drawn narrower than its own contents.
 */
const PLAYER_PAGE_SCREENS = [
  {
    name: 'the lobby',
    ready: '.up-next',
    view: { ...typedChoosing, phase: 'lobby', round: null }
  },
  {
    name: 'the typed round under the longest question',
    ready: '.typed-round .asked-question',
    view: {
      ...typedChoosing,
      settings: { ...typedChoosing.settings, mode: { kind: 'typed' } }
    }
  },
  {
    name: 'a typed duel between two other seats',
    ready: '.typed-round .asked-question',
    view: {
      ...duelWatchedView(LONGEST_PROMPT),
      settings: {
        ...duelWatchedView(LONGEST_PROMPT).settings,
        mode: { kind: 'typed' }
      }
    }
  },
  {
    name: 'the reveal of a full table',
    ready: '.overall',
    view: fullTableReveal
  },
  {
    name: 'the slate sheet under the item on the wall',
    ready: '.slate-sheet .tile',
    view: playerSlateView({ isAllCollected: false })
  },
  {
    name: 'the slate item on the wall once the sheet is collected',
    ready: '.slate-on-the-wall .said',
    view: playerSlateView({ isAllCollected: true })
  },
  {
    name: 'the final board of a full table',
    ready: '.final-rows .scoreboard li',
    view: { ...finishedView(LONG_NAME_WINNING), youId: 'p1', yourVerdict: null }
  },
  {
    name: 'the final board of every game played',
    ready: '.per-game-list > li',
    view: {
      ...finishedView(LONG_NAME_WINNING, EVERY_GAME_PLAYED),
      youId: 'p1',
      yourVerdict: null
    }
  }
]

const measurePage = (): { page: number; spills: string[] } => {
  const root = document.scrollingElement ?? document.documentElement
  const pieces = [
    ...document.querySelectorAll<HTMLElement>(
      '.round-chrome, .up-next, .room-invitation, .seats li, .asked-question, .answer-form, .answer-card, .your-round, .round-podium li, .your-placing, .podium-cards > li, .podium-cards .card, .per-game-list > li, .scoreboard li, .scoreboard .nickname, .final-rows .scoreboard .name, .slate-sheet .writing, .slate-sheet .tile, .slate-on-the-wall .said, .slate-on-the-wall .key, .slate-whole-sheet li'
    )
  ]

  return {
    page: root.scrollWidth - innerWidth,
    spills: pieces
      // A closed fold's rows keep the layout they were last drawn with.
      .filter((piece) => piece.checkVisibility())
      .filter((piece) => {
        const box = piece.getBoundingClientRect()

        return (
          box.left < -0.5 ||
          box.right > innerWidth + 0.5 ||
          piece.scrollWidth > piece.clientWidth + 1
        )
      })
      .map(
        (piece) =>
          `${piece.className} ${piece.scrollWidth}/${piece.clientWidth}`
      )
  }
}

for (const screen of PLAYER_PAGE_SCREENS) {
  test(`[layout] player, ${screen.name}: never runs off the side`, async ({
    page
  }) => {
    await serveRoom({ page, view: screen.view })
    await page.setViewportSize({ height: 844, width: 390 })
    await page.goto(`/play/${ROOM_CODE}`)
    await expect(page.locator(screen.ready).first()).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measurePage)

      if (overflow.page > 0 || overflow.spills.length > 0) {
        faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
      }
    }

    expect(faults).toEqual([])
  })
}

/**
 * The room's own screen, on the evening's views: a table of three teams racing
 * on a track. The wall draws the console's stage with no control and no answer,
 * so the same views decode for it with the answer stripped.
 */
const evening = (view: ReturnType<typeof consoleView>) => ({
  ...view,
  settings: {
    ...view.settings,
    board: {
      catchUp: false,
      kind: 'track',
      length: 30,
      strategy: 'onePointOneCase'
    },
    teams: { count: 3, kind: 'drawn' }
  },
  teams: [0, 1, 2].map((team) => ({
    board: { case: [12, 7, 21][team] ?? 0, move: 0 },
    colour: team + 1,
    gain: 0,
    id: `team-${team + 1}`,
    name: null,
    score: [12, 7, 21][team] ?? 0,
    seatIds: table
      .filter((_, seat) => seat % 3 === team)
      .map((player) => player.id)
  })),
  wallCount: 1,
  wallNumber: 1
})

const eveningRound = evening(consoleView(LONGEST_PROMPT))

const duellists = eveningRound.teams
  .slice(0, 2)
  .flatMap((team) => team.seatIds.slice(0, 1))

const WALL_SCREENS = [
  {
    name: 'lobby',
    ready: '.stage.table-lobby',
    view: { ...eveningRound, phase: 'lobby', round: null }
  },
  { name: 'round', ready: '.answer-tile', view: eveningRound },
  {
    name: 'plus ou moins, two photographs',
    ready: '.higher-lower-pairs .estimate-photo',
    view: {
      ...eveningRound,
      round: {
        ...eveningRound.round,
        content: {
          kind: 'higherlower',
          pairs: [PHOTOGRAPHED_PAIR],
          revealedPairs: null,
          revealedSheets: null,
          yourPicks: null
        }
      },
      settings: {
        ...eveningRound.settings,
        game: { kind: 'higherlower', roundDurationMs: 10_000 },
        lineUp: [{ kind: 'higherlower', roundDurationMs: 10_000 }],
        lineUpAt: 0,
        mode: { kind: 'pairs' }
      }
    }
  },
  {
    name: "le juste chiffre, a country's outline",
    ready: '.estimate-question .country-silhouette',
    view: {
      ...eveningRound,
      round: {
        ...eveningRound.round,
        content: {
          kind: 'estimate',
          question: OUTLINED_QUANTITY,
          revealedGuesses: null,
          value: null,
          yourGuess: null
        }
      },
      settings: {
        ...eveningRound.settings,
        game: { kind: 'estimate', roundDurationMs: 30_000 },
        lineUp: [{ kind: 'estimate', roundDurationMs: 30_000 }],
        lineUpAt: 0,
        mode: { kind: 'number' }
      }
    }
  },
  {
    name: "le juste chiffre, a tower's photograph",
    ready: '.estimate-question .estimate-photo',
    view: {
      ...eveningRound,
      round: {
        ...eveningRound.round,
        content: {
          kind: 'estimate',
          question: TALL_PHOTOGRAPHED_QUANTITY,
          revealedGuesses: null,
          value: null,
          yourGuess: null
        }
      },
      settings: {
        ...eveningRound.settings,
        game: { kind: 'estimate', roundDurationMs: 30_000 },
        lineUp: [{ kind: 'estimate', roundDurationMs: 30_000 }],
        lineUpAt: 0,
        mode: { kind: 'number' }
      }
    }
  },
  {
    name: 'le juste chiffre, a panorama',
    ready: '.estimate-question .estimate-photo',
    view: {
      ...eveningRound,
      round: {
        ...eveningRound.round,
        content: {
          kind: 'estimate',
          question: WIDE_PHOTOGRAPHED_QUANTITY,
          revealedGuesses: null,
          value: null,
          yourGuess: null
        }
      },
      settings: {
        ...eveningRound.settings,
        game: { kind: 'estimate', roundDurationMs: 30_000 },
        lineUp: [{ kind: 'estimate', roundDurationMs: 30_000 }],
        lineUpAt: 0,
        mode: { kind: 'number' }
      }
    }
  },
  {
    name: 'duel',
    ready: '.duel-badge',
    view: {
      ...eveningRound,
      round: {
        ...eveningRound.round,
        duel: { seatIds: duellists, teamIds: ['team-1', 'team-2'] },
        openedWithPlayerIds: duellists
      }
    }
  },
  {
    name: 'map',
    ready: '.stage.playing',
    view: {
      ...eveningRound,
      round: {
        ...eveningRound.round,
        content: {
          choices: [],
          direction: 'place',
          kind: 'atlas',
          revealedPlacements: null,
          shown: null,
          target: { countryCode: 'PER', kind: 'country' }
        }
      },
      settings: {
        ...eveningRound.settings,
        game: {
          direction: 'place',
          kind: 'atlas',
          places: ['countries'],
          roundDurationMs: 30_000
        },
        lineUp: [
          {
            direction: 'place',
            kind: 'atlas',
            places: ['countries'],
            roundDurationMs: 30_000
          }
        ],
        lineUpAt: 0,
        mode: { kind: 'point' }
      }
    }
  },
  {
    name: 'board',
    ready: '.stage.finished',
    view: {
      ...finishedView(LONG_NAME_WINNING),
      ...evening(consoleView(LONGEST_PROMPT)),
      phase: 'finished',
      round: null
    }
  }
]

/**
 * Every word of a printed choice that runs onto a second line: the wall is
 * read from across the room, where a name wraps between its words and never
 * inside one. A compound breaks at its own hyphen, which it already prints.
 */
const brokenWords = (): string[] =>
  [
    ...document.querySelectorAll<HTMLElement>(
      '.answer-tile :is(.title, .subtitle)'
    )
  ]
    .filter((line) => line.checkVisibility({ visibilityProperty: true }))
    .flatMap((line) => {
      const texts = document.createTreeWalker(line, NodeFilter.SHOW_TEXT)
      const broken: string[] = []

      while (texts.nextNode()) {
        const text = texts.currentNode

        for (const word of (text.textContent ?? '').matchAll(/[^\s\-‐‑]+/g)) {
          const range = document.createRange()

          range.setStart(text, word.index)
          range.setEnd(text, word.index + word[0].length)

          const lineTops = new Set(
            [...range.getClientRects()]
              .filter((box) => box.width > 0)
              .map((box) => Math.round(box.top))
          )

          if (lineTops.size > 1) {
            broken.push(word[0])
          }
        }
      }

      return broken
    })

/** The largest type on the stage, which is what is read from across a room. */
const largestType = (): number =>
  Math.max(
    ...[...document.querySelectorAll<HTMLElement>('main *')].map((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize)
    )
  )

for (const screen of WALL_SCREENS) {
  test(`[layout] wall, ${screen.name}: never scrolls, from 720p to 4K`, async ({
    page
  }) => {
    await serveRoom({ page, view: screen.view })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
      localStorage.setItem('melee:volume', '0')
    })
    await page.setViewportSize({ height: 1080, width: 1920 })
    await page.goto(`/wall/${ROOM_CODE}`)
    await expect(page.locator(screen.ready).first()).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of WALL_VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measureReveal)
      const broken = await page.evaluate(brokenWords)

      if (
        overflow.furthest !== null ||
        overflow.page > 0 ||
        broken.length > 0
      ) {
        faults.push(
          `${width}×${height} ${JSON.stringify({ ...overflow, broken })}`
        )
      }
    }

    expect(faults).toEqual([])
  })
}

test('[scale] wall: a 4K panel draws the stage a 1080p one does, twice as large', async ({
  page
}) => {
  await serveRoom({ page, view: eveningRound })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 1080, width: 1920 })
  await page.goto(`/wall/${ROOM_CODE}`)
  await expect(page.locator('.answer-tile')).toHaveCount(4)

  const atFullHd = await page.evaluate(largestType)

  await resizeTo({ height: 2160, page, width: 3840 })
  const atFourK = await page.evaluate(largestType)

  expect(atFourK / atFullHd).toBeCloseTo(2, 1)
})

const FULL_TABLE_NAMES = [
  'Wolfgangamadeusmozar',
  'Anne-Charlotte Vidal',
  'Marie-Hélène Fabre',
  'Barthélemy Gauthier'
]

const fullTable = Array.from({ length: 24 }, (_, seat) => ({
  board: null,
  colour: (seat % 12) + 1,
  head: seat < 12 ? 'round' : 'square',
  id: `p${seat + 1}`,
  isConnected: true,
  isReady: seat % 2 === 0,
  nickname: `${FULL_TABLE_NAMES[seat % FULL_TABLE_NAMES.length]?.slice(0, 17)} ${seat + 1}`,
  score: (24 - seat) * 100
}))

/**
 * A full table's final board on a track of 100 cases: the winner on the
 * finish, every other seat three cases behind the one before — or, in teams,
 * three trays of eight seats racing their teams' pawns.
 */
const finalRaceOfAFullTable = ({ inTeams }: { inTeams: boolean }) => {
  const view = finishedView(LONG_NAME_WINNING)
  const seats = fullTable.map((player, seat) => {
    const onCase = seat === 0 ? 100 : 96 - seat * 3

    return {
      ...player,
      board: { case: onCase, move: 0 },
      isReady: false,
      score: onCase * BOARD_POINT
    }
  })
  const teams = inTeams
    ? [100, 71, 52].map((onCase, team) => ({
        board: { case: onCase, move: 0 },
        colour: team + 1,
        gain: 0,
        id: `team-${team + 1}`,
        name: null,
        score: onCase,
        seatIds: seats
          .filter((_, seat) => seat % 3 === team)
          .map((player) => player.id)
      }))
    : []

  return {
    ...view,
    players: seats,
    settings: {
      ...view.settings,
      board: {
        catchUp: false,
        kind: 'track',
        length: 100,
        strategy: 'onePointOneCase'
      },
      teams: inTeams ? { count: 3, kind: 'drawn' } : { kind: 'off' }
    },
    teams
  }
}

/**
 * Every piece of the final board drawn past the screen's edge, or past the
 * box that holds it. The ring's list for a screen reader is clipped to a
 * pixel, so its rows are not the board's.
 */
const finalBoardOutside = (): string[] =>
  [
    ...document.querySelectorAll<HTMLElement>(
      '.final-board :is(.podium-cards > li, .standings li, .team-roster .team, .games-legend li), .host-console-page > footer > *'
    )
  ]
    .filter((piece) => piece.checkVisibility({ visibilityProperty: true }))
    .filter((piece) => {
      const box = piece.getBoundingClientRect()
      const holder = piece.parentElement?.getBoundingClientRect()

      return (
        box.bottom > innerHeight + 0.5 ||
        box.right > innerWidth + 0.5 ||
        box.left < -0.5 ||
        (holder !== undefined &&
          (box.bottom > holder.bottom + 0.5 || box.right > holder.right + 0.5))
      )
    })
    .map((piece) => `${piece.className} ${piece.textContent?.slice(0, 24)}`)

const FULL_RACES = [
  { inTeams: false, name: 'seat by seat', ready: '.podium-cards > li' },
  { inTeams: true, name: 'in teams', ready: '.team-roster .team' }
]

for (const race of FULL_RACES) {
  for (const screen of [
    { name: 'wall', path: 'wall', viewports: WALL_VIEWPORTS },
    { name: 'room', path: 'host', viewports: ROOM_VIEWPORTS }
  ]) {
    test(`[layout] ${screen.name}, final board of a full race ${race.name}: nothing scrolls, either way up`, async ({
      page
    }) => {
      const view = finalRaceOfAFullTable({ inTeams: race.inTeams })

      await serveRoom({
        page,
        view:
          screen.name === 'wall'
            ? { ...view, isSpeaker: false, wallCount: 1, wallNumber: 1 }
            : view
      })
      await page.addInitScript(() => {
        localStorage.setItem('melee:locale', 'fr')
        localStorage.setItem('melee:volume', '0')
      })
      await page.setViewportSize({ height: 1080, width: 1920 })
      await page.goto(`/${screen.path}/${ROOM_CODE}`)
      await expect(
        page.locator(`.final-board ${race.ready}`).first()
      ).toBeVisible()

      if (!race.inTeams) {
        // The podium stands the best three on a track too, the rest ruled.
        await expect(
          page.locator('.final-board .podium-cards > li')
        ).toHaveCount(3)
        await expect(page.locator('.final-board .standings li')).toHaveCount(21)
      }

      const faults: string[] = []

      for (const [width, height] of screen.viewports) {
        await resizeTo({ height, page, width })

        const { page: scrolled } = await page.evaluate(measureReveal)
        const scrolling = await page.evaluate(scrollingBoxes)
        const outside = await page.evaluate(finalBoardOutside)

        if (scrolled > 0 || scrolling.length > 0 || outside.length > 0) {
          faults.push(
            `${width}×${height} ${JSON.stringify({ outside, scrolled, scrolling })}`
          )
        }
      }

      expect(faults).toEqual([])
    })
  }
}

/**
 * Beside a wall the console's card is the host's own, its page free to scroll
 * on a phone: what it must not do is scroll the teams' trays inside the card.
 */
test('[layout] console beside a wall, final board of a full race in teams: every tray inside its card', async ({
  page
}) => {
  await serveRoom({
    page,
    view: {
      ...finalRaceOfAFullTable({ inTeams: true }),
      isWallConnected: true,
      wallCount: 1
    }
  })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 1080, width: 1920 })
  await page.goto(`/host/${ROOM_CODE}`)
  await expect(
    page.locator('.final-board .team-roster .team').first()
  ).toBeVisible()

  const faults: string[] = []

  for (const [width, height] of ROOM_VIEWPORTS) {
    await resizeTo({ height, page, width })

    const cut = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.final-board .team-roster')]
        .filter((roster) => roster.checkVisibility())
        .flatMap((roster) => {
          const box = roster.getBoundingClientRect()

          return [...roster.querySelectorAll<HTMLElement>(':scope > .team')]
            .filter(
              (team) => team.getBoundingClientRect().bottom > box.bottom + 0.5
            )
            .map((team) => team.textContent?.slice(0, 12) ?? '')
        })
    )

    if (cut.length > 0) {
      faults.push(`${width}×${height} ${JSON.stringify(cut)}`)
    }
  }

  expect(faults).toEqual([])
})

/**
 * The console the room reads, with no wall: the track rings it, so the stage
 * is what the ring leaves, and three trays of eight seats are taller than it.
 */
const fullEveningOnTheConsole = (view: ReturnType<typeof consoleView>) => {
  const { wallNumber: _, ...onTheWall } = evening(view)

  return {
    ...onTheWall,
    players: fullTable,
    teams: onTheWall.teams.map((team, at) => ({
      ...team,
      seatIds: fullTable
        .filter((_, seat) => seat % 3 === at)
        .map((player) => player.id)
    })),
    wallCount: 0
  }
}

/**
 * The lobby of a full table on a track, every seat already scored and moved —
 * a frame the server takes before the first round, though no press sends it.
 * A roster is who has sat down, so each chip keeps its pawn and its name
 * whatever the scores say.
 */
const scoredLobbyOnATrack = ({
  view,
  youId
}: {
  view: Pick<ReturnType<typeof choosingView>, 'settings'>
  youId: string | null
}) => ({
  ...view,
  phase: 'lobby',
  players: fullTable.map((player, seat) => ({
    ...player,
    board: { case: 24 - seat, move: 0 }
  })),
  round: null,
  settings: {
    ...view.settings,
    board: evening(consoleView(LONGEST_PROMPT)).settings.board
  },
  youId
})

const SCORED_LOBBIES = [
  {
    path: `/host/${ROOM_CODE}`,
    role: 'room',
    view: scoredLobbyOnATrack({
      view: consoleView(LONGEST_PROMPT),
      youId: null
    })
  },
  {
    path: `/play/${ROOM_CODE}`,
    role: 'player',
    view: scoredLobbyOnATrack({
      view: choosingView(LONGEST_PROMPT),
      youId: 'p7'
    })
  }
]

/**
 * Every roster chip that squeezed out its pawn or its own edge, or cut its
 * name: a name holds one line, its type shrinking with its length, and may
 * end on an ellipsis only once that type is down to the 14px floor.
 */
const squeezedRosterChips = (): string[] =>
  [
    ...document.querySelectorAll<HTMLElement>(
      '.roster .scoreboard li, .seats .scoreboard li'
    )
  ].flatMap((chip) => {
    const pawn = chip.querySelector('.pawn')
    const name = chip.querySelector<HTMLElement>('.name')

    if (pawn === null || name === null) {
      return [`${chip.textContent}: no pawn or no name`]
    }

    const em = Number.parseFloat(getComputedStyle(name).fontSize)
    const pawnWidth = pawn.getBoundingClientRect().width
    const isAboveTheFloor = em > 14.5
    const isNameCut =
      name.scrollHeight > name.clientHeight + em / 2 ||
      (isAboveTheFloor && name.scrollWidth > name.clientWidth + 1)
    const isSqueezed =
      pawnWidth < em || isNameCut || chip.scrollWidth > chip.clientWidth + 1

    return isSqueezed
      ? [
          `${name.textContent}: pawn ${pawnWidth}, name ${name.scrollWidth}×${name.scrollHeight} in ${name.clientWidth}×${name.clientHeight}, chip ${chip.scrollWidth}/${chip.clientWidth}`
        ]
      : []
  })

for (const lobby of SCORED_LOBBIES) {
  test(`[layout] ${lobby.role}, the lobby of a scored full table on a track: every chip shows its pawn and its name, none under the menu`, async ({
    page
  }) => {
    await serveRoom({ page, view: lobby.view })
    await page.setViewportSize({ height: 900, width: 1440 })
    await page.goto(lobby.path)
    await expect(page.locator('.scoreboard li')).toHaveCount(24)

    const faults: string[] = []

    for (const [width, height] of VIEWPORTS) {
      await resizeTo({ height, page, width })

      const squeezed = await page.evaluate(squeezedRosterChips)
      const sideways = await page.evaluate(
        () =>
          (document.scrollingElement ?? document.documentElement).scrollWidth -
          innerWidth
      )
      const underTheMenu = await page.evaluate(measureUnderTheMenu)

      if (squeezed.length > 0 || sideways > 0 || underTheMenu.length > 0) {
        faults.push(
          `${width}×${height} sideways ${sideways}, ${squeezed.length} squeezed: ${squeezed.slice(0, 2).join(' · ')}, under the menu: ${underTheMenu.slice(0, 2).join(' · ')}`
        )
      }
    }

    expect(faults).toEqual([])
  })
}

/** A phone standing in for the room's screen, at its smallest. */
const PHONE_WALLS = [
  [320, 568],
  [360, 640],
  [390, 844],
  [568, 320],
  [667, 375]
] as const

const fullTableRace = () => {
  const view = reflexView('revealed', SERVER_TIME - 5_000)

  return {
    ...view,
    players: fullTable,
    round: {
      ...view.round,
      content: {
        ...view.round.content,
        presses: fullTable.map((player, order) => ({
          atServerTime: SERVER_TIME - 4_788 + order * 37,
          playerId: player.id
        }))
      },
      lockedOutPlayerIds: []
    }
  }
}

/**
 * The rows of a finishing order drawn past the panel that clips them, or past
 * the foot of a screen that never scrolls.
 */
const cutTimes = (neverScrolls: boolean): string[] => {
  const board = document.querySelector<HTMLElement>('.reaction-board')
  const panel = board?.closest('.reveal-panel')

  if (board === null || panel == null) {
    return ['no finishing order']
  }

  const foot = Math.min(
    board.getBoundingClientRect().bottom,
    panel.getBoundingClientRect().bottom,
    neverScrolls ? innerHeight : Number.POSITIVE_INFINITY
  )

  return [...board.children]
    .filter((row) => {
      const { bottom, right } = row.getBoundingClientRect()

      return bottom > foot + 1 || right > innerWidth + 0.5
    })
    .map((row) => row.textContent ?? '')
}

for (const screen of [
  {
    name: 'wall',
    neverScrolls: true,
    path: 'wall',
    view: { ...fullTableRace(), isSpeaker: false, wallCount: 1, wallNumber: 1 },
    viewports: [...PHONE_WALLS, ...WALL_VIEWPORTS]
  },
  {
    name: 'console beside a wall',
    neverScrolls: false,
    path: 'host',
    view: { ...fullTableRace(), isWallConnected: true, wallCount: 1 },
    viewports: ROOM_VIEWPORTS
  }
]) {
  test(`[layout] ${screen.name}, the finishing order of a full reflex race: every time inside its box`, async ({
    page
  }) => {
    await serveRoom({ page, view: screen.view })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
      localStorage.setItem('melee:volume', '0')
    })
    await page.setViewportSize({ height: 1080, width: 1920 })
    await page.goto(`/${screen.path}/${ROOM_CODE}`)
    await expect(page.locator('.reaction-board > li')).toHaveCount(24)

    const faults: string[] = []

    for (const [width, height] of screen.viewports) {
      await resizeTo({ height, page, width })

      const cut = await page.evaluate(cutTimes, screen.neverScrolls)

      if (cut.length > 0) {
        faults.push(`${width}×${height} ${cut.length} cut: ${cut[0]}`)
      }
    }

    expect(faults).toEqual([])
  })
}

test('[layout] wall, the lobby of a full table on a track, on a phone: the card and the seats inside the track', async ({
  page
}) => {
  await serveRoom({
    page,
    view: {
      ...scoredLobbyOnATrack({
        view: consoleView(LONGEST_PROMPT),
        youId: null
      }),
      isSpeaker: false,
      wallCount: 1,
      wallNumber: 1
    }
  })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 844, width: 390 })
  await page.goto(`/wall/${ROOM_CODE}`)
  await expect(page.locator('.stage.table-lobby')).toBeVisible()

  const faults: string[] = []

  for (const [width, height] of PHONE_WALLS) {
    await resizeTo({ height, page, width })

    // The page's padding is the track's band.
    const outside = await page.evaluate(() => {
      const main = document.querySelector<HTMLElement>('.host-console-page')

      if (main === null) {
        return ['no page']
      }

      const band = Number.parseFloat(getComputedStyle(main).paddingBlockEnd)

      return ['.table-card', '.arrivals', '.seat-count'].filter((piece) => {
        const box = document.querySelector(piece)?.getBoundingClientRect()

        return (
          box === undefined ||
          box.height === 0 ||
          box.top < 0 ||
          box.bottom > innerHeight - band + 12
        )
      })
    })

    if (outside.length > 0) {
      faults.push(`${width}×${height} ${outside.join(', ')}`)
    }
  }

  expect(faults).toEqual([])
})

/** Whatever is drawn past the stage, outside a box made to scroll. */
const strayFromTheStage = (): string[] => {
  const stage = document.querySelector<HTMLElement>(
    '.stage:is(.revealed, .finished)'
  )

  if (stage === null) {
    return ['no stage']
  }

  const box = stage.getBoundingClientRect()

  const isInsideAScrollingBox = (element: HTMLElement) => {
    for (
      let ancestor = element.parentElement;
      ancestor !== null && ancestor !== stage;
      ancestor = ancestor.parentElement
    ) {
      if (getComputedStyle(ancestor).overflowY !== 'visible') {
        return true
      }
    }

    return false
  }

  return [...stage.querySelectorAll<HTMLElement>('*')]
    .filter(
      (element) => element.checkVisibility() && !isInsideAScrollingBox(element)
    )
    .filter((element) => {
      const { bottom, right } = element.getBoundingClientRect()

      return bottom > box.bottom + 1 || right > box.right + 1
    })
    .map((element) => `${element.tagName.toLowerCase()}.${element.className}`)
}

const revealedOnTheTrack = () => {
  const revealed = revealedView(QUIZ_WITH_A_NOTE)
  const onTheTrack = fullEveningOnTheConsole(consoleView(LONGEST_PROMPT))

  return {
    ...onTheTrack,
    phase: revealed.phase,
    round: revealed.round,
    settings: {
      ...onTheTrack.settings,
      autoAdvanceMs: revealed.settings.autoAdvanceMs
    }
  }
}

const CONSOLE_OVER_A_TRACK = [
  {
    name: 'reveal',
    ready: '.stage.revealed',
    view: revealedOnTheTrack()
  },
  {
    name: 'final board',
    ready: '.stage.finished',
    view: {
      ...fullEveningOnTheConsole(consoleView(LONGEST_PROMPT)),
      phase: 'finished',
      round: null
    }
  }
]

for (const screen of CONSOLE_OVER_A_TRACK) {
  test(`[layout] room, ${screen.name} inside a track with a full table: nothing leaves the stage`, async ({
    page
  }) => {
    await serveRoom({ page, view: screen.view })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
      localStorage.setItem('melee:volume', '0')
    })
    await page.setViewportSize({ height: 800, width: 1280 })
    await page.goto(`/host/${ROOM_CODE}`)
    await expect(page.locator(screen.ready)).toBeVisible()
    await expect(page.locator('.board-track')).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of ROOM_VIEWPORTS) {
      if (width < 900 || width <= height) {
        continue
      }

      await resizeTo({ height, page, width })

      const strays = await page.evaluate(strayFromTheStage)

      if (strays.length > 0) {
        faults.push(`${width}×${height} ${strays.slice(0, 3).join(', ')}`)
      }
    }

    expect(faults).toEqual([])
  })
}

/**
 * A box on the stage whose content runs past it, scrolled or clipped, and the
 * standings drawn over the answer.
 */
const scrollingBoxes = (): string[] => {
  const panel = document.querySelector('.reveal-panel')?.getBoundingClientRect()
  const overlaps =
    panel !== undefined &&
    [...document.querySelectorAll('.standings li')].some((row) => {
      const box = row.getBoundingClientRect()

      return (
        panel.bottom > box.top + 1 &&
        panel.right > box.left + 1 &&
        box.bottom > panel.top + 1 &&
        box.right > panel.left + 1
      )
    })

  return [
    ...(overlaps ? ['standings over the panel'] : []),
    ...[...document.querySelectorAll<HTMLElement>('main *')]
      .filter((element) => {
        const { overflowY } = getComputedStyle(element)

        return (
          element.checkVisibility() &&
          (overflowY === 'auto' || overflowY === 'scroll') &&
          element.scrollHeight > element.clientHeight + 1
        )
      })
      .map((element) => `${element.tagName.toLowerCase()}.${element.className}`)
  ]
}

/** Twenty-four seats who each said something of their own. */
const wallRevealOfAFullTable = () => {
  const view = consoleView(LONGEST_PROMPT)
  const revealedAnswers = fullTable.map(({ id }, seat) => ({
    atServerTime: SERVER_TIME - 1_000,
    isCorrect: seat < 5,
    playerId: id,
    said: seat < 5 ? 'France' : `${said[seat % said.length]} ${seat}`
  }))

  return {
    ...view,
    phase: 'revealed',
    players: fullTable,
    round: {
      ...view.round,
      advancesAt: SERVER_TIME + 20_000,
      awards: fullTable.slice(0, 5).map(({ id }, order) => ({
        isPerfect: true,
        isUnsent: false,
        playerId: id,
        points: (5 - order) * 300,
        scoredAfterMs: null,
        speedBonus: (5 - order) * 100,
        verdict: { isCorrect: true, kind: 'single' }
      })),
      content: QUIZ_WITH_A_NOTE,
      countdownMs: 3_000,
      isFinal: false,
      isFlaggedForReview: false,
      isReadyHold: false,
      revealedAnswers
    },
    settings: { ...view.settings, autoAdvanceMs: 25_000 },
    wallCount: 1,
    wallNumber: 1
  }
}

/** Seven seats who all found it, over a short question. */
const revealEverySeatFound = () => {
  const view = wallRevealOfAFullTable()
  const players = fullTable.slice(0, 7)

  return {
    ...view,
    players,
    round: {
      ...view.round,
      awards: players.map(({ id }, order) => ({
        isPerfect: true,
        isUnsent: false,
        playerId: id,
        points: (100 - order) * BOARD_POINT,
        scoredAfterMs: 7_000 + order * 400,
        speedBonus: (10 - order) * BOARD_POINT,
        verdict: { isCorrect: true, kind: 'single' }
      })),
      content: {
        ...QUIZ_WITH_A_NOTE,
        prompt: {
          ...QUIZ_WITH_A_NOTE.prompt,
          prompt: {
            en: 'Who gave it?',
            fr: 'Qui l’a offerte ?',
            pt: 'Quem a deu?'
          }
        }
      },
      openedWithPlayerIds: players.map(({ id }) => id),
      revealedAnswers: players.map(({ id }) => ({
        atServerTime: SERVER_TIME - 1_000,
        isCorrect: true,
        playerId: id,
        said: 'France'
      }))
    }
  }
}

for (const role of ['host', 'wall'] as const) {
  test(`[layout] ${role}, a reveal seven seats found: as many whole rows as the panel holds`, async ({
    page
  }) => {
    await serveRoom({ page, view: revealEverySeatFound() })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
      localStorage.setItem('melee:volume', '0')
    })
    await page.setViewportSize({ height: 1080, width: 1920 })
    await page.goto(`/${role}/${ROOM_CODE}`)
    await expect(
      page.locator('.round-podium .podium > li').first()
    ).toBeVisible()

    const shown: Record<string, number> = {}

    for (const [width, height] of [
      [1920, 1080],
      [1280, 720],
      [960, 540],
      [1920, 1080]
    ] as const) {
      await resizeTo({ height, page, width })

      const rows = await page.evaluate(() => {
        const panel = document.querySelector('.reveal-panel')
        const foot = panel?.getBoundingClientRect().bottom ?? 0
        const visible = [
          ...document.querySelectorAll('.round-podium .podium > li')
        ].filter((row) => row.checkVisibility())

        return {
          count: visible.length,
          cut: visible.filter(
            (row) => row.getBoundingClientRect().bottom > foot + 0.5
          ).length
        }
      })

      expect(rows.cut, `${width}×${height}`).toBe(0)
      shown[`${width}×${height}`] = rows.count
    }

    // Four at least where three stood over an empty half of the panel, and
    // the rows a short screen gave up are back on the tall one.
    expect(shown['1920×1080']).toBeGreaterThanOrEqual(6)
    expect(shown['1280×720']).toBeGreaterThanOrEqual(4)
    expect(shown['960×540']).toBeGreaterThanOrEqual(4)
  })
}

test('[layout] console beside a wall, the most likely reveal: the ballots give way whole, nothing scrolls', async ({
  page
}) => {
  const view = revealEverySeatFound()
  const game = { kind: 'mostlikely', roundDurationMs: 30_000 }

  await serveRoom({
    page,
    view: {
      ...view,
      isWallConnected: true,
      round: {
        ...view.round,
        content: {
          kind: 'mostlikely',
          labels: {
            en: 'Who would forget their own birthday before anybody else?',
            fr: 'Qui oublierait son propre anniversaire avant tout le monde ?',
            pt: 'Quem se esqueceria do próprio aniversário antes de todos?'
          },
          tally: view.players.map(({ id }, seat) => ({
            playerId: id,
            voterIds: [view.players[(seat + 1) % view.players.length]?.id]
          })),
          yourBallot: null
        }
      },
      settings: { ...view.settings, game, lineUp: [game] }
    }
  })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 1080, width: 1920 })
  await page.goto(`/host/${ROOM_CODE}`)
  await expect(
    page.locator('.podium-round .most-likely-tally > ol > li').first()
  ).toBeVisible()

  const faults: string[] = []

  for (const [width, height] of [
    [1920, 1080],
    [1280, 720],
    [960, 540],
    [1080, 1920]
  ] as const) {
    await resizeTo({ height, page, width })

    const measured = await page.evaluate(() => {
      const panel = document.querySelector('.reveal-panel')
      const foot = panel?.getBoundingClientRect().bottom ?? 0
      const rows = [
        ...document.querySelectorAll(
          '.reveal-panel :is(.podium, .most-likely-tally > ol) > li'
        )
      ].filter((row) => row.checkVisibility())

      return {
        cut: rows.filter(
          (row) => row.getBoundingClientRect().bottom > foot + 0.5
        ).length,
        overflow:
          panel === null ? null : panel.scrollHeight - panel.clientHeight
      }
    })

    if (measured.cut > 0 || measured.overflow !== 0) {
      faults.push(`${width}×${height} ${JSON.stringify(measured)}`)
    }
  }

  expect(faults).toEqual([])
})

test('[layout] wall, the reveal of a full table: nothing scrolls, from 720p to 4K', async ({
  page
}) => {
  await serveRoom({ page, view: wallRevealOfAFullTable() })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 1080, width: 1920 })
  await page.goto(`/wall/${ROOM_CODE}`)
  await expect(page.locator('.reveal-panel .round-podium')).toBeVisible()

  const faults: string[] = []

  for (const [width, height] of WALL_VIEWPORTS) {
    await resizeTo({ height, page, width })

    const overflow = await page.evaluate(measureReveal)
    const scrolling = await page.evaluate(scrollingBoxes)

    if (
      overflow.furthest !== null ||
      overflow.page > 0 ||
      scrolling.length > 0
    ) {
      faults.push(
        `${width}×${height} ${JSON.stringify({ ...overflow, scrolling })}`
      )
    }
  }

  expect(faults).toEqual([])
})

/** Twenty-four seats who each rebuilt the colour, the nearest paid the most. */
const wallShadesRevealOfAFullTable = () => {
  const view = wallRevealOfAFullTable()

  return {
    ...view,
    round: {
      ...view.round,
      awards: fullTable.map(({ id }, seat) => ({
        isPerfect: seat === 0,
        isUnsent: seat % 5 === 0,
        playerId: id,
        points: Math.max(0, 20 - seat) * 5_000,
        scoredAfterMs: null,
        speedBonus: 0,
        verdict: { distance: seat * 0.005, kind: 'colour' }
      })),
      content: {
        colour: '#3a7bd5',
        hidesAt: SERVER_TIME - 30_000,
        kind: 'swatch',
        revealedColours: fullTable.map(({ id }, seat) => ({
          colour: `#${(0x3a + seat * 4).toString(16)}7bd5`,
          playerId: id
        })),
        yourColour: null
      },
      revealedAnswers: []
    }
  }
}

test('[layout] wall, the shades reveal of a full table: every guess shown, nothing scrolls', async ({
  page
}) => {
  await serveRoom({ page, view: wallShadesRevealOfAFullTable() })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 1080, width: 1920 })
  await page.goto(`/wall/${ROOM_CODE}`)
  await expect(page.locator('.swatch-guesses li')).toHaveCount(fullTable.length)

  const faults: string[] = []

  for (const [width, height] of WALL_VIEWPORTS) {
    await resizeTo({ height, page, width })

    const overflow = await page.evaluate(measureReveal)
    const scrolling = await page.evaluate(scrollingBoxes)
    const cutGuesses = await page.evaluate(() => {
      const grid = document.querySelector('.swatch-guesses')
      const box = grid?.getBoundingClientRect()

      return [...(grid?.children ?? [])].filter((guess) => {
        const cell = guess.getBoundingClientRect()

        return (
          box === undefined ||
          cell.top < box.top - 0.5 ||
          cell.bottom > box.bottom + 0.5 ||
          cell.left < box.left - 0.5 ||
          cell.right > box.right + 0.5
        )
      }).length
    })

    if (
      overflow.furthest !== null ||
      overflow.page > 0 ||
      overflow.spills.length > 0 ||
      scrolling.length > 0 ||
      cutGuesses > 0
    ) {
      faults.push(
        `${width}×${height} ${JSON.stringify({ ...overflow, cutGuesses, scrolling })}`
      )
    }
  }

  expect(faults).toEqual([])
})

/**
 * Every piece of the console's reveal drawn over another, or past the panel
 * that holds it — a size container keeps that overflow off the page, so no
 * scroll check sees the answer under the hold bar and the next-round press —
 * and each of what the room reads that the first screen leaves out.
 */
const collisionsOnTheConsole = (): string[] => {
  const shown = (selector: string) =>
    [...document.querySelectorAll<HTMLElement>(selector)].filter(
      (element) =>
        element.checkVisibility() && element.getBoundingClientRect().height > 0
    )
  const nameOf = (element: Element) =>
    `${element.tagName.toLowerCase()}.${String(element.className).replaceAll(' ', '.')}`
  const panel = document.querySelector('.reveal-panel')?.getBoundingClientRect()
  const panelPieces = shown('.reveal-panel > *')
  const pieces = [
    ...shown('.score-track'),
    ...panelPieces,
    ...shown('.stage.revealed > :not(.reveal-panel)'),
    // A press asked twice shares its place with the one that confirms it, and
    // only one of the two is ever drawn.
    ...shown('main > footer :is(button, a)').filter((press) =>
      press.checkVisibility({ visibilityProperty: true })
    )
  ]
  const crossings = pieces.flatMap((piece, at) =>
    pieces.slice(at + 1).flatMap((other) => {
      const a = piece.getBoundingClientRect()
      const b = other.getBoundingClientRect()
      const across = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)

      return across > 1 && down > 1
        ? [`${nameOf(piece)} over ${nameOf(other)}`]
        : []
    })
  )
  const pastThePanel =
    panel === undefined
      ? ['no panel']
      : panelPieces
          .filter(
            (piece) => piece.getBoundingClientRect().bottom > panel.bottom + 1
          )
          .map((piece) => `${nameOf(piece)} past the panel`)
  const firstScreen = [
    '.reveal-panel > .head',
    ':is(.score-track, .standings > .section-heading)',
    'main > footer .reveal-actions > :first-child'
  ].filter((selector) => {
    const box = shown(selector)[0]?.getBoundingClientRect()

    return box === undefined || box.top < 0 || box.bottom > innerHeight + 0.5
  })

  return [
    ...crossings,
    ...pastThePanel,
    ...firstScreen.map((selector) => `${selector} off the first screen`)
  ]
}

for (const youId of [null, 'p3']) {
  test(`[layout] room, the reveal of a full table with no wall, ${youId === null ? 'nobody seated' : 'the host seated'}: nothing drawn over the round, every press on the first screen`, async ({
    page
  }) => {
    const { wallCount: _, wallNumber: __, ...reveal } = wallRevealOfAFullTable()

    await serveRoom({ page, view: { ...reveal, wallCount: 0, youId } })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
      localStorage.setItem('melee:volume', '0')
    })
    await page.setViewportSize({ height: 568, width: 320 })
    await page.goto(`/host/${ROOM_CODE}`)
    await expect(page.locator('.stage.revealed')).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of ROOM_VIEWPORTS) {
      await resizeTo({ height, page, width })

      const collisions = await page.evaluate(collisionsOnTheConsole)

      if (collisions.length > 0) {
        faults.push(`${width}×${height} ${collisions.join(', ')}`)
      }
    }

    expect(faults).toEqual([])
  })
}

/**
 * A console seated far down a full table, a seat beyond it away: the score
 * track's pieces carry a visually hidden "(you)" and "(away)", and each stage
 * that draws the track or a list of seats is held inside the viewport sideways.
 */
const seatedFarDownTheTable = (view: object) => ({
  ...view,
  players: fullTable.map((player) => ({
    ...player,
    isConnected: player.id !== 'p20'
  })),
  wallCount: 0,
  youId: 'p17'
})

const SEATED_FAR_DOWN_STAGES = [
  {
    name: 'the lobby',
    view: { ...consoleView(LONGEST_PROMPT), phase: 'lobby', round: null }
  },
  { name: 'the countdown', view: blindTestRound('countdown') },
  {
    name: 'the reveal',
    view: (() => {
      const { wallNumber: _, ...reveal } = wallRevealOfAFullTable()

      return reveal
    })()
  },
  { name: 'the slate marked', view: slateView({ currentItemIndex: 0 }) },
  { name: 'the final board', view: finishedView(LONG_NAME_WINNING) }
]

/**
 * The page, and each box holding the score track, whose contents reach past
 * the viewport's right edge. A box is measured from its own left edge, so the
 * final board's ruled rows bleeding into the stage's padding are not a fault.
 */
const measureSideways = (): string[] => {
  const root = document.scrollingElement ?? document.documentElement
  const track = document.querySelector('.score-track')
  const holders: HTMLElement[] = []

  for (
    let holder = track?.parentElement ?? null;
    holder !== null && holder !== document.body;
    holder = holder.parentElement
  ) {
    holders.push(holder)
  }

  return [
    ...(root.scrollWidth > innerWidth ? [`page ${root.scrollWidth}`] : []),
    ...holders
      .filter(
        (holder) =>
          holder.getBoundingClientRect().left + holder.scrollWidth >
          innerWidth + 1
      )
      .map(
        (holder) =>
          `${holder.tagName.toLowerCase()}.${String(holder.className).replaceAll(' ', '.')} ${holder.scrollWidth}/${holder.clientWidth}`
      )
  ]
}

for (const stage of SEATED_FAR_DOWN_STAGES) {
  test(`[layout] seated host far down a full table, ${stage.name}: never runs off the side`, async ({
    page
  }) => {
    await serveRoom({ page, view: seatedFarDownTheTable(stage.view) })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
      localStorage.setItem('melee:volume', '0')
    })
    await page.setViewportSize({ height: 568, width: 320 })
    await page.goto(`/host/${ROOM_CODE}`)
    await expect(page.locator('.stage').first()).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of VIEWPORTS) {
      await resizeTo({ height, page, width })

      const sideways = await page.evaluate(measureSideways)

      if (sideways.length > 0) {
        faults.push(`${width}×${height} ${sideways.join(', ')}`)
      }
    }

    expect(faults).toEqual([])
  })
}

/** Every answering screen with the room at its largest, each seat named long. */
for (const seat of SEATS) {
  test(`[layout] ${seat.name}, a full table: the question and its four choices never scroll`, async ({
    page
  }) => {
    const view = seat.view(LONGEST_PROMPT)

    await serveRoom({
      page,
      view: {
        ...view,
        players: fullTable.map((player) => ({ ...player, isReady: false }))
      }
    })
    await page.setViewportSize({ height: 844, width: 390 })
    await page.goto(seat.path)
    await expect(page.locator('.answer-tile')).toHaveCount(4)

    const faults: string[] = []

    for (const [width, height] of seat.role === 'room'
      ? ROOM_VIEWPORTS
      : VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measure)

      if (
        overflow.floor < FLOOR_PX ||
        overflow.furthest !== null ||
        overflow.page > 0 ||
        overflow.spills.length > 0 ||
        overflow.strays.length > 0
      ) {
        faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
      }
    }

    expect(faults).toEqual([])
  })
}

/**
 * Serves every stylesheet with its `text-box` guard never met, which is how a
 * browser without `text-box` reads it: the trimmed figures fall back to
 * `line-height: 1`, and the rows they sit in grow.
 */
const forceTextBoxFallback = async (page: Page): Promise<void> => {
  await page.route(/\.(sass|css)(\?.*)?$/, async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replaceAll(
      '@supports (text-box: trim-both cap alphabetic)',
      '@supports (text-box-unsupported: none)'
    )

    await route.fulfill({ body, response })
  })
}

/**
 * The room at its largest on one seat's screen, in the middle of the board:
 * five seats paid, the case each pawn stands on when the room plays a track.
 */
const playerRevealOfAFullTable = ({
  isEveryoneReady,
  isOnATrack
}: {
  isEveryoneReady: boolean
  isOnATrack: boolean
}) => {
  const { wallCount: _, wallNumber: __, ...reveal } = wallRevealOfAFullTable()

  return {
    ...reveal,
    players: fullTable.map((player, seat) => ({
      ...player,
      board: isOnATrack ? { case: 24 - seat, move: 1 } : null,
      isReady: isEveryoneReady || player.isReady
    })),
    settings: isOnATrack
      ? {
          ...reveal.settings,
          board: evening(consoleView(LONGEST_PROMPT)).settings.board
        }
      : reveal.settings,
    youId: 'p7',
    yourVerdict: null
  }
}

const PLAYER_REVEALS = [
  { isEveryoneReady: false, isOnATrack: false, name: 'half the table ready' },
  { isEveryoneReady: true, isOnATrack: false, name: 'every seat ready' },
  { isEveryoneReady: false, isOnATrack: true, name: 'on a track' }
]

/**
 * Below this height a screen lying down holds a phone's chrome and the answer
 * and little else, so it owes the press only once scrolled to.
 */
const FIRST_SCREEN_MIN_HEIGHT = 568

type PlayerReveal = {
  /** Each of the round's pieces the first screen leaves out. */
  belowTheFold: string[]
  /** Every standings row the press or the hold is drawn over. */
  covered: string[]
  /**
   * A name or an answer of the round's rows or the standings cut short though
   * every word of it fits its row.
   */
  cut: string[]
  /** How far the page runs sideways. */
  sideways: number
}

const measurePlayerReveal = (): PlayerReveal => {
  const root = document.scrollingElement ?? document.documentElement
  const firstScreen = [
    '.answer-card',
    '.outcome > .section-heading',
    '.your-round',
    '.hold',
    '.back-at-the-table'
  ]
  const boxOf = (selector: string) =>
    document.querySelector(selector)?.getBoundingClientRect() ?? null
  const presses = ['.hold', '.back-at-the-table']
    .map(boxOf)
    .filter((box) => box !== null)

  return {
    belowTheFold: firstScreen.filter((selector) => {
      const box = boxOf(selector)

      return box === null || box.top < 0 || box.bottom > innerHeight + 0.5
    }),
    covered: [...document.querySelectorAll<HTMLElement>('.overall li')]
      .filter((row) => {
        const box = row.getBoundingClientRect()

        return presses.some(
          (press) =>
            Math.min(box.right, press.right) - Math.max(box.left, press.left) >
              0.5 &&
            Math.min(box.bottom, press.bottom) - Math.max(box.top, press.top) >
              0.5
        )
      })
      .map((row) => row.textContent ?? ''),
    cut: [
      ...document.querySelectorAll<HTMLElement>(
        '.round-podium[data-every-seat] :is(.nickname, .words), .overall .name'
      )
    ]
      .filter((text) => {
        const node = text.firstChild

        if (
          !(node instanceof Text) ||
          text.scrollWidth <= text.clientWidth + 1
        ) {
          return false
        }

        // A word wider than its row is the one a name may end on an ellipsis.
        let at = 0

        return node.data.split(' ').every((word) => {
          const range = document.createRange()

          range.setStart(node, at)
          range.setEnd(node, at + word.length)
          at += word.length + 1

          return range.getBoundingClientRect().width <= text.clientWidth + 1
        })
      })
      .map((text) => text.textContent ?? ''),
    sideways: root.scrollWidth - innerWidth
  }
}

/**
 * Scrolled to the last row, whether it is on screen and drawn on top. Not to
 * the page's foot: lying down, the round's rows beside the standings may run
 * longer than them.
 */
const readLastRow = (): string | null => {
  const rows = [...document.querySelectorAll<HTMLElement>('.overall li')]
  const last = rows.at(-1)

  if (last === undefined) {
    return 'no standings'
  }

  last.scrollIntoView({ block: 'end' })

  const box = last.getBoundingClientRect()
  const hit = document.elementFromPoint(
    box.left + box.width / 2,
    box.top + box.height / 2
  )

  if (box.top < 0 || box.bottom > innerHeight + 0.5) {
    return `${last.textContent} ends ${Math.round(box.bottom - innerHeight)}px under the screen`
  }

  return hit !== null && last.contains(hit)
    ? null
    : `${last.textContent} is hidden under ${hit?.className ?? 'nothing'}`
}

/**
 * Every column of the standings whose case cells do not share one left and one
 * right edge: a row is its own grid, so a cell as wide as its own text puts a
 * one-figure case beside a two-figure one at another place.
 */
const findRaggedCaseColumns = (): string[] => {
  const columns: { cases: DOMRect[]; left: number; right: number }[] = []

  for (const row of document.querySelectorAll<HTMLElement>('.overall li')) {
    const cell = row.querySelector('.case')

    if (cell === null) {
      continue
    }

    const box = row.getBoundingClientRect()
    const column = columns.find(
      ({ left, right }) => box.left < right && box.right > left
    )

    if (column === undefined) {
      columns.push({
        cases: [cell.getBoundingClientRect()],
        left: box.left,
        right: box.right
      })
    } else {
      column.cases.push(cell.getBoundingClientRect())
    }
  }

  const spread = (edges: number[]) =>
    Math.round(Math.max(...edges) - Math.min(...edges))

  return columns
    .map(({ cases }) => ({
      lefts: spread(cases.map(({ left }) => left)),
      rights: spread(cases.map(({ right }) => right))
    }))
    .filter(({ lefts, rights }) => lefts > 0 || rights > 0)
    .map(
      ({ lefts, rights }) =>
        `left edges ${lefts}px apart, right edges ${rights}px apart`
    )
}

/**
 * The player's reveal at the room's largest: the answer, the round's block,
 * the hold and the press inside the first screen, then the game's standings,
 * which the page scrolls to the last of — and the press never drawn over a
 * row. Through the `text-box` fallback too, where taller rows once spilled
 * from a board fitted to the screen and slid under the press.
 */
for (const reveal of PLAYER_REVEALS) {
  for (const isWithoutTextBox of [false, true]) {
    test(`[layout] player, the reveal of a full table, ${reveal.name}${isWithoutTextBox ? ', without text-box' : ''}: the round and the press first, every row scrolled to, whole and never covered`, async ({
      page
    }) => {
      // Twenty-four rows laid out at every viewport: 8s alone, 66s once
      // every worker of a loaded machine shared it.
      test.slow()

      if (isWithoutTextBox) {
        await forceTextBoxFallback(page)
      }

      await serveRoom({ page, view: playerRevealOfAFullTable(reveal) })
      await page.addInitScript(() => {
        localStorage.setItem('melee:locale', 'fr')
        localStorage.setItem('melee:volume', '0')
      })
      await page.setViewportSize({ height: 844, width: 390 })
      await page.goto(`/play/${ROOM_CODE}`)
      await expect(page.locator('.overall li')).toHaveCount(24)
      await expect(
        page.getByRole('heading', { name: 'Cette manche' })
      ).toBeVisible()
      expect(
        await page.evaluate(() => {
          const rank = document.querySelector('.overall .scoreboard .rank')

          return rank === null
            ? 'no rank on the standings'
            : getComputedStyle(rank).getPropertyValue('text-box-trim')
        })
      ).toBe(isWithoutTextBox ? 'none' : 'trim-both')

      const faults: string[] = []

      for (const [width, height] of VIEWPORTS) {
        await resizeTo({ height, page, width })
        await page.evaluate(() => {
          scrollTo(0, 0)
        })

        const measured = await page.evaluate(measurePlayerReveal)
        const lastRow = await page.evaluate(readLastRow)
        const raggedCases = await page.evaluate(findRaggedCaseColumns)
        const belowTheFold =
          height < FIRST_SCREEN_MIN_HEIGHT ? [] : measured.belowTheFold

        if (
          belowTheFold.length > 0 ||
          measured.covered.length > 0 ||
          measured.cut.length > 0 ||
          measured.sideways > 0 ||
          lastRow !== null ||
          raggedCases.length > 0
        ) {
          faults.push(
            `${width}×${height} ${JSON.stringify({ ...measured, belowTheFold, lastRow, raggedCases })}`
          )
        }
      }

      expect(faults).toEqual([])
    })
  }
}

test('[layout] player, the shades reveal of a full table: every guess against the colour, no name cut', async ({
  page
}) => {
  test.slow()

  const {
    wallCount: _,
    wallNumber: __,
    ...view
  } = wallShadesRevealOfAFullTable()

  await serveRoom({ page, view: { ...view, youId: 'p7', yourVerdict: null } })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 844, width: 390 })
  await page.goto(`/play/${ROOM_CODE}`)
  await expect(page.locator('.swatch-sheet li')).toHaveCount(fullTable.length)

  const faults: string[] = []

  for (const [width, height] of VIEWPORTS) {
    await resizeTo({ height, page, width })

    const measured = await page.evaluate(() => {
      const root = document.scrollingElement ?? document.documentElement
      const sheet = document.querySelector('.swatch-sheet .held-against')
      const guesses = [
        ...document.querySelectorAll<HTMLElement>('.swatch-sheet .guess')
      ]

      return {
        cut: [
          ...document.querySelectorAll<HTMLElement>(
            '.swatch-sheet :is(li, .seat, .nickname, .paid)'
          )
        ]
          .filter((piece) => piece.scrollWidth > piece.clientWidth + 1)
          .map((piece) => piece.textContent),
        isSheetWhole:
          sheet !== null && sheet.scrollHeight <= sheet.clientHeight + 1,
        narrowest: Math.min(...guesses.map((guess) => guess.offsetWidth)),
        shortest: Math.min(...guesses.map((guess) => guess.offsetHeight)),
        sideways: Math.max(0, root.scrollWidth - innerWidth)
      }
    })

    if (
      measured.cut.length > 0 ||
      !measured.isSheetWhole ||
      measured.narrowest < 40 ||
      measured.shortest < 40 ||
      measured.sideways > 0
    ) {
      faults.push(`${width}×${height} ${JSON.stringify(measured)}`)
    }
  }

  expect(faults).toEqual([])
})

/** Lying down with the height for it, from a tablet on its side to an ultrawide. */
const SPREAD_VIEWPORTS = [
  [933, 590],
  [951, 585],
  [960, 540],
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
  [2560, 1080]
] as const

const SPREAD_SCREENS = [
  ...PLAYER_REVEALS.map((reveal) => ({
    name: `the reveal, ${reveal.name}`,
    rows: ['.round-podium li', '.overall li'],
    view: playerRevealOfAFullTable(reveal)
  })),
  {
    name: 'the lobby',
    rows: ['.table .scoreboard li'],
    view: {
      ...choosingView(LONGEST_PROMPT),
      phase: 'lobby',
      players: fullTable,
      round: null,
      youId: 'p1'
    }
  },
  {
    name: 'the final board',
    rows: ['.final-rows li', '.per-game-list li'],
    view: {
      ...finishedView(LONG_NAME_WINNING, EVERY_GAME_PLAYED),
      players: fullTable,
      youId: 'p1'
    }
  }
]

/**
 * What a held page gets wrong: a page that moves, a Ready press off the
 * screen, a row its own list cannot bring whole on screen.
 */
const findSpreadFaults = (rowSelectors: string[]): string[] => {
  const root = document.scrollingElement ?? document.documentElement
  const ready = document
    .querySelector('.back-at-the-table .toggle-button')
    ?.getBoundingClientRect()
  const faults: string[] = []

  if (root.scrollHeight > innerHeight || root.scrollWidth > innerWidth) {
    faults.push('the page scrolls')
  }

  if (ready === undefined || ready.top < 0 || ready.bottom > innerHeight) {
    faults.push('Ready is off the screen')
  }

  for (const selector of rowSelectors) {
    const last = [...document.querySelectorAll<HTMLElement>(selector)].at(-1)

    if (last === undefined) {
      faults.push(`no ${selector}`)
      continue
    }

    last.scrollIntoView({ block: 'end' })

    const box = last.getBoundingClientRect()
    const hit = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2
    )

    if (hit === null || !last.contains(hit) || box.bottom > innerHeight) {
      faults.push(`the last ${selector} is out of reach`)
    }
  }

  return root.scrollTop > 0 ? [...faults, 'the page moved'] : faults
}

for (const screen of SPREAD_SCREENS) {
  test(`[layout] player on a wide screen, ${screen.name} of a full table: the page holds, Ready stays, every list scrolls to its last row`, async ({
    page
  }) => {
    await serveRoom({ page, view: screen.view })
    await page.addInitScript(() => {
      localStorage.setItem('melee:volume', '0')
    })
    await page.setViewportSize({ height: 900, width: 1440 })
    await page.goto(`/play/${ROOM_CODE}`)
    await expect(page.locator(screen.rows[0] ?? '').first()).toBeVisible()
    await expect(
      page.locator('.back-at-the-table .toggle-button')
    ).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of SPREAD_VIEWPORTS) {
      await resizeTo({ height, page, width })
      faults.push(
        ...(await page.evaluate(findSpreadFaults, screen.rows)).map(
          (fault) => `${width}×${height} ${fault}`
        )
      )
    }

    expect(faults).toEqual([])
  })
}

/**
 * Every answering screen on the shelf, held to a phone: a full table of long
 * names, in French, at the shapes a phone is held in, a folding one open
 * included.
 */
const PHONE_VIEWPORTS = VIEWPORTS.filter(
  ([width, height]) =>
    Math.min(width, height) <= 430 ||
    FOLDING_PHONES.some(
      ([foldWidth, foldHeight]) => width === foldWidth && height === foldHeight
    )
)

const fullSeats = fullTable.map((player) => ({ ...player, isReady: false }))

/** A round of any game on the first seat's screen, the table full and the round two seconds in. */
const answeringView = ({
  activeBuzz = null,
  content,
  game,
  mode,
  phase = 'playing',
  teams = [],
  teamsSettings = { kind: 'off' }
}: {
  activeBuzz?: object | null
  content: object
  game: object
  mode: object
  phase?: 'buzzed' | 'countdown' | 'playing'
  teams?: object[]
  teamsSettings?: object
}) => {
  const view = choosingView(LONGEST_PROMPT)
  const isCountingIn = phase === 'countdown'

  return {
    ...view,
    phase,
    players: fullSeats,
    round: {
      ...view.round,
      activeBuzz,
      content,
      openedWithPlayerIds: isCountingIn ? null : fullSeats.map(({ id }) => id),
      startsAt: isCountingIn ? SERVER_TIME + 3_000 : view.round.startsAt
    },
    roundElapsedMs: isCountingIn ? 0 : view.roundElapsedMs,
    settings: {
      ...view.settings,
      game,
      lineUp: [game],
      lineUpAt: 0,
      mode,
      teams: teamsSettings
    },
    teams,
    youId: 'p1'
  }
}

/** The same round on a console whose host took the first seat, no wall paired. */
const seatedOn = ({
  currentContent,
  view
}: {
  currentContent: object
  view: object
}) => ({ ...seatedHostView(LONGEST_PROMPT), ...view, currentContent })

const BUZZER_MODE = { answerWindowMs: 10_000, kind: 'buzzer' }

const BLINDTEST_GAME = {
  difficulty: 'mixed',
  kind: 'blindtest',
  roundDurationMs: 30_000,
  source: {
    decades: null,
    genres: [],
    hasCharts: true,
    hasFilmScores: false,
    kind: 'catalogue'
  }
}

const SEATED_BLINDTEST = {
  audioUrl: null,
  kind: 'blindtest',
  track: null
}

const LONG_TRACK_CHOICES = [
  {
    artist: 'Ennio Morricone',
    title: 'Il était une fois dans l’Ouest (Bande originale du film)'
  },
  { artist: 'Jean-Jacques Goldman', title: 'Quand la musique est bonne' },
  { artist: 'Daniel Balavoine', title: 'Le chanteur (Remasterisé en 2009)' },
  { artist: 'Michel Sardou', title: 'Les Lacs du Connemara' }
].map((track, at) => ({ ...track, coverUrl: null, film: null, id: `t${at}` }))

const blindTestScreen = ({
  activeBuzz = null,
  choices = [],
  mode,
  phase = 'playing'
}: {
  activeBuzz?: object | null
  choices?: object[]
  mode: object
  phase?: 'buzzed' | 'countdown' | 'playing'
}) =>
  answeringView({
    activeBuzz,
    content: {
      asksForAFilm: false,
      choices,
      clip: { startMs: 0, windowMs: null },
      clipId: 'clip-1',
      kind: 'blindtest',
      playback: { hasEnded: false, isPaused: false, restarts: 0 },
      revealedTrack: null
    },
    game: BLINDTEST_GAME,
    mode,
    phase
  })

const floorOf = (playerId: string) => ({
  atServerTime: SERVER_TIME - 1_000,
  expiresAt: SERVER_TIME + 9_000,
  playerId
})

const BARE_BUZZER_GAME = { kind: 'buzzer', locksOutOnMiss: true }

const quizContent = ({
  category,
  choices,
  figure = null,
  flag = null,
  id,
  photo = null,
  prompt,
  rebus = null,
  silhouette = null
}: {
  category: string
  choices: string[]
  figure?: string | null
  flag?: string | null
  id: string
  photo?: { file: string; height: number; width: number } | null
  prompt: string
  rebus?: string | null
  silhouette?: string | null
}) => ({
  choices: choices.map((choice) => inEveryLocale(choice)),
  kind: 'quiz',
  prompt: {
    category,
    figure,
    flag,
    id,
    photo,
    prompt: inEveryLocale(prompt),
    rebus,
    silhouette
  },
  revealedQuestion: null
})

/** The flags bank's row dealing the longest name. */
const FLAG_ROUND = quizContent({
  category: 'flags',
  choices: ['Burundi', 'République démocratique du Congo', 'Angola', 'Rwanda'],
  flag: 'dc00ea48b215.svg',
  id: 'flag-COD',
  prompt: 'À qui est ce drapeau ?'
})

/** The rebus bank's widest row, six emojis. */
const REBUS_ROUND = quizContent({
  category: 'rebus',
  choices: [
    'Back in Black',
    'Highway to Hell',
    'Born to Be Wild',
    'Smoke on the Water'
  ],
  id: 'rebus-fr-highway-to-hell',
  prompt: 'Quelle chanson ?',
  rebus: '🛣️ ➡️ 😈🔥'
})

/** The capitals bank's four longest names, under its longest country. */
const CAPITAL_ROUND = quizContent({
  category: 'capitals',
  choices: [
    'Bandar Seri Begawan',
    'Sri Jayawardenapura',
    'Andorre-la-Vieille',
    'Ciudad de la Paz'
  ],
  id: 'capital-KNA',
  prompt: 'Quelle est la capitale de Saint-Christophe-et-Niévès ?'
})

/** The logic bank's longest prompt over a figure: a painted cube cut into twenty-seven. */
const FIGURE_ROUND = quizContent({
  category: 'logic',
  choices: ['12', '8', '6', '24'],
  figure: '3f6a39ba8814.svg',
  id: 'logic-33',
  prompt:
    'Ce cube est peint de partout, puis découpé en 27 petits cubes. Combien ont exactement deux faces peintes ?'
})

const SILHOUETTE_ROUND = quizContent({
  category: 'silhouettes',
  choices: ['Congo', 'République démocratique du Congo', 'Burundi', 'Rwanda'],
  id: 'silhouette-COD',
  prompt: 'Quel pays a cette forme ?',
  silhouette: '0ca305eca97b.svg'
})

// cspell:words Campan Merad Semoun bernardcampan
/** A face to name, on the narrowest portrait the picture bank holds: 229 by 468. */
const PHOTO_ROUND = quizContent({
  category: 'celebrities',
  choices: ['Bernard Campan', 'Élie Semoun', 'Kad Merad', 'José Garcia'],
  id: 'celebrities-photo-fr-bernardcampan',
  photo: { file: 'dc683607ad85.webp', height: 468, width: 229 },
  prompt: 'Qui est-ce ?'
})

/** Every rubric whose question carries a picture, which a keyboard up squeezes. */
const QUIZ_PICTURE_ROUNDS = [
  { content: FLAG_ROUND, rubric: 'flags' },
  { content: REBUS_ROUND, rubric: 'emoji rebus' },
  { content: SILHOUETTE_ROUND, rubric: 'silhouettes' },
  { content: FIGURE_ROUND, rubric: 'logic' },
  { content: PHOTO_ROUND, rubric: 'who is this' }
]

const SEATED_QUIZ = { kind: 'quiz', question: null }

const quizScreen = ({
  content,
  mode = { kind: 'choice' }
}: {
  content: object
  mode?: object
}) => answeringView({ content, game: quizGame, mode })

const reflexScreen = (flipsAt: number) =>
  answeringView({
    content: {
      flipsAt,
      kind: 'reflex',
      presses:
        flipsAt < SERVER_TIME
          ? [{ atServerTime: flipsAt + 234, playerId: 'p1' }]
          : []
    },
    game: reflexGame,
    mode: BUZZER_MODE
  })

const SLATE_SHEET_ITEMS = 10

const SLATE_GAME = { itemCount: SLATE_SHEET_ITEMS, kind: 'slate', labels: [] }

const slateScreen = (stateOf: (item: number) => string) => {
  const itemStates = Array.from({ length: SLATE_SHEET_ITEMS }, (_, item) =>
    stateOf(item)
  )
  const onTheWall = itemStates.findLastIndex((state) => state !== 'open')

  return answeringView({
    content: {
      currentItemIndex: onTheWall === -1 ? null : onTheWall,
      itemCount: SLATE_SHEET_ITEMS,
      itemStates,
      kind: 'slate',
      revealedKeys: itemStates.map((state) =>
        state === 'marked' ? 'Paprika fumé au bois de hêtre' : null
      ),
      yourSheet: itemStates.map((state, item) => ({
        answer:
          item % 4 === 3
            ? null
            : 'Poulet rôti, thym et citron de Menton, un soupçon de sel',
        closedBeforeYou: false,
        verdict: state === 'marked' ? item % 2 === 0 : null
      }))
    },
    game: SLATE_GAME,
    mode: { kind: 'typed' }
  })
}

const atlasPlaceScreen = () =>
  answeringView({
    content: {
      choices: [],
      direction: 'place',
      kind: 'atlas',
      revealedPlacements: null,
      shown: null,
      target: { countryCode: 'COD', kind: 'country' }
    },
    game: {
      direction: 'place',
      kind: 'atlas',
      places: ['countries'],
      roundDurationMs: 30_000
    },
    mode: { kind: 'point' }
  })

/** The host's own line at its longest, the same text in every locale. */
const LONGEST_CHALLENGE = inEveryLocale(
  'Le premier qui rapporte à la table un objet rouge, une cuillère et une chaussette dépareillée, sans courir dans l’escalier, gagne la manche'
)

const innerclockScreen = (phase: 'countdown' | 'playing') =>
  answeringView({
    content: {
      hasPressed: false,
      kind: 'innerclock',
      revealedPresses: null,
      targetSeconds: 180
    },
    game: { kind: 'innerclock' },
    mode: BUZZER_MODE,
    phase
  })

/** The widest equation the deal writes: single digits either side, a two-digit sum. */
const EQUATION = { glyphs: '9+8=16', goal: 'equation' }
const NUMBER = { glyphs: '8085', goal: 'biggest' }

const matchsticksScreen = ({
  activeBuzz = null,
  mode,
  phase = 'playing',
  puzzle
}: {
  activeBuzz?: object | null
  mode: object
  phase?: 'buzzed' | 'playing'
  puzzle: object
}) =>
  answeringView({
    activeBuzz,
    content: {
      kind: 'matchsticks',
      puzzle,
      revealedMoves: null,
      revealedSolution: null,
      yourMove: null
    },
    game: {
      goals: ['equation', 'biggest', 'smallest'],
      kind: 'matchsticks',
      roundDurationMs: 60_000
    },
    mode,
    phase
  })

/** The timeline bank's five longest French labels. */
const LONG_TIMELINE_EVENTS = [
  [
    'toy-story',
    'Toy Story, premier long métrage en images de synthèse',
    'Toy Story, the first computer-animated feature'
  ],
  [
    'zidane-headbutt',
    'Coup de tête de Zidane en finale de Coupe du monde',
    'Zidane’s headbutt in the World Cup final'
  ],
  [
    'jesse-owens',
    'Jesse Owens gagne quatre médailles d’or à Berlin',
    'Jesse Owens wins four golds in Berlin'
  ],
  [
    'lumiere-screening',
    'Première projection publique des frères Lumière',
    'The Lumière brothers’ first public screening'
  ],
  [
    'beethoven-ninth',
    'Création de la Neuvième Symphonie de Beethoven',
    'Premiere of Beethoven’s Ninth Symphony'
  ]
].map(([id = '', fr = '', en = '']) => ({ id, labels: inEveryLocale(fr, en) }))

const timelineScreen = () =>
  answeringView({
    content: {
      events: LONG_TIMELINE_EVENTS,
      kind: 'timeline',
      revealedEvents: null
    },
    game: { kind: 'timeline', roundDurationMs: 45_000 },
    mode: { kind: 'order' }
  })

/** The black square bank's longest theme. */
const LONGEST_THEME = inEveryLocale(
  'Les films lauréats du Golden Globe du meilleur film dramatique',
  'Winners of the Golden Globe for Best Drama Film'
)

/** The bank's list with the longest answers, as its keeper is sent it. */
const TURNER_LIST = {
  answers: [
    'Pluie, Vapeur et Vitesse',
    'Le Dernier Voyage du Téméraire',
    'Tempête de neige - Bateau à vapeur au large de l’embouchure d’un port',
    'Le Négrier',
    'Didon construisant Carthage ou l’Ascension de l’Empire carthaginois',
    'Hannibal traversant les Alpes',
    'Pêcheurs en mer',
    'L’Incendie de la Chambre des Lords et des Communes, le 16 octobre 1834',
    'La Bataille de Trafalgar'
  ].map((fr, at) => ({ labels: inEveryLocale(fr), tier: (at % 3) + 1 })),
  blackWord: {
    labels: inEveryLocale('Impression, Soleil levant', 'Impression, Sunrise'),
    why: inEveryLocale(
      'Un tableau de Claude Monet',
      'A painting by Claude Monet'
    )
  }
}

/** Two teams of twelve: the odd seats guessing aloud, the first seat in the other. */
const SPOKEN_TEAMS = [1, 0].map((parity, team) => ({
  board: null,
  colour: team + 1,
  gain: 0,
  id: `team-${team + 1}`,
  name: null,
  score: 0,
  seatIds: fullSeats
    .filter((_, seat) => seat % 2 === parity)
    .map(({ id }) => id)
}))

/** The tiers a round deals at each count it is checked at: obvious first, rare last. */
const DEALT_TIERS: Record<number, number[]> = {
  3: [1, 2, 3],
  4: [1, 2, 2, 3],
  9: [1, 1, 1, 2, 2, 2, 3, 3, 3]
}

const blackSquareScreen = ({
  answerCount,
  keeper = null
}: {
  answerCount: number
  /** Who keeps the list of a round said aloud, and `null` in a typed one. */
  keeper?: 'you' | 'another seat' | null
}) =>
  answeringView({
    content: {
      cellTiers: DEALT_TIERS[answerCount],
      foundCellCount: 2,
      kind: 'blacksquare',
      revealed: null,
      spoken:
        keeper === null
          ? null
          : {
              guessingTeamId: 'team-1',
              keeperId: keeper === 'you' ? 'p1' : 'p3',
              list: keeper === 'you' ? TURNER_LIST : null,
              tickedCells: [1, 4]
            },
      theme: LONGEST_THEME,
      yourLines:
        keeper === null
          ? [{ cells: [0], hitBlackWord: false, line: 'Titanic' }]
          : null
    },
    game: {
      answerCount,
      difficulty: 'mixed',
      doublesLoneFinds: false,
      kind: 'blacksquare',
      roundDurationMs: 60_000
    },
    mode: { kind: keeper === null ? 'typed' : 'spoken' },
    ...(keeper === null
      ? {}
      : { teams: SPOKEN_TEAMS, teamsSettings: { count: 2, kind: 'drawn' } })
  })

const SEATED_BLACK_SQUARE = { grid: null, kind: 'blacksquare' }

/** Ten categories, the most a sheet holds: the bank's longest names and two of the host's own. */
const PETIT_BAC_CATEGORIES = [
  { key: 'cartoonCharacter', kind: 'bank' },
  { key: 'lateExcuse', kind: 'bank' },
  { key: 'fictionalCharacter', kind: 'bank' },
  { key: 'instrument', kind: 'bank' },
  { key: 'singer', kind: 'bank' },
  { key: 'personalityTrait', kind: 'bank' },
  { key: 'fruitOrVegetable', kind: 'bank' },
  { key: 'bodyPart', kind: 'bank' },
  { kind: 'own', label: 'Chose qu’on oublie en partant en voyage' },
  { kind: 'own', label: 'Mot qu’on dit à sa belle-mère au repas' }
]

const YOUR_PETIT_BAC_SHEET = [
  'Bourriquet',
  'Mon bus est tombé en panne au beau milieu du boulevard',
  '',
  'Basson',
  'Bénabar',
  'Bienveillant',
  'Betterave',
  '',
  'Brosse à dents',
  'Bonjour madame, votre blanquette est délicieuse'
]

const PETIT_BAC_VOTED_EXCUSES = [
  'Mon bus est tombé en panne au beau milieu du boulevard',
  'Bouchons',
  'Ma belle-sœur a garé sa voiture devant le portail du garage',
  'Brouillard',
  'Batterie du réveil à plat après la coupure de courant',
  'Baby-sitter en retard',
  'Bagarre de chats dans la cage d’escalier ce matin',
  'Bateau-mouche',
  'Billet de train composté au mauvais quai de la gare',
  'Bisou',
  'Bébé malade',
  'Barrage filtrant sur la nationale'
]

const petitBacScreen = ({
  isVoting = false,
  stoppedBy = null
}: {
  isVoting?: boolean
  stoppedBy?: string | null
}) =>
  answeringView({
    content: {
      barredStopperIds: [],
      categories: PETIT_BAC_CATEGORIES,
      categoryStates: PETIT_BAC_CATEGORIES.map((_, at) =>
        !isVoting ? 'open' : at === 0 ? 'settled' : at === 1 ? 'voting' : 'open'
      ),
      kind: 'petitbac',
      letter: 'B',
      lines: PETIT_BAC_CATEGORIES.map((_, at) =>
        isVoting && at === 0
          ? fullSeats.map(({ id }, seat) => ({
              isStruck: false,
              outcome: seat % 4 === 0 ? 'unique' : 'shared',
              playerId: id,
              text: seat % 4 === 0 ? `Bugs Bunny ${seat}` : 'Bourriquet'
            }))
          : null
      ),
      rows: isVoting
        ? PETIT_BAC_VOTED_EXCUSES.map((text, at) => ({
            authors: fullSeats
              .filter((_, seat) => seat % PETIT_BAC_VOTED_EXCUSES.length === at)
              .map(({ id }) => id),
            isStruck: false,
            key: text.toLowerCase(),
            refusals: at % 3,
            refused: false,
            text
          }))
        : null,
      sheetsClosed: isVoting,
      stopClosesAtElapsedMs: stoppedBy === null ? null : 6_000,
      stoppedBy,
      stopsWhenFull: true,
      votesDone: [],
      yourRefusals: [],
      yourSheet: YOUR_PETIT_BAC_SHEET
    },
    game: {
      categories: PETIT_BAC_CATEGORIES,
      categoryCount: PETIT_BAC_CATEGORIES.length,
      excludedLetters: ['K', 'Q', 'W', 'X', 'Y', 'Z'],
      kind: 'petitbac',
      roundDurationMs: 120_000,
      stopsWhenFull: true
    },
    mode: { kind: 'typed' }
  })

const SEATED_PETIT_BAC = {
  canCancelStop: false,
  kind: 'petitbac',
  progress: fullSeats.map(({ id }, seat) => ({
    filled: seat % 11,
    playerId: id
  }))
}

const swatchScreen = ({ isShown }: { isShown: boolean }) =>
  answeringView({
    content: {
      colour: isShown ? '#3a7bd5' : null,
      hidesAt: isShown ? SERVER_TIME + 60_000 : SERVER_TIME - 1_000,
      kind: 'swatch',
      revealedColours: null,
      yourColour: null
    },
    game: { kind: 'swatch', roundDurationMs: 20_000, showMs: 5_000 },
    mode: { kind: 'colour' }
  })

const mostLikelyScreen = () =>
  answeringView({
    content: {
      kind: 'mostlikely',
      // The bank's longest line.
      labels: inEveryLocale(
        'Qui a le plus de chances de finir de monter un meuble avec des vis en trop ?',
        'Who is most likely to finish building furniture with screws left over?'
      ),
      tally: null,
      yourBallot: null
    },
    game: { kind: 'mostlikely', roundDurationMs: 30_000 },
    mode: { kind: 'vote' }
  })

const estimateScreen = () =>
  answeringView({
    content: {
      kind: 'estimate',
      // The quantity bank's longest name.
      question: {
        family: 'height.building',
        kind: 'bank',
        names: inEveryLocale(
          'tour centrale de radio-télédiffusion de Pékin',
          'Central Radio & TV Tower'
        ),
        photo: null,
        silhouette: null
      },
      revealedGuesses: null,
      value: null,
      yourGuess: null
    },
    game: { kind: 'estimate', roundDurationMs: 30_000 },
    mode: { kind: 'number' }
  })

const picturedEstimateScreen = () =>
  answeringView({
    content: {
      kind: 'estimate',
      question: OUTLINED_QUANTITY,
      revealedGuesses: null,
      value: null,
      yourGuess: null
    },
    game: { kind: 'estimate', roundDurationMs: 30_000 },
    mode: { kind: 'number' }
  })

const photographedEstimateScreen = () =>
  answeringView({
    content: {
      kind: 'estimate',
      question: TALL_PHOTOGRAPHED_QUANTITY,
      revealedGuesses: null,
      value: null,
      yourGuess: null
    },
    game: { kind: 'estimate', roundDurationMs: 30_000 },
    mode: { kind: 'number' }
  })

/** A number of the evening's own at the longest prompt and unit a deck may write. */
const ownEstimateScreen = () =>
  answeringView({
    content: {
      kind: 'estimate',
      question: {
        kind: 'own',
        prompt:
          'Combien de kilomètres avons-nous roulés cet été, entre le départ de la maison, le détour par la Bretagne et le retour par les Alpes chez les grands-parents ?',
        unit: 'kilomètres de route ici'
      },
      revealedGuesses: null,
      value: null,
      yourGuess: null
    },
    game: { kind: 'estimate', roundDurationMs: 30_000 },
    mode: { kind: 'number' }
  })

const higherLowerScreen = () =>
  answeringView({
    content: {
      kind: 'higherlower',
      // The quantity bank's two longest rivers.
      pairs: [
        {
          ask: { family: 'length.river', kind: 'bank' },
          left: inEveryLocale(
            'Saryozen (rivière du bassin Volga-Oural)',
            'Maly Uzen'
          ),
          pictures: null,
          right: inEveryLocale('Vichera (oblast de Novgorod)', 'Vishera')
        }
      ],
      revealedPairs: null,
      revealedSheets: null,
      yourPicks: null
    },
    game: { kind: 'higherlower', roundDurationMs: 10_000 },
    mode: { kind: 'pairs' }
  })

const photographedHigherLowerScreen = () =>
  answeringView({
    content: {
      kind: 'higherlower',
      pairs: [PHOTOGRAPHED_PAIR],
      revealedPairs: null,
      revealedSheets: null,
      yourPicks: null
    },
    game: { kind: 'higherlower', roundDurationMs: 10_000 },
    mode: { kind: 'pairs' }
  })

const FIVE_CLUES_GAME = {
  clueDurationMs: 10_000,
  difficulty: 'mixed',
  homeCountry: 'FRA',
  kind: 'fiveclues',
  subjects: ['country']
}

/**
 * The Dominican Republic's ladder, verbatim: the bank's longest cities under
 * the longest name the four choices print.
 */
const FIVE_CLUES_LADDER = [
  {
    kind: 'text',
    text: {
      en: 'The oldest cathedral in the Americas, completed in 1541, stands here.',
      fr: 'La plus ancienne cathédrale des Amériques, achevée en 1541, s’y dresse.',
      pt: 'A catedral mais antiga das Américas, concluída em 1541, ergue-se aqui.'
    }
  },
  {
    areaRatio: 1.18,
    kind: 'comparison',
    populationRatio: 1.21,
    reference: { en: 'Switzerland', fr: 'Suisse', pt: 'Suíça' }
  },
  { kind: 'outline', silhouette: 'd6d7418b2b37.svg' },
  {
    cities: [
      'Santiago de los Caballeros',
      'La Romana',
      'San Pedro de Macorís'
    ].map((city) => inEveryLocale(city)),
    kind: 'cities'
  },
  {
    capital: inEveryLocale('Saint-Domingue', 'Santo Domingo'),
    flag: '18f7b6562cee.svg',
    kind: 'flag'
  }
]

// cspell:words Hagrid Nárnia
/** The film bank's longest four names, in all three languages, under the clues dealt with them. */
const LONGEST_FILM_SET = {
  choices: [
    {
      en: "Harry Potter and the Philosopher's Stone",
      fr: 'Harry Potter à l’école des sorciers',
      pt: 'Harry Potter e a Pedra Filosofal'
    },
    {
      en: 'The NeverEnding Story',
      fr: 'L’Histoire sans fin',
      pt: 'A História Interminável'
    },
    {
      en: 'The Lord of the Rings: The Fellowship of the Ring',
      fr: 'Le Seigneur des anneaux : La Communauté de l’anneau',
      pt: 'O Senhor dos Anéis: A Irmandade do Anel'
    },
    {
      en: 'The Chronicles of Narnia: The Lion, the Witch and the Wardrobe',
      fr: 'Le Monde de Narnia : Le Lion, la Sorcière blanche et l’Armoire magique',
      pt: 'As Crónicas de Nárnia: O Leão, a Feiticeira e o Guarda-Roupa'
    }
  ],
  clues: [
    {
      en: 'Chris Columbus directs; the novelist insisted on an all-British cast.',
      fr: 'Chris Columbus le réalise ; la romancière a exigé une distribution entièrement britannique.',
      pt: 'Chris Columbus realiza; a autora exigiu um elenco todo britânico.'
    },
    {
      en: 'Richard Harris plays the headmaster, a role he held for two films before dying.',
      fr: 'Richard Harris y joue Dumbledore, un rôle qu’il tient deux films avant sa mort.',
      pt: 'Richard Harris faz de diretor da escola, papel que teve em dois filmes antes de morrer.'
    },
    {
      en: 'Adapted from the first of J. K. Rowling’s seven novels.',
      fr: 'Adapté du premier tome d’une saga de sept romans de J. K. Rowling.',
      pt: 'Adaptado do primeiro dos sete romances de J. K. Rowling.'
    },
    {
      en: 'An orphan learns at eleven that he is a wizard and leaves for Hogwarts.',
      fr: 'Un orphelin apprend à onze ans qu’il est sorcier et part pour Poudlard.',
      pt: 'Um órfão descobre aos onze anos que é feiticeiro e parte para Hogwarts.'
    },
    {
      en: 'Platform 9 ¾, Hagrid and a lightning-bolt scar.',
      fr: 'Le quai 9 ¾, Hagrid et une cicatrice en forme d’éclair.',
      pt: 'A plataforma 9 ¾, o Hagrid e uma cicatriz em forma de raio.'
    }
  ].map((text) => ({ kind: 'text', text })),
  subject: 'film'
}

const FIVE_CLUES_ANSWER = {
  name: inEveryLocale('République dominicaine', 'Dominican Republic'),
  subject: 'country'
}

/**
 * Where each of the full table stands on the last clue: some found on every
 * rung below it, a few out, the rest still climbing.
 */
const fiveCluesStandings = (players: readonly { id: string }[]) =>
  players.map(({ id }, seat) =>
    seat % 6 === 5
      ? { playerId: id, status: 'out' }
      : seat < 12
        ? { clueIndex: seat % 4, playerId: id, status: 'found' }
        : { playerId: id, status: 'racing' }
  )

/** The climb on its last rung, every clue open — the tallest the ladder stands. */
const fiveCluesContent = ({
  mode,
  players
}: {
  mode: 'buzzer' | 'choice' | 'typed'
  players: readonly { id: string }[]
}) => ({
  answer: null,
  choices:
    mode === 'choice'
      ? [
          inEveryLocale('Haïti', 'Haiti'),
          FIVE_CLUES_ANSWER.name,
          inEveryLocale('Jamaïque', 'Jamaica'),
          inEveryLocale('Cuba')
        ]
      : [],
  clueDurationMs: FIVE_CLUES_GAME.clueDurationMs,
  clues: FIVE_CLUES_LADDER,
  kind: 'fiveclues',
  nextClueAt: SERVER_TIME + 6_000,
  openClueIndex: FIVE_CLUES_LADDER.length - 1,
  standings: fiveCluesStandings(players),
  subject: 'country',
  yourStanding: { guessedOnClue: null, status: 'racing' }
})

const fiveCluesScreen = ({
  dealt,
  mode,
  yourStanding
}: {
  dealt?: object
  mode: 'choice' | 'typed'
  yourStanding?: object
}) => {
  const content = fiveCluesContent({ mode, players: fullSeats })

  return answeringView({
    content: {
      ...content,
      ...dealt,
      yourStanding: yourStanding ?? content.yourStanding
    },
    game: FIVE_CLUES_GAME,
    mode: { kind: mode }
  })
}

/** A seat that answered wrong on the buzzer, locked out for the last clue. */
const fiveCluesLockedScreen = () => {
  const view = answeringView({
    content: fiveCluesContent({ mode: 'buzzer', players: fullSeats }),
    game: FIVE_CLUES_GAME,
    mode: BUZZER_MODE
  })

  return { ...view, round: { ...view.round, lockedOutPlayerIds: ['p1'] } }
}

const THINK_ALIKE_GAME = {
  difficulty: 'mixed',
  kind: 'thinkalike',
  language: 'fr',
  roundDurationMs: 20_000
}

const thinkAlikeScreen = () =>
  answeringView({
    content: {
      groups: null,
      kind: 'thinkalike',
      prompt: 'Un fruit rouge',
      yourAnswer: null
    },
    game: THINK_ALIKE_GAME,
    mode: { kind: 'match' }
  })

const LIGHTS_GAME = { hasTraps: true, kind: 'lights', windowMs: 30_000 }
const TAP_MODE = { kind: 'tap' }

/** Every seat in, the longest bar first and a trap on every fifth. */
const lightsContent = () => ({
  closesAt: SERVER_TIME + 25_000,
  hasTraps: true,
  kind: 'lights',
  opensAt: SERVER_TIME - 5_000,
  seats: fullSeats.map(({ id }, seat) => ({
    hits: 60 - seat * 2,
    playerId: id,
    traps: seat % 5
  })),
  seed: 1_234_567
})

const lightsScreen = () =>
  answeringView({ content: lightsContent(), game: LIGHTS_GAME, mode: TAP_MODE })

/** The race on the screen the room reads, a full table, then its ranking with every seat paid. */
const lightsRoomView = (phase: 'playing' | 'revealed') => {
  const view = consoleView(LONGEST_PROMPT)

  return {
    ...view,
    currentContent: { kind: 'lights' },
    phase,
    players: fullSeats,
    round: {
      ...view.round,
      advancesAt: phase === 'revealed' ? SERVER_TIME + 20_000 : null,
      answers: [],
      awards:
        phase === 'revealed'
          ? fullSeats.map(({ id }, seat) => ({
              isPerfect: seat === 0,
              isUnsent: false,
              playerId: id,
              points: (100 - seat * 4) * 1_000,
              scoredAfterMs: null,
              speedBonus: 0,
              verdict: { isCorrect: true, kind: 'single' }
            }))
          : [],
      content: lightsContent(),
      countdownMs: 3_000,
      isFinal: false,
      isFlaggedForReview: false,
      isReadyHold: false,
      lockedOutPlayerIds: [],
      openedWithPlayerIds: fullSeats.map(({ id }) => id)
    },
    settings: {
      ...view.settings,
      autoAdvanceMs: phase === 'revealed' ? 25_000 : null,
      game: LIGHTS_GAME,
      lineUp: [LIGHTS_GAME],
      lineUpAt: 0,
      mode: TAP_MODE
    }
  }
}

const SEATED_FIVE_CLUES = { answer: null, kind: 'fiveclues' }

type AnsweringScreen = {
  /** The language the screen reads, French when left out. */
  locale?: 'en' | 'fr' | 'pt'
  /** `<game> <mode>`, then the moment when the game draws more than one. */
  name: string
  /** What the seat's screen draws once the snapshot has landed. */
  ready: string
  /**
   * The same round on a console that took the first seat, and what it draws
   * once landed — `null` where the seat sits the round out to judge it.
   */
  seated: { currentContent: object; ready: string } | null
  view: object
}

/** A cash line sent, on a screen reloaded since: the field gone, right or wrong unsaid. */
const cashSentScreen = () => {
  const view = quizScreen({ content: quizRound, mode: { kind: 'staked' } })

  return {
    ...view,
    round: { ...view.round, stakes: [{ playerId: 'p1', stake: 'cash' }] },
    yourVerdict: { isCorrect: false, kind: 'single' }
  }
}

const ANSWERING_SCREENS: AnsweringScreen[] = [
  {
    name: 'think alike match, writing',
    ready: '.think-alike-answer textarea',
    seated: {
      currentContent: { kind: 'thinkalike' },
      ready: '.think-alike-answer textarea'
    },
    view: thinkAlikeScreen()
  },
  {
    name: 'lights tap, every seat racing',
    ready: '.lights-tray',
    seated: { currentContent: { kind: 'lights' }, ready: '.lights-tray' },
    view: lightsScreen()
  },
  {
    name: 'blind test, the countdown',
    ready: '.countdown',
    seated: { currentContent: SEATED_BLINDTEST, ready: '.stage .countdown' },
    view: blindTestScreen({
      choices: LONG_TRACK_CHOICES,
      mode: { kind: 'choice' },
      phase: 'countdown'
    })
  },
  {
    name: 'blind test choice',
    ready: '.answer-tile',
    seated: { currentContent: SEATED_BLINDTEST, ready: '.answer-tile' },
    view: blindTestScreen({
      choices: LONG_TRACK_CHOICES,
      mode: { kind: 'choice' }
    })
  },
  {
    name: 'blind test typed',
    ready: '.answer-form.typed',
    seated: { currentContent: SEATED_BLINDTEST, ready: '.answer-form.typed' },
    view: blindTestScreen({ mode: { kind: 'typed' } })
  },
  {
    // The longest stamp a half prints: a film score's composer found.
    name: 'blind test typed, one half banked',
    ready: '.answer-form.typed .half',
    seated: {
      currentContent: SEATED_BLINDTEST,
      ready: '.answer-form.typed .half'
    },
    view: (() => {
      const view = blindTestScreen({ mode: { kind: 'typed' } })

      return {
        ...view,
        round: {
          ...view.round,
          content: { ...view.round.content, asksForAFilm: true }
        },
        yourVerdict: {
          artistCorrect: true,
          kind: 'halves',
          titleCorrect: false
        }
      }
    })()
  },
  {
    name: 'blind test buzzer',
    ready: '.buzzer',
    seated: null,
    view: blindTestScreen({ mode: BUZZER_MODE })
  },
  {
    name: 'blind test buzzer, the floor taken by another seat',
    ready: '.taken-floor',
    seated: null,
    view: blindTestScreen({
      activeBuzz: floorOf('p7'),
      mode: BUZZER_MODE,
      phase: 'buzzed'
    })
  },
  {
    name: 'blind test buzzer, the floor yours',
    ready: '.taken-floor',
    seated: null,
    view: blindTestScreen({
      activeBuzz: floorOf('p1'),
      mode: BUZZER_MODE,
      phase: 'buzzed'
    })
  },
  {
    name: 'buzzer buzzer',
    ready: '.buzzer',
    seated: null,
    view: answeringView({
      content: { kind: 'buzzer' },
      game: BARE_BUZZER_GAME,
      mode: BUZZER_MODE
    })
  },
  {
    name: 'buzzer buzzer, the floor taken',
    ready: '.taken-floor',
    seated: null,
    view: answeringView({
      activeBuzz: floorOf('p7'),
      content: { kind: 'buzzer' },
      game: BARE_BUZZER_GAME,
      mode: BUZZER_MODE,
      phase: 'buzzed'
    })
  },
  {
    name: 'quiz typed, the longest question',
    ready: '.answer-form.typed',
    seated: { currentContent: SEATED_QUIZ, ready: '.answer-form.typed' },
    view: quizScreen({ content: quizRound, mode: { kind: 'typed' } })
  },
  {
    name: 'quiz typed, the longest question after a miss',
    ready: '.answer-form.typed .missed',
    seated: {
      currentContent: SEATED_QUIZ,
      ready: '.answer-form.typed .missed'
    },
    view: {
      ...quizScreen({ content: quizRound, mode: { kind: 'typed' } }),
      yourVerdict: { isCorrect: false, kind: 'single' }
    }
  },
  ...[
    { content: FLAG_ROUND, rubric: 'flags' },
    { content: REBUS_ROUND, rubric: 'emoji rebus' },
    { content: CAPITAL_ROUND, rubric: 'capitals' },
    { content: SILHOUETTE_ROUND, rubric: 'silhouettes' },
    { content: FIGURE_ROUND, rubric: 'logic' },
    { content: PHOTO_ROUND, rubric: 'who is this' }
  ].map(({ content, rubric }) => ({
    name: `quiz choice, ${rubric}`,
    ready: '.answer-tile',
    seated: { currentContent: SEATED_QUIZ, ready: '.answer-tile' },
    view: quizScreen({ content })
  })),
  ...QUIZ_PICTURE_ROUNDS.map(({ content, rubric }) => ({
    name: `quiz typed, ${rubric}`,
    ready: '.answer-form.typed',
    seated: { currentContent: SEATED_QUIZ, ready: '.answer-form.typed' },
    view: quizScreen({ content, mode: { kind: 'typed' } })
  })),
  // _Au choix_ once the seat has taken the field: the four tiles' screen with
  // the field risen in their place, which is not the typed round's.
  ...QUIZ_PICTURE_ROUNDS.map(({ content, rubric }) => {
    const view = quizScreen({ content, mode: { kind: 'staked' } })

    return {
      name: `quiz staked cash, ${rubric}`,
      ready: '.staked-answer .answer-form.typed',
      seated: {
        currentContent: SEATED_QUIZ,
        ready: '.staked-answer .answer-form.typed'
      },
      view: {
        ...view,
        round: { ...view.round, stakes: [{ playerId: 'p1', stake: 'cash' }] }
      }
    }
  }),
  {
    name: 'quiz staked cash, the line sent',
    ready: '.staked-answer .sent-line',
    seated: {
      currentContent: SEATED_QUIZ,
      ready: '.staked-answer .sent-line'
    },
    view: cashSentScreen()
  },
  {
    name: 'reflex buzzer, the wait',
    ready: '.buzzer.armed',
    seated: { currentContent: { kind: 'reflex' }, ready: '.reflex-stage' },
    view: reflexScreen(SERVER_TIME + 60_000)
  },
  {
    name: 'reflex buzzer, after the flip',
    ready: '.reaction',
    seated: { currentContent: { kind: 'reflex' }, ready: '.reflex-stage' },
    view: reflexScreen(SERVER_TIME - 2_000)
  },
  {
    name: 'slate typed, the sheet being written',
    ready: '.slate-sheet',
    seated: null,
    view: slateScreen(() => 'open')
  },
  {
    name: 'slate typed, an item closed on the wall',
    ready: '.slate-sheet',
    seated: null,
    view: slateScreen((item) =>
      item < 2 ? 'marked' : item === 2 ? 'closed' : 'open'
    )
  },
  {
    name: 'slate typed, every item marked but the last',
    ready: '.slate-on-the-wall',
    seated: null,
    view: slateScreen((item) =>
      item < SLATE_SHEET_ITEMS - 1 ? 'marked' : 'closed'
    )
  },
  {
    name: 'atlas point',
    ready: '.world-map .controls',
    seated: {
      currentContent: { answer: null, kind: 'atlas' },
      ready: '.world-map .controls'
    },
    view: atlasPlaceScreen()
  },
  {
    name: 'challenge buzzer, the table playing',
    ready: '.player-round.notice',
    seated: null,
    view: answeringView({
      content: { kind: 'challenge', labels: LONGEST_CHALLENGE },
      game: { kind: 'challenge' },
      mode: BUZZER_MODE
    })
  },
  {
    name: 'inner clock buzzer, the countdown',
    ready: '.countdown',
    seated: {
      currentContent: { kind: 'innerclock' },
      ready: '.stage.counting-in'
    },
    view: innerclockScreen('countdown')
  },
  {
    name: 'inner clock buzzer, counting',
    ready: '.innerclock-press',
    seated: { currentContent: { kind: 'innerclock' }, ready: '.stage.solo' },
    view: innerclockScreen('playing')
  },
  ...[
    { puzzle: EQUATION, shape: 'equation' },
    { puzzle: NUMBER, shape: 'number' }
  ].flatMap(({ puzzle, shape }) => [
    {
      name: `matchsticks move, ${shape}`,
      ready: '.matchsticks-move',
      seated: {
        currentContent: { kind: 'matchsticks', solutions: null },
        ready: '.matchsticks-move'
      },
      view: matchsticksScreen({ mode: { kind: 'move' }, puzzle })
    },
    {
      name: `matchsticks buzzer, ${shape} said aloud`,
      ready: '.buzzer',
      seated: null,
      view: matchsticksScreen({ mode: BUZZER_MODE, puzzle })
    }
  ]),
  {
    name: 'matchsticks buzzer, the floor taken',
    ready: '.taken-floor',
    seated: null,
    view: matchsticksScreen({
      activeBuzz: floorOf('p7'),
      mode: BUZZER_MODE,
      phase: 'buzzed',
      puzzle: EQUATION
    })
  },
  {
    name: 'timeline order',
    ready: '.timeline-answer',
    seated: {
      currentContent: { datedEvents: null, kind: 'timeline' },
      ready: '.timeline-answer'
    },
    view: timelineScreen()
  },
  ...[3, 4, 9].map((answerCount) => ({
    name: `black square typed, ${answerCount} answers`,
    ready: '.black-square-answer',
    seated: {
      currentContent: SEATED_BLACK_SQUARE,
      ready: '.black-square-answer'
    },
    view: blackSquareScreen({ answerCount })
  })),
  ...(['you', 'another seat'] as const).map((keeper) => ({
    name: `black square spoken, ${keeper === 'you' ? 'the keeper' : 'a seat guessing'}`,
    ready: '.black-square-round',
    seated: { currentContent: SEATED_BLACK_SQUARE, ready: '.stage.playing' },
    view: blackSquareScreen({ answerCount: 9, keeper })
  })),
  ...[
    { moment: 'the sheet at ten categories', view: petitBacScreen({}) },
    {
      moment: 'the sheet after a stop',
      view: petitBacScreen({ stoppedBy: 'p7' })
    },
    { moment: 'the vote', view: petitBacScreen({ isVoting: true }) }
  ].map(({ moment, view }) => ({
    name: `petit bac typed, ${moment}`,
    ready: '.petit-bac-round',
    seated: { currentContent: SEATED_PETIT_BAC, ready: '.petit-bac-seat' },
    view
  })),
  ...[true, false].map((isShown) => ({
    name: `shades colour, ${isShown ? 'the colour shown' : 'the picker'}`,
    ready: isShown ? '.swatch-round' : '.swatch-answer',
    seated: {
      currentContent: { kind: 'swatch' },
      ready: isShown ? '.stage.playing' : '.swatch-answer'
    },
    view: swatchScreen({ isShown })
  })),
  {
    name: 'most likely vote',
    ready: '.most-likely-ballot',
    seated: {
      currentContent: { kind: 'mostlikely' },
      ready: '.most-likely-ballot'
    },
    view: mostLikelyScreen()
  },
  {
    name: 'le juste chiffre number',
    ready: '.estimate-answer',
    seated: {
      currentContent: { kind: 'estimate', value: null },
      ready: '.estimate-answer'
    },
    view: estimateScreen()
  },
  {
    name: "le juste chiffre, a country's outline",
    ready: '.estimate-answer',
    seated: {
      currentContent: { kind: 'estimate', value: null },
      ready: '.estimate-answer'
    },
    view: picturedEstimateScreen()
  },
  {
    name: "le juste chiffre, a tower's photograph",
    ready: '.estimate-answer',
    seated: {
      currentContent: { kind: 'estimate', value: null },
      ready: '.estimate-answer'
    },
    view: photographedEstimateScreen()
  },
  {
    name: 'le juste chiffre, a number of our own',
    ready: '.estimate-answer',
    seated: {
      currentContent: { kind: 'estimate', value: null },
      ready: '.estimate-answer'
    },
    view: ownEstimateScreen()
  },
  {
    name: 'plus ou moins pairs',
    ready: '.higher-lower-answer',
    seated: {
      currentContent: { kind: 'higherlower', valuedPairs: null },
      ready: '.higher-lower-answer'
    },
    view: higherLowerScreen()
  },
  {
    name: 'plus ou moins, two photographs',
    ready: '.higher-lower-answer .estimate-photo[data-loaded]',
    // The seated console's tiles are too short for a face, and drop it.
    seated: {
      currentContent: { kind: 'higherlower', valuedPairs: null },
      ready: '.higher-lower-answer .answer-tile'
    },
    view: photographedHigherLowerScreen()
  },
  {
    name: 'five clues choice, the last clue',
    ready: '.five-clues-seat .answer-tile',
    seated: { currentContent: SEATED_FIVE_CLUES, ready: '.answer-tile' },
    view: fiveCluesScreen({ mode: 'choice' })
  },
  ...(['fr', 'en', 'pt'] as const).map((locale) => ({
    locale,
    name: `five clues choice, the longest names in ${locale}`,
    ready: '.five-clues-seat .answer-tile',
    seated: { currentContent: SEATED_FIVE_CLUES, ready: '.answer-tile' },
    view: fiveCluesScreen({ dealt: LONGEST_FILM_SET, mode: 'choice' })
  })),
  {
    name: 'five clues typed, the last clue',
    ready: '.five-clues-guess',
    seated: { currentContent: SEATED_FIVE_CLUES, ready: '.five-clues-guess' },
    view: fiveCluesScreen({ mode: 'typed' })
  },
  {
    name: 'five clues typed, held after a guess on the last clue',
    ready: '.five-clues-seat .fold[data-open] .standing',
    seated: {
      currentContent: SEATED_FIVE_CLUES,
      ready: '.five-clues-seat .fold[data-open] .standing'
    },
    view: fiveCluesScreen({
      mode: 'typed',
      yourStanding: {
        guessedOnClue: FIVE_CLUES_LADDER.length - 1,
        status: 'racing'
      }
    })
  },
  {
    name: 'five clues buzzer, locked out on the last clue',
    ready: '.buzzer-area .five-clues-ladder',
    seated: null,
    view: fiveCluesLockedScreen()
  }
]

/** The short side a press is reported under: Apple's and WCAG's touch target. */
const TOUCH_TARGET_PX = 44

type AnsweringOverflow = {
  /** Every word drawn under the floor, by the element that sets it. */
  belowTheFloor: string[]
  /** Every press drawn under another piece at its centre. */
  covered: string[]
  /** What reaches furthest past the viewport, outside a box made to scroll. */
  furthest: string | null
  /** Every press not wholly on screen: past the viewport, or cut by a box around it. */
  hidden: string[]
  /** Every press whose short side is under the touch target — reported, never asserted. */
  narrow: string[]
  page: number
  /** Every box that scrolls on its own — reported, never asserted: a press it hides is `hidden`. */
  scrolling: string[]
  /** Every piece of text whose words run past its own box. */
  spills: string[]
  /** Every painted box — a card, a tile, a field — whose contents run past it. */
  spilledCards: string[]
  /** Every word or round clock the corner menu is drawn over. */
  underTheMenu: string[]
}

const measureAnswering = ({
  floorPx,
  touchTargetPx
}: {
  floorPx: number
  touchTargetPx: number
}): AnsweringOverflow => {
  const root = document.scrollingElement ?? document.documentElement
  const nameOf = (element: Element): string => {
    const classes = String(element.className).trim().split(/\s+/).join('.')

    return `${element.tagName.toLowerCase()}${classes === '' ? '' : `.${classes}`}`
  }
  const textOf = (element: Element): string =>
    (element.textContent ?? '').trim().replaceAll(/\s+/g, ' ').slice(0, 32)
  const isClipping = (element: Element): boolean => {
    const { overflowX, overflowY } = getComputedStyle(element)

    return overflowX !== 'visible' || overflowY !== 'visible'
  }
  // A label for assistive technology is a one-pixel box that clips its words.
  const isScreenReaderOnly = (element: Element): boolean => {
    for (
      let piece: Element | null = element;
      piece !== null && piece !== document.body;
      piece = piece.parentElement
    ) {
      const { height, width } = piece.getBoundingClientRect()

      if (Math.min(height, width) <= 1 && isClipping(piece)) {
        return true
      }
    }

    return false
  }
  // The host's side panel and the menu scroll inside their own box by design,
  // and the skip link waits above the viewport for a keyboard.
  const isOffstage = (element: Element): boolean =>
    element.closest('.panel-screen, [role=dialog], [role=menu], .skip-link') !==
    null
  const shown = [...document.body.querySelectorAll<HTMLElement>('*')].filter(
    (element) =>
      element.checkVisibility({ visibilityProperty: true }) &&
      !isOffstage(element) &&
      !isScreenReaderOnly(element)
  )
  const isScrolling = (element: Element): boolean => {
    const { overflowX, overflowY } = getComputedStyle(element)

    return [overflowX, overflowY].some(
      (overflow) => overflow === 'auto' || overflow === 'scroll'
    )
  }
  const scrollingAncestorOf = (element: Element): Element | null => {
    for (
      let ancestor = element.parentElement;
      ancestor !== null && ancestor !== document.body;
      ancestor = ancestor.parentElement
    ) {
      if (isScrolling(ancestor)) {
        return ancestor
      }
    }

    return null
  }
  const visibleBoxOf = (element: Element) => {
    const box = element.getBoundingClientRect()
    let { bottom, left, right, top } = box

    for (
      let ancestor = element.parentElement;
      ancestor !== null;
      ancestor = ancestor.parentElement
    ) {
      if (isClipping(ancestor)) {
        const clip = ancestor.getBoundingClientRect()

        top = Math.max(top, clip.top)
        left = Math.max(left, clip.left)
        bottom = Math.min(bottom, clip.bottom)
        right = Math.min(right, clip.right)
      }
    }

    return {
      bottom: Math.min(bottom, innerHeight),
      left: Math.max(left, 0),
      right: Math.min(right, innerWidth),
      top: Math.max(top, 0)
    }
  }
  // Petit Bac's sheet and its vote are the lists allowed to scroll inside
  // their own box (`screen-roles`): a press in one is in reach while the box
  // itself is wholly on screen.
  const reachOf = (press: Element): Element =>
    press.closest('.petit-bac-sheet .lines, .petit-bac-vote .rows') ?? press
  const hasOwnText = (element: Element): boolean =>
    [...element.childNodes].some(
      (node) =>
        node.nodeType === Node.TEXT_NODE &&
        (node.textContent ?? '').trim() !== ''
    )
  const texts = shown.filter(hasOwnText)
  const menu = document
    .querySelector('.app-menu .corner')
    ?.getBoundingClientRect()
  const isUnderTheMenu = (box: DOMRect): boolean =>
    menu !== undefined &&
    box.width > 1 &&
    box.height > 1 &&
    box.left < menu.right - 1 &&
    box.right > menu.left + 1 &&
    box.top < menu.bottom - 1 &&
    box.bottom > menu.top + 1
  // A line's box runs the width of its column; its words are what the menu
  // must clear, so each text node is measured by the ink it lays out.
  const hasWordsUnderTheMenu = (element: Element): boolean =>
    [...element.childNodes].some((node) => {
      if (node.nodeType !== Node.TEXT_NODE) {
        return false
      }

      const range = document.createRange()
      range.selectNodeContents(node)

      return [...range.getClientRects()].some(isUnderTheMenu)
    })

  const furthest = shown
    .filter((element) => scrollingAncestorOf(element) === null)
    .map((element) => {
      const box = element.getBoundingClientRect()

      return {
        element,
        past: Math.max(
          box.bottom - innerHeight,
          box.right - innerWidth,
          -box.top,
          -box.left
        )
      }
    })
    .filter(({ element, past }) => {
      const box = element.getBoundingClientRect()

      return past > 0.5 && box.width > 1 && box.height > 1
    })
    .toSorted((a, b) => b.past - a.past)[0]

  const presses = shown.filter(
    (element) =>
      element.matches(
        'button, input:not([type=hidden]), textarea, select, a[href], [role=button], [role=radio], [role=checkbox], [role=switch], [role=slider], [role=tab], [role=option], [role=gridcell], [role=spinbutton]'
      ) &&
      element.getBoundingClientRect().width > 2 &&
      element.getBoundingClientRect().height > 2
  )
  const pressName = (press: Element): string => {
    const box = press.getBoundingClientRect()
    const label =
      press.getAttribute('aria-label') ?? (textOf(press) || nameOf(press))

    return `${nameOf(press)} "${label}" ${Math.round(box.width)}×${Math.round(box.height)}`
  }

  // A board's thumb reach is a `::before` past its drawing by design: it
  // paints nothing, so a card holding one is measured without it.
  const withoutReach = document.createElement('style')

  withoutReach.textContent = '.matchstick-board::before { inset: 0 }'
  document.head.append(withoutReach)

  const spilledCards = shown
    .filter((element) => {
      const style = getComputedStyle(element)
      const isPainted =
        style.backgroundImage !== 'none' ||
        style.backgroundColor !== 'rgba(0, 0, 0, 0)'
      const slack = Math.max(4, 0.25 * Number.parseFloat(style.fontSize))
      const { down, right } = window.contentsPast(element)

      // The lit light's hit area is a `::before` over the half of each gap
      // around it: it reaches past the cell by design and paints nothing.
      return (
        isPainted &&
        !element.matches('.lights-cell') &&
        !isScrolling(element) &&
        element.getBoundingClientRect().height < innerHeight &&
        (element.textContent ?? '').trim() !== '' &&
        ((element.scrollHeight > element.clientHeight + slack &&
          down > slack) ||
          (element.scrollWidth > element.clientWidth + slack && right > slack))
      )
    })
    .map(
      (element) =>
        `${nameOf(element)} "${textOf(element)}" ${element.scrollWidth}/${element.clientWidth}×${element.scrollHeight}/${element.clientHeight}`
    )

  withoutReach.remove()

  return {
    belowTheFloor: [
      ...new Set(
        texts
          .filter(
            (element) =>
              // The console's tab bar sets its labels under the glyphs, by design.
              element.closest('.panel-tabs') === null &&
              Number.parseFloat(getComputedStyle(element).fontSize) < floorPx
          )
          .map(
            (element) =>
              `${nameOf(element)} ${Number.parseFloat(getComputedStyle(element).fontSize).toFixed(1)}px "${textOf(element)}"`
          )
      )
    ],
    covered: presses
      .filter((press) => {
        const box = visibleBoxOf(press)

        if (box.right - box.left < 1 || box.bottom - box.top < 1) {
          return false
        }

        const hit = document.elementFromPoint(
          (box.left + box.right) / 2,
          (box.top + box.bottom) / 2
        )

        return (
          hit !== null &&
          !press.contains(hit) &&
          !hit.contains(press) &&
          (press.closest('label') === null ||
            hit.closest('label') !== press.closest('label'))
        )
      })
      .map((press) => {
        const box = visibleBoxOf(press)
        const hit = document.elementFromPoint(
          (box.left + box.right) / 2,
          (box.top + box.bottom) / 2
        )

        return `${pressName(press)} under ${hit === null ? 'nothing' : nameOf(hit)}`
      }),
    furthest:
      furthest === undefined
        ? null
        : `${nameOf(furthest.element)} "${textOf(furthest.element)}" ${Math.round(furthest.past)}px past`,
    hidden: presses
      .filter((press) => {
        const box = reachOf(press).getBoundingClientRect()
        const visible = visibleBoxOf(reachOf(press))

        return (
          visible.top > box.top + 1 ||
          visible.left > box.left + 1 ||
          visible.bottom < box.bottom - 1 ||
          visible.right < box.right - 1
        )
      })
      .map((press) => {
        const box = reachOf(press).getBoundingClientRect()
        const visible = visibleBoxOf(reachOf(press))
        const shownHeight = Math.max(0, visible.bottom - visible.top)
        const shownWidth = Math.max(0, visible.right - visible.left)

        return `${pressName(press)} shown ${Math.round(shownWidth)}×${Math.round(shownHeight)} at ${Math.round(box.left)},${Math.round(box.top)}`
      }),
    narrow: presses
      .filter((press) => {
        const box = press.getBoundingClientRect()

        return Math.min(box.width, box.height) < touchTargetPx
      })
      .map(pressName),
    page: Math.max(
      root.scrollHeight - innerHeight,
      root.scrollWidth - innerWidth,
      0
    ),
    scrolling: shown
      .filter(
        (element) =>
          isScrolling(element) &&
          (element.scrollHeight > element.clientHeight + 1 ||
            element.scrollWidth > element.clientWidth + 1)
      )
      .map(
        (element) =>
          `${nameOf(element)} ${element.scrollWidth - element.clientWidth}×${element.scrollHeight - element.clientHeight}px`
      ),
    spilledCards,
    spills: texts
      .filter((element) => {
        const style = getComputedStyle(element)

        if (style.display === 'inline' || style.display === 'contents') {
          return false
        }

        // 24 twenty-character names at 14px outrun a phone's height: a seat's
        // name is cut once it fills every line its row holds, by design.
        if (
          element.matches('.most-likely-ballot .seat-tile .nickname') &&
          Math.round(
            element.clientHeight / Number.parseFloat(style.lineHeight)
          ) >= Number(style.webkitLineClamp)
        ) {
          return false
        }

        // A clue already read gives way to the answers on a short phone.
        if (
          element.matches(".rung[data-state='past'] .five-clues-clue") &&
          style.webkitLineClamp !== 'none'
        ) {
          return false
        }

        const em = Number.parseFloat(style.fontSize)
        const slack = Math.max(1, 0.05 * em)
        // Firefox counts the face's whole descent, a tenth of an em under a
        // tight line and past any descender's ink.
        const slackDown = Math.max(1, 0.12 * em)
        // Clipped across only, ink past the line box is drawn, never cut.
        const isCutDown = style.overflowY !== 'visible'

        return (
          element.scrollWidth > element.clientWidth + slack ||
          (isCutDown && element.scrollHeight > element.clientHeight + slackDown)
        )
      })
      .map(
        (element) =>
          `${nameOf(element)} "${textOf(element)}" ${element.scrollWidth}/${element.clientWidth}×${element.scrollHeight}/${element.clientHeight}`
      ),
    underTheMenu: shown
      .filter(
        (element) =>
          element.closest('.app-menu') === null &&
          (element.matches('.round-progress')
            ? isUnderTheMenu(element.getBoundingClientRect())
            : hasWordsUnderTheMenu(element))
      )
      .map((element) => `${nameOf(element)} "${textOf(element)}"`)
  }
}

const ANSWERING_ROLES = [
  { path: `/play/${ROOM_CODE}`, role: 'player' },
  { path: `/host/${ROOM_CODE}`, role: 'seated host' }
] as const

for (const screen of ANSWERING_SCREENS) {
  for (const { path, role } of ANSWERING_ROLES) {
    const seated = screen.seated

    if (role === 'seated host' && seated === null) {
      continue
    }

    test(`[layout] ${role}, ${screen.name}: never scrolls on a phone`, async ({
      page
    }) => {
      await serveRoom({
        page,
        view:
          seated === null || role === 'player'
            ? screen.view
            : seatedOn({
                currentContent: seated.currentContent,
                view: screen.view
              })
      })
      await page.addInitScript((locale) => {
        localStorage.setItem('melee:locale', locale)
        localStorage.setItem('melee:volume', '0')
      }, screen.locale ?? 'fr')
      await page.setViewportSize({ height: 844, width: 390 })
      await page.goto(path)
      await expect(
        page
          .locator(
            role === 'player' || seated === null ? screen.ready : seated.ready
          )
          .first()
      ).toBeVisible()

      const faults: string[] = []

      for (const [width, height] of PHONE_VIEWPORTS) {
        await resizeTo({ height, page, width })

        const { narrow, scrolling, ...overflow } = await page.evaluate(
          measureAnswering,
          {
            floorPx: FLOOR_PX,
            touchTargetPx: TOUCH_TARGET_PX
          }
        )

        if (narrow.length > 0 || scrolling.length > 0) {
          test.info().annotations.push({
            description: JSON.stringify({ narrow, scrolling }),
            type: `${width}×${height}`
          })
        }

        if (
          overflow.belowTheFloor.length > 0 ||
          overflow.covered.length > 0 ||
          overflow.furthest !== null ||
          overflow.hidden.length > 0 ||
          overflow.page > 0 ||
          overflow.spilledCards.length > 0 ||
          overflow.spills.length > 0 ||
          overflow.underTheMenu.length > 0
        ) {
          faults.push(`${width}×${height} ${JSON.stringify(overflow)}`)
        }
      }

      expect(faults).toEqual([])
    })
  }
}

/**
 * A Five clues round of the full table on the screens the room reads: the
 * console's `currentContent` carries the country in a buzzer round alone,
 * and the wall's schema strips it.
 */
const LIGHTS_ROOM_SCREENS = [
  {
    name: 'the race',
    ready: '.lights-race .lane',
    view: lightsRoomView('playing')
  },
  {
    name: 'the ranking',
    ready: '.lights-race[data-ranked] .lane',
    view: lightsRoomView('revealed')
  }
]

/**
 * The race's lanes past the box they are laid in. The console's standings
 * beside its ranking scroll inside their own box past fourteen seats, which
 * `measureReveal` reads as a spill, so the console is held to the lanes alone.
 * A resize that sets a transition running is read at its first frame, where a
 * bar easing from the wider layout it left spills the most.
 */
const lightsLanesSpilling = (): string[] => {
  for (const animation of document.getAnimations()) {
    if (animation instanceof CSSTransition) {
      animation.currentTime = 0
    }
  }

  return [...document.querySelectorAll<HTMLElement>('.lights-race .lane')]
    .filter((lane) => {
      const race = lane.closest('.lights-race')?.getBoundingClientRect()

      return (
        race === undefined ||
        lane.getBoundingClientRect().bottom > race.bottom + 0.5 ||
        lane.scrollWidth > lane.clientWidth + 1
      )
    })
    .map((lane) => lane.textContent?.slice(0, 24) ?? '')
}

const LIGHTS_ROOM_ROLES = [
  { path: `/wall/${ROOM_CODE}`, role: 'wall', viewports: WALL_VIEWPORTS },
  { path: `/host/${ROOM_CODE}`, role: 'room', viewports: ROOM_VIEWPORTS }
] as const

for (const role of LIGHTS_ROOM_ROLES) {
  for (const screen of LIGHTS_ROOM_SCREENS) {
    test(`[layout] ${role.role}, lights, ${screen.name} of a full table: nothing scrolls, from 720p to 4K`, async ({
      page
    }) => {
      await serveRoom({
        page,
        view:
          role.role === 'wall'
            ? { ...screen.view, wallCount: 1, wallNumber: 1 }
            : screen.view
      })
      await page.addInitScript(() => {
        localStorage.setItem('melee:locale', 'fr')
        localStorage.setItem('melee:volume', '0')
      })
      await page.setViewportSize({ height: 1080, width: 1920 })
      await page.goto(role.path)
      await expect(page.locator(screen.ready).first()).toBeVisible()

      const faults: string[] = []

      for (const [width, height] of role.viewports) {
        await resizeTo({ height, page, width })

        const overflow = await page.evaluate(measureReveal)
        const lanes = await page.evaluate(lightsLanesSpilling)
        const isFaulty =
          role.role === 'wall'
            ? overflow.furthest !== null ||
              overflow.page > 0 ||
              overflow.spills.length > 0
            : overflow.page > 0 || lanes.length > 0

        if (isFaulty) {
          faults.push(
            `${width}×${height} ${JSON.stringify({ ...overflow, lanes })}`
          )
        }
      }

      expect(faults).toEqual([])
    })
  }
}

test('[layout] wall, lights, the ranking of a two-game line-up: the game is named once, at the head', async ({
  page
}) => {
  const view = lightsRoomView('revealed')

  await serveRoom({
    page,
    view: {
      ...view,
      settings: {
        ...view.settings,
        lineUp: [LIGHTS_GAME, { kind: 'reflex' }]
      },
      wallCount: 1,
      wallNumber: 1
    }
  })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 1080, width: 1920 })
  await page.goto(`/wall/${ROOM_CODE}`)
  await expect(
    page.locator('.lights-race[data-ranked] .lane').first()
  ).toBeVisible()

  await expect(page.locator('header .round-game')).toHaveText('Lumières')
  await expect(page.locator('.reveal-panel .this-round-heading')).toHaveText(
    /^Cette manche/
  )
})

test('[layout] lights, the ranking: a lane that pressed no trap says nothing, one that did says how many', async ({
  page
}) => {
  await serveRoom({ page, view: lightsRoomView('revealed') })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 1080, width: 1920 })
  await page.goto(`/host/${ROOM_CODE}`)
  await expect(
    page.locator('.lights-race[data-ranked] .lane').first()
  ).toBeVisible()

  // `lightsContent` puts `seat % 5` traps on each seat, best first.
  const traps = await page
    .locator('.lights-race[data-ranked] .lane .traps')
    .evaluateAll((cells) => cells.map((cell) => cell.textContent))

  expect(traps.slice(0, 5)).toEqual([
    '',
    '1 piège',
    '2 pièges',
    '3 pièges',
    '4 pièges'
  ])
})

test('[layout] player, lights: the board grows to a 412px phone and every wider screen keeps that square', async ({
  page
}) => {
  await serveRoom({ page, view: lightsScreen() })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 640, width: 360 })
  await page.goto(`/play/${ROOM_CODE}`)
  await expect(page.locator('.lights-tray')).toBeVisible()

  const trayWidth = () =>
    page
      .locator('.lights-tray')
      .evaluate((tray) => tray.getBoundingClientRect().width)
  const cellWidth = () =>
    page
      .locator('.lights-cell')
      .first()
      .evaluate((button) => button.getBoundingClientRect().width)

  expect(await cellWidth()).toBeGreaterThanOrEqual(94)

  await resizeTo({ height: 915, page, width: 412 })

  const phone = await trayWidth()

  expect(await cellWidth()).toBeGreaterThanOrEqual(109)

  await resizeTo({ height: 932, page, width: 430 })

  expect(await trayWidth()).toBe(phone)
})

test('[layout] player, think alike: the field is one line tall, empty and with a word in it', async ({
  page
}) => {
  await serveRoom({ page, view: thinkAlikeScreen() })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 844, width: 390 })
  await page.goto(`/play/${ROOM_CODE}`)

  const field = page.locator('.think-alike-answer textarea')

  await expect(field).toBeVisible()

  // The lines the field's box holds, past its padding: one, or the word
  // sits at the top of a taller box.
  const linesHeld = () =>
    field.evaluate((textarea) => {
      const style = getComputedStyle(textarea)
      const inner =
        textarea.clientHeight -
        Number.parseFloat(style.paddingTop) -
        Number.parseFloat(style.paddingBottom)

      return inner / Number.parseFloat(style.lineHeight)
    })

  expect(await linesHeld()).toBeLessThan(1.1)
  await field.fill('fraise')
  expect(await linesHeld()).toBeLessThan(1.1)
})

/** An inner clock round on a screen with no seat: no press, only the target and the word. */
const innerclockRoomView = () => {
  const view = consoleView(LONGEST_PROMPT)

  return {
    ...view,
    currentContent: { kind: 'innerclock' },
    phase: 'playing',
    round: {
      ...view.round,
      answers: [],
      awards: [],
      content: {
        hasPressed: false,
        kind: 'innerclock',
        revealedPresses: null,
        targetSeconds: 180
      },
      openedWithPlayerIds: view.players.map(({ id }) => id)
    },
    settings: {
      ...view.settings,
      game: { kind: 'innerclock' },
      lineUp: [{ kind: 'innerclock' }],
      lineUpAt: 0,
      mode: BUZZER_MODE
    }
  }
}

/** The word's centre off the target card's, and whether it sits under the card. */
const innerclockBalance = () => {
  const card = document.querySelector('.count-prompt')?.getBoundingClientRect()
  const word = document
    .querySelector('.innerclock-stage .go')
    ?.getBoundingClientRect()

  return card === undefined || word === undefined
    ? null
    : {
        isUnder: word.top >= card.bottom,
        offCentre: Math.abs(
          word.left + word.width / 2 - (card.left + card.width / 2)
        )
      }
}

const INNERCLOCK_ROOM_ROLES = [
  { path: `/wall/${ROOM_CODE}`, role: 'wall', viewports: WALL_VIEWPORTS },
  { path: `/host/${ROOM_CODE}`, role: 'room', viewports: ROOM_VIEWPORTS }
] as const

for (const role of INNERCLOCK_ROOM_ROLES) {
  test(`[layout] ${role.role}, inner clock, counting with no seat: the word under the target, nothing scrolls`, async ({
    page
  }) => {
    const view = innerclockRoomView()

    await serveRoom({
      page,
      view:
        role.role === 'wall' ? { ...view, wallCount: 1, wallNumber: 1 } : view
    })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
      localStorage.setItem('melee:volume', '0')
    })
    await page.setViewportSize({ height: 1080, width: 1920 })
    await page.goto(role.path)
    await expect(page.locator('.innerclock-stage .go')).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of role.viewports) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measureReveal)
      const balance = await page.evaluate(innerclockBalance)

      if (
        overflow.furthest !== null ||
        overflow.page > 0 ||
        overflow.spills.length > 0 ||
        balance === null ||
        !balance.isUnder ||
        balance.offCentre > 1
      ) {
        faults.push(
          `${width}×${height} ${JSON.stringify({ ...overflow, balance })}`
        )
      }
    }

    expect(faults).toEqual([])
  })
}

const fiveCluesRoomView = ({
  activeBuzz = null,
  content,
  mode,
  phase
}: {
  activeBuzz?: object | null
  content: object
  mode: object
  phase: 'buzzed' | 'playing' | 'revealed'
}) => {
  const view = consoleView(LONGEST_PROMPT)

  return {
    ...view,
    currentContent: {
      answer: phase === 'buzzed' ? FIVE_CLUES_ANSWER : null,
      kind: 'fiveclues'
    },
    phase,
    players: fullTable,
    round: {
      ...view.round,
      activeBuzz,
      answers: [],
      content,
      lockedOutPlayerIds: phase === 'buzzed' ? ['p6', 'p12'] : [],
      openedWithPlayerIds: fullTable.map(({ id }) => id)
    },
    settings: {
      ...view.settings,
      game: FIVE_CLUES_GAME,
      lineUp: [FIVE_CLUES_GAME],
      lineUpAt: 0,
      mode
    },
    wallCount: 1,
    wallNumber: 1
  }
}

const fiveCluesClimbingView = () =>
  fiveCluesRoomView({
    content: {
      ...fiveCluesContent({ mode: 'choice', players: fullTable }),
      yourStanding: null
    },
    mode: { kind: 'choice' },
    phase: 'playing'
  })

const fiveCluesFloorView = () =>
  fiveCluesRoomView({
    activeBuzz: floorOf('p7'),
    content: {
      ...fiveCluesContent({ mode: 'buzzer', players: fullTable }),
      nextClueAt: null,
      yourStanding: null
    },
    mode: BUZZER_MODE,
    phase: 'buzzed'
  })

/** Every seat found, spread over the five rungs, each paid its rung's share and a clock. */
const fiveCluesRevealView = () => {
  const rungOf = (seat: number) => seat % FIVE_CLUES_LADDER.length
  const finders = fullTable
    .map((player, seat) => ({ player, rung: rungOf(seat) }))
    .toSorted((one, other) => one.rung - other.rung)
  const view = fiveCluesRoomView({
    content: {
      ...fiveCluesContent({ mode: 'choice', players: fullTable }),
      answer: FIVE_CLUES_ANSWER,
      nextClueAt: null,
      standings: fullTable.map(({ id }, seat) => ({
        clueIndex: rungOf(seat),
        playerId: id,
        status: 'found'
      })),
      yourStanding: null
    },
    mode: { kind: 'choice' },
    phase: 'revealed'
  })

  return {
    ...view,
    round: {
      ...view.round,
      advancesAt: SERVER_TIME + 20_000,
      awards: finders.map(({ player, rung }, order) => ({
        isPerfect: rung === 0,
        isUnsent: false,
        playerId: player.id,
        points: (90 - rung * 18) * 1_000,
        scoredAfterMs: null,
        speedBonus: (24 - order) * 400,
        verdict: { isCorrect: true, kind: 'single' }
      })),
      countdownMs: 3_000,
      isFinal: false,
      isFlaggedForReview: false,
      isReadyHold: false,
      revealedAnswers: fullTable.map(({ id }) => ({
        atServerTime: SERVER_TIME - 1_000,
        isCorrect: true,
        playerId: id,
        said: '1'
      }))
    },
    settings: { ...view.settings, autoAdvanceMs: 25_000 }
  }
}

/** Every rung, finder and crowd drawn past the viewport, every rung of the climb or the reveal drawn past its ladder, and every clue its rung cuts. */
const fiveCluesStrays = (): string[] => {
  const pieces = [
    ...document.querySelectorAll<HTMLElement>(
      '.five-clues-ladder .rung, .five-clues-ladder .finder, .five-clues-ladder .crowd, .five-clues-summit'
    )
  ].filter((element) => element.checkVisibility({ visibilityProperty: true }))
  const nameOf = (element: Element) =>
    `${element.tagName.toLowerCase()}.${String(element.className).trim().split(/\s+/).join('.')}`

  return [
    ...pieces
      .filter((element) => {
        const box = element.getBoundingClientRect()

        return (
          box.width > 0 &&
          (box.bottom > innerHeight + 0.5 ||
            box.right > innerWidth + 0.5 ||
            box.top < -0.5 ||
            box.left < -0.5)
        )
      })
      .map((element) => `${nameOf(element)} past the viewport`),
    ...[
      ...document.querySelectorAll<HTMLElement>(
        '.five-clues-ladder:is([data-size="wall"], [data-size="reveal"])'
      )
    ]
      .filter((ladder) => ladder.checkVisibility({ visibilityProperty: true }))
      .flatMap((ladder) => {
        const bounds = ladder.getBoundingClientRect()

        return [...ladder.querySelectorAll<HTMLElement>(':scope > .rung')]
          .map((rung) => rung.getBoundingClientRect())
          .filter(
            (box) =>
              box.top < bounds.top - 0.5 || box.bottom > bounds.bottom + 0.5
          )
          .map((box) => `li.rung at ${Math.round(box.top)} past its ladder`)
      }),
    ...[...document.querySelectorAll<HTMLElement>('.five-clues-ladder .clue')]
      .filter((clue) => clue.scrollHeight > clue.clientHeight + 2)
      .map((clue) => `${nameOf(clue)} "${clue.textContent?.slice(0, 24)}" cut`)
  ]
}

const FIVE_CLUES_WALL_SCREENS = [
  {
    name: 'the climb on its last clue',
    ready: '.five-clues-climb',
    view: fiveCluesClimbingView
  },
  {
    name: 'the climb under the floor',
    ready: '.verdict-panel .five-clues-climb',
    view: fiveCluesFloorView
  },
  {
    name: 'the reveal with every seat found',
    ready: '.reveal-panel .five-clues-reveal',
    view: fiveCluesRevealView
  }
]

for (const screen of FIVE_CLUES_WALL_SCREENS) {
  test(`[layout] wall, five clues, ${screen.name} of a full table: nothing scrolls, from 720p to 4K`, async ({
    page
  }) => {
    const { currentContent: _, ...view } = screen.view()

    await serveRoom({
      page,
      view: { ...view, currentContent: { kind: 'fiveclues' } }
    })
    await page.addInitScript(() => {
      localStorage.setItem('melee:locale', 'fr')
      localStorage.setItem('melee:volume', '0')
    })
    await page.setViewportSize({ height: 1080, width: 1920 })
    await page.goto(`/wall/${ROOM_CODE}`)
    await expect(page.locator(screen.ready).first()).toBeVisible()

    const faults: string[] = []

    for (const [width, height] of WALL_VIEWPORTS) {
      await resizeTo({ height, page, width })

      const overflow = await page.evaluate(measureReveal)
      const scrolling = await page.evaluate(scrollingBoxes)
      const strays = await page.evaluate(fiveCluesStrays)
      const broken = await page.evaluate(brokenWords)

      if (
        overflow.furthest !== null ||
        overflow.page > 0 ||
        overflow.spills.length > 0 ||
        scrolling.length > 0 ||
        strays.length > 0 ||
        broken.length > 0
      ) {
        faults.push(
          `${width}×${height} ${JSON.stringify({ ...overflow, broken, scrolling, strays })}`
        )
      }
    }

    expect(faults).toEqual([])
  })
}

test('[layout] room, five clues, the floor judged with no wall: the stage never scrolls', async ({
  page
}) => {
  const { wallNumber: _, ...view } = fiveCluesFloorView()

  await serveRoom({
    page,
    view: { ...view, isWallConnected: false, wallCount: 0 }
  })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    localStorage.setItem('melee:volume', '0')
  })
  await page.setViewportSize({ height: 720, width: 1280 })
  await page.goto(`/host/${ROOM_CODE}`)
  await expect(page.locator('.verdict-panel .choice').first()).toBeVisible()

  const faults: string[] = []

  for (const [width, height] of ROOM_VIEWPORTS) {
    await resizeTo({ height, page, width })

    const overflow = await page.evaluate(measureReveal)
    const strays = await page.evaluate(fiveCluesStrays)

    if (overflow.furthest !== null || overflow.page > 0 || strays.length > 0) {
      faults.push(
        `${width}×${height} ${JSON.stringify({ ...overflow, strays })}`
      )
    }
  }

  expect(faults).toEqual([])
})

/**
 * A phone with its keyboard up: the shape the screen keeps above it. At
 * 390×300 an upright phone is wider than 13 to 10 and still no screen lying
 * down.
 */
const KEYBOARD_UP_VIEWPORTS = [
  [320, 284],
  [360, 320],
  [360, 400],
  [390, 300],
  [390, 422],
  [390, 450]
] as const

/**
 * The narrowest a field is usable at: a population's digits, where a field
 * squeezed beside a column lying down showed a word's first three letters.
 */
const FIELD_MIN_WIDTH_PX = 96

const KEYBOARD_SCREENS = [
  {
    /** The field the keyboard rose for. */
    field: '.black-square-answer input',
    /** What must stay wholly in view above the keyboard, the field included. */
    inView: [
      '.black-square-theme',
      '.black-square-answer input',
      '.black-square-answer button[type=submit]'
    ],
    name: 'black square typed, 9 answers'
  },
  {
    field: '.slate-sheet .writing input',
    inView: [
      '.slate-sheet .writing .label',
      '.slate-sheet .writing input',
      '.slate-sheet .stepper button'
    ],
    name: 'slate typed, an item closed on the wall'
  },
  {
    // A line low on the sheet, which the list scrolls to inside its card.
    field: '.petit-bac-sheet .line:nth-child(8) input',
    inView: [
      '.petit-bac-sheet .letter-piece',
      '.petit-bac-sheet .line:nth-child(8) label',
      '.petit-bac-sheet .line:nth-child(8) input',
      '.petit-bac-sheet .stop .button'
    ],
    name: 'petit bac typed, the sheet at ten categories'
  },
  ...[
    { inView: '.round-card', name: 'blind test typed' },
    { inView: '.round-card', name: 'blind test typed, one half banked' },
    { inView: '.round-card .prompt', name: 'quiz typed, the longest question' },
    {
      inView: '.round-card .prompt',
      name: 'quiz typed, the longest question after a miss'
    },
    // Every piece of the card whole, its subject and its picture too: a
    // figure held at its full height pushed the subject off the top.
    ...QUIZ_PICTURE_ROUNDS.flatMap(({ rubric }) => [
      {
        inView: '.round-card .asked-question > *',
        name: `quiz typed, ${rubric}`
      },
      {
        inView: '.asked-question > *',
        name: `quiz staked cash, ${rubric}`
      }
    ])
  ].map(({ inView, name }) => ({
    field: '.answer-form.typed input',
    inView: [
      inView,
      '.answer-form.typed input',
      '.answer-form.typed button[type=submit]'
    ],
    name
  })),
  {
    field: '.estimate-answer input',
    inView: [
      '.round-card .estimate-question',
      '.estimate-answer input',
      '.estimate-answer button[type=submit]'
    ],
    name: 'le juste chiffre number'
  },
  {
    field: '.estimate-answer input',
    inView: [
      '.round-card .estimate-question',
      '.estimate-answer input',
      '.estimate-answer button[type=submit]'
    ],
    name: "le juste chiffre, a country's outline"
  },
  {
    field: '.estimate-answer input',
    inView: [
      '.round-card .estimate-question',
      '.estimate-answer input',
      '.estimate-answer button[type=submit]'
    ],
    name: "le juste chiffre, a tower's photograph"
  }
]

const measureKeyboardUp = ({
  fieldMinWidthPx,
  inView
}: {
  fieldMinWidthPx: number
  inView: string[]
}) => {
  const root = document.scrollingElement ?? document.documentElement
  const focused = document.activeElement
  const fieldWidth =
    focused instanceof HTMLInputElement
      ? focused.getBoundingClientRect().width
      : null
  const outOfView = inView.flatMap((selector) => {
    const pieces = [...document.querySelectorAll(selector)].filter((piece) =>
      piece.checkVisibility({ visibilityProperty: true })
    )

    if (pieces.length === 0) {
      return [`${selector} not drawn`]
    }

    return pieces.flatMap((piece) => {
      const box = piece.getBoundingClientRect()
      let { bottom, left, right, top } = box

      for (
        let ancestor = piece.parentElement;
        ancestor !== null;
        ancestor = ancestor.parentElement
      ) {
        const { overflowX, overflowY } = getComputedStyle(ancestor)

        if (overflowX !== 'visible' || overflowY !== 'visible') {
          const clip = ancestor.getBoundingClientRect()

          top = Math.max(top, clip.top)
          left = Math.max(left, clip.left)
          bottom = Math.min(bottom, clip.bottom)
          right = Math.min(right, clip.right)
        }
      }

      const isWhole =
        top <= box.top + 1 &&
        left <= box.left + 1 &&
        bottom >= box.bottom - 1 &&
        right >= box.right - 1 &&
        box.top >= -1 &&
        box.left >= -1 &&
        box.bottom <= innerHeight + 1 &&
        box.right <= innerWidth + 1
      const hit = document.elementFromPoint(
        (box.left + box.right) / 2,
        (box.top + box.bottom) / 2
      )
      const isCovered =
        hit !== null && !piece.contains(hit) && !hit.contains(piece)

      if (isWhole && !isCovered) {
        return []
      }

      const where = isWhole
        ? `under ${hit?.tagName.toLowerCase()}.${String(hit?.className).split(' ').join('.')}`
        : `at ${Math.round(box.top)}–${Math.round(box.bottom)}`

      return [
        `${selector} "${(piece.textContent ?? '').trim().slice(0, 24)}" ${where}`
      ]
    })
  })

  return {
    narrowField:
      fieldWidth === null || fieldWidth >= fieldMinWidthPx
        ? null
        : Math.round(fieldWidth),
    outOfView,
    page: Math.max(
      root.scrollHeight - innerHeight,
      root.scrollWidth - innerWidth,
      0
    )
  }
}

/**
 * Every piece of the screen the corner is drawn over — the menu's trigger,
 * and the press to the host's panel beside it on a desk: a word, a clock, the
 * round's letter, a field or a press, each by the part of it its scrolling
 * box leaves on screen. A keyboard up packs the screen towards the top, where
 * the corner stands.
 */
const measureUnderTheMenu = (): string[] => {
  const menu = document
    .querySelector('.app-menu .corner')
    ?.getBoundingClientRect()

  if (menu === undefined) {
    return ['no menu trigger']
  }

  // `clip` is the nearest box that may cut the piece: its parent, or for a
  // word the element holding it, whose ellipsis hides the end of a long name.
  const visibleBoxOf = (box: DOMRect, clip: Element | null) => {
    let { bottom, left, right, top } = box

    for (
      let ancestor = clip;
      ancestor !== null;
      ancestor = ancestor.parentElement
    ) {
      const { overflowX, overflowY } = getComputedStyle(ancestor)

      if (overflowX !== 'visible' || overflowY !== 'visible') {
        const edges = ancestor.getBoundingClientRect()

        top = Math.max(top, edges.top)
        left = Math.max(left, edges.left)
        bottom = Math.min(bottom, edges.bottom)
        right = Math.min(right, edges.right)
      }
    }

    return { bottom, left, right, top }
  }
  const isUnderTheMenu = (box: DOMRect, clip: Element | null): boolean => {
    const { bottom, left, right, top } = visibleBoxOf(box, clip)

    return (
      right - left > 1 &&
      bottom - top > 1 &&
      left < menu.right - 1 &&
      right > menu.left + 1 &&
      top < menu.bottom - 1 &&
      bottom > menu.top + 1
    )
  }
  const isOffstage = (element: Element): boolean =>
    element.closest('.app-menu, [role=dialog], .skip-link') !== null ||
    !element.checkVisibility({ visibilityProperty: true }) ||
    (() => {
      const { height, width } = element.getBoundingClientRect()

      return Math.min(height, width) <= 1
    })()
  const trigger = document.querySelector('.app-menu .corner')
  // A card is drawn: its paper running on under the trigger is the round
  // under the menu as much as a word is, and the page around both is not.
  const isPainted = (element: Element): boolean => {
    const style = getComputedStyle(element)

    return (
      style.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
      style.backgroundImage !== 'none' ||
      style.boxShadow !== 'none'
    )
  }
  const pieces = [
    ...document.body.querySelectorAll(
      '.round-progress, .clock, .letter-piece, input:not([type=hidden]), button, [role=radio]'
    ),
    ...[...document.body.querySelectorAll('main *')].filter(
      (element) => isPainted(element) && !element.contains(trigger)
    )
  ].filter(
    (piece) =>
      !isOffstage(piece) &&
      isUnderTheMenu(piece.getBoundingClientRect(), piece.parentElement)
  )
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const words: Element[] = []

  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const parent = node.parentElement

    if (
      parent === null ||
      (node.textContent ?? '').trim() === '' ||
      isOffstage(parent)
    ) {
      continue
    }

    const range = document.createRange()
    range.selectNodeContents(node)

    if (
      [...range.getClientRects()].some((box) => isUnderTheMenu(box, parent))
    ) {
      words.push(parent)
    }
  }

  return [...new Set([...pieces, ...words])].map((piece) => {
    const box = piece.getBoundingClientRect()
    const classes = String(piece.className).trim().split(/\s+/).join('.')

    return `${piece.tagName.toLowerCase()}.${classes} "${(piece.textContent ?? '').trim().slice(0, 24)}" at ${Math.round(box.left)},${Math.round(box.top)} ${Math.round(box.width)}×${Math.round(box.height)}`
  })
}

/**
 * Every card beside the corner menu's trigger that neither stands on the
 * trigger's line nor clears it: its top inside the trigger's height, which
 * reads as a strip slipped off the menu's line. Only the outermost painted
 * boxes, since a piece inside a strip stands inside it.
 */
const measureOffTheMenuLine = (): string[] => {
  const menu = document
    .querySelector('.app-menu .corner')
    ?.getBoundingClientRect()

  if (menu === undefined) {
    return ['no menu trigger']
  }

  const isPainted = (element: Element): boolean => {
    const style = getComputedStyle(element)

    return (
      style.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
      style.backgroundImage !== 'none' ||
      style.boxShadow !== 'none'
    )
  }
  const main = document.querySelector('main')

  if (main === null) {
    return []
  }

  return [...main.querySelectorAll('*')]
    .filter((element) => {
      if (
        !isPainted(element) ||
        !element.checkVisibility({ visibilityProperty: true }) ||
        element.closest('.app-menu, [role=dialog]') !== null
      ) {
        return false
      }

      for (
        let ancestor = element.parentElement;
        ancestor !== null && ancestor !== main;
        ancestor = ancestor.parentElement
      ) {
        if (
          isPainted(ancestor) &&
          getComputedStyle(ancestor).display !== 'contents'
        ) {
          return false
        }

        // A closed fold clips what it holds to nothing: the console's
        // refusal note keeps its badge's height inside a row of none.
        if (
          getComputedStyle(ancestor).overflow !== 'visible' &&
          ancestor.getBoundingClientRect().height < 1
        ) {
          return false
        }
      }

      const { bottom, top } = element.getBoundingClientRect()

      return top > menu.top + 1 && top < menu.bottom - 1 && bottom > top + 1
    })
    .map((element) => {
      const box = element.getBoundingClientRect()
      const classes = String(element.className).trim().split(/\s+/).join('.')

      return `${element.tagName.toLowerCase()}.${classes} at ${Math.round(box.left)},${Math.round(box.top)}, the menu at ${Math.round(menu.top)}–${Math.round(menu.bottom)}`
    })
}

for (const keyboard of KEYBOARD_SCREENS) {
  const screen = ANSWERING_SCREENS.find(({ name }) => name === keyboard.name)

  for (const { path, role } of ANSWERING_ROLES) {
    const seated = screen?.seated ?? null

    if (screen === undefined || (role === 'seated host' && seated === null)) {
      continue
    }

    // A tap focuses the field first and the keyboard comes up after it, so
    // the screen shrinks under a field already focused; focusing it once the
    // screen is small lets the browser scroll it into view on the focus.
    for (const focusesFirst of [false, true]) {
      const when = focusesFirst
        ? 'with the keyboard coming up under a field focused first'
        : 'with the keyboard up'

      test(`[layout] ${role}, ${screen.name}: ${when}, the question, the field and the send press stay in view`, async ({
        page
      }) => {
        await serveRoom({
          page,
          view:
            seated === null || role === 'player'
              ? screen.view
              : seatedOn({
                  currentContent: seated.currentContent,
                  view: screen.view
                })
        })
        await page.addInitScript(() => {
          localStorage.setItem('melee:locale', 'fr')
          // A keyboard takes from the window, never from the screen, which
          // Playwright shrinks with it: under 500px the app reads a closed
          // Flip and lays its notice over the page.
          Object.defineProperties(window.screen, {
            height: { value: 844 },
            width: { value: 390 }
          })
        })
        await page.setViewportSize({ height: 844, width: 390 })
        await page.goto(path)

        const field = page.locator(keyboard.field).first()

        await expect(field).toBeVisible()

        const faults: string[] = []

        for (const [width, height] of KEYBOARD_UP_VIEWPORTS) {
          if (focusesFirst) {
            await resizeTo({ height: 844, page, width: 390 })
            await field.blur()
            await field.focus()
            await resizeTo({ height, page, width })
          } else {
            await resizeTo({ height, page, width })
            await field.focus()
          }

          const {
            narrowField,
            outOfView,
            page: scrolled
          } = await page.evaluate(measureKeyboardUp, {
            fieldMinWidthPx: FIELD_MIN_WIDTH_PX,
            inView: keyboard.inView
          })
          const underTheMenu = await page.evaluate(measureUnderTheMenu)
          const offTheMenuLine = await page.evaluate(measureOffTheMenuLine)

          if (
            outOfView.length > 0 ||
            scrolled > 0 ||
            narrowField !== null ||
            underTheMenu.length > 0 ||
            offTheMenuLine.length > 0
          ) {
            faults.push(
              `${width}×${height} ${JSON.stringify({ narrowField, offTheMenuLine, outOfView, page: scrolled, underTheMenu })}`
            )
          }
        }

        expect(faults).toEqual([])
      })
    }
  }
}

/** A closed Flip's cover screen, one viewport a generation. */
const COVER_SCREENS = [
  [399, 280],
  [361, 300],
  [466, 320]
] as const

test('[layout] player, a closed Flip: told the screen is too small, and back in the round once unfolded', async ({
  page
}) => {
  await serveRoom({ page, view: choosingView(LONGEST_PROMPT) })
  await page.addInitScript(() => {
    localStorage.setItem('melee:locale', 'fr')
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 })
  })
  await page.setViewportSize({ height: 830, width: 411 })
  await page.goto(`/play/${ROOM_CODE}`)
  await expect(page.locator('.answer-tile')).toHaveCount(4)

  const card = page.locator('.too-small-screen .notice-card')

  for (const [width, height] of COVER_SCREENS) {
    await resizeTo({ height, page, width })
    await expect(card).toBeInViewport({ ratio: 1 })
  }

  await resizeTo({ height: 830, page, width: 411 })
  await expect(card).toBeHidden()
  await expect(page.locator('.answer-tile')).toHaveCount(4)
})

/**
 * An engine that lays its keyboard over the page — Safari on iOS, the
 * WebView a link opens in from a messaging app — keeps the layout viewport
 * whole and pans the visual one down it until the field clears the
 * keyboard, then leaves it there; a page taller than the screen is
 * scrolled first, as far as it goes. Chromium has no keyboard and never
 * pans, so the page is handed a `visualViewport` that does it:
 * `raiseOverlaidKeyboard` brings a keyboard of that height up under the
 * focused field, firing what the real one fires.
 *
 * Given `staleForMs`, the pan reads 0 inside the events it fires and only
 * reads true that long after, with no event to say so — WebKit bug 237851,
 * which a page shrunk on the event and placed on that reading drew wholly
 * above the band the screen showed.
 */
const mockOverlaidKeyboard = () => {
  const shown = { heightPx: innerHeight, isStale: false, offsetTopPx: 0 }
  const viewport = Object.defineProperties(new EventTarget(), {
    height: { get: () => shown.heightPx },
    offsetLeft: { value: 0 },
    offsetTop: { get: () => (shown.isStale ? 0 : shown.offsetTopPx) },
    pageLeft: { get: () => scrollX },
    pageTop: {
      get: () => scrollY + (shown.isStale ? 0 : shown.offsetTopPx)
    },
    scale: { value: 1 },
    width: { get: () => innerWidth }
  })

  Object.defineProperty(window, 'visualViewport', { get: () => viewport })
  Object.defineProperty(window, 'raiseOverlaidKeyboard', {
    value: (keyboardPx: number, staleForMs = 0) => {
      const field = document.activeElement?.getBoundingClientRect()
      const heightPx = innerHeight - keyboardPx
      const clearance = Math.max((field?.bottom ?? 0) + 8 - heightPx, 0)
      const root = document.documentElement
      const scrolled = Math.min(
        clearance,
        root.scrollHeight - innerHeight - scrollY
      )

      scrollBy(0, scrolled)
      shown.heightPx = heightPx
      shown.offsetTopPx = Math.min(clearance - scrolled, keyboardPx)
      shown.isStale = staleForMs > 0
      viewport.dispatchEvent(new Event('resize'))
      viewport.dispatchEvent(new Event('scroll'))
      setTimeout(() => {
        shown.isStale = false
      }, staleForMs)
    }
  })
}

/** What sits outside the band the panned visual viewport shows. */
const measureInShownBand = (inView: string[]) => {
  const viewport = window.visualViewport

  if (viewport === null) {
    return ['no visual viewport']
  }

  const bandTop = viewport.offsetTop
  const bandBottom = viewport.offsetTop + viewport.height

  return inView.flatMap((selector) => {
    const piece = [...document.querySelectorAll(selector)].find((each) =>
      each.checkVisibility({ visibilityProperty: true })
    )

    if (piece === undefined) {
      return [`${selector} not drawn`]
    }

    const box = piece.getBoundingClientRect()
    const hit = document.elementFromPoint(
      (box.left + box.right) / 2,
      (box.top + box.bottom) / 2
    )
    const isCovered =
      hit !== null && !piece.contains(hit) && !hit.contains(piece)

    if (box.top >= bandTop - 1 && box.bottom <= bandBottom + 1 && !isCovered) {
      return []
    }

    return [
      `${selector} at ${Math.round(box.top)}–${Math.round(box.bottom)}, shown ${Math.round(bandTop)}–${Math.round(bandBottom)}${isCovered ? `, under ${hit?.tagName.toLowerCase()}.${String(hit?.className).split(' ').join('.')}` : ''}`
    ]
  })
}

/** Safari's page on a 390×844 iPhone, its bars up, under its 336px keyboard. */
const OVERLAID_KEYBOARD = {
  heightPx: 336,
  page: { height: 664, width: 390 },
  /** How late the pan reads true, as WebKit bug 237851 measured it. */
  staleForMs: 50
}

const OVERLAID_KEYBOARD_SCREENS = [
  {
    field: '.back-at-the-table .guest-name input',
    inView: [
      '.back-at-the-table .guest-name input',
      '.back-at-the-table .guest-name button[type=submit]'
    ],
    name: "a guest's name on the lobby",
    path: `/play/${ROOM_CODE}`,
    scrolls: true,
    view: {
      ...typedChoosing,
      phase: 'lobby',
      players: typedChoosing.players.map((player) =>
        player.id === typedChoosing.youId
          ? { ...player, guestNumber: 1 }
          : player
      ),
      round: null
    },
    withoutNickname: true
  },
  ...KEYBOARD_SCREENS.flatMap((keyboard) =>
    ANSWERING_ROLES.flatMap(({ path, role }) => {
      const screen = ANSWERING_SCREENS.find(
        ({ name }) => name === keyboard.name
      )

      if (
        screen === undefined ||
        (role === 'seated host' && screen.seated === null)
      ) {
        return []
      }

      return [
        {
          field: keyboard.field,
          inView: keyboard.inView,
          name: `${role}, ${screen.name}`,
          path,
          scrolls: false,
          view:
            role === 'player' || screen.seated === null
              ? screen.view
              : seatedOn({
                  currentContent: screen.seated.currentContent,
                  view: screen.view
                }),
          withoutNickname: false
        }
      ]
    })
  )
]

/** A page is drawn `inert` for its first instant, and WebKit focuses nothing in it. */
const focusOnceLive = async ({
  field,
  page
}: {
  field: string
  page: Page
}) => {
  await expect(page.locator(field).first()).toBeVisible()
  await expect(page.locator('main[inert]')).toHaveCount(0)
  await page.locator(field).first().focus()
}

for (const screen of OVERLAID_KEYBOARD_SCREENS) {
  test(`[layout] ${screen.name}: with a keyboard laid over the page, the field and its press stay in the band it shows`, async ({
    page
  }) => {
    await serveRoom({ page, view: screen.view })
    await page.addInitScript(
      ({ withoutNickname }) => {
        localStorage.setItem('melee:locale', 'fr')

        if (withoutNickname) {
          localStorage.removeItem('melee:nickname')
        }
      },
      { withoutNickname: screen.withoutNickname }
    )
    await page.addInitScript(mockOverlaidKeyboard)
    await page.setViewportSize(OVERLAID_KEYBOARD.page)
    await page.goto(screen.path)
    await focusOnceLive({ field: screen.field, page })
    await page.evaluate((keyboardPx) => {
      Reflect.get(window, 'raiseOverlaidKeyboard')(keyboardPx)
    }, OVERLAID_KEYBOARD.heightPx)

    // Polled: two frames after the event WebKit had not drawn the shorter page.
    await expect
      .poll(() => page.evaluate(measureInShownBand, screen.inView))
      .toEqual([])

    // A page that scrolls goes under the corner as it does under a thumb:
    // the corner's line is asked of a screen held to the band.
    if (!screen.scrolls) {
      expect(await page.evaluate(measureUnderTheMenu)).toEqual([])
      expect(await page.evaluate(measureOffTheMenuLine)).toEqual([])
    }

    expect(new Set(await page.evaluate(readPanOverRepeatedScrolls)).size).toBe(
      1
    )
  })

  test(`[layout] ${screen.name}: with a keyboard laid over the page whose pan reads late, the field and its press still end in the band it shows`, async ({
    page
  }) => {
    await serveRoom({ page, view: screen.view })
    await page.addInitScript(
      ({ withoutNickname }) => {
        localStorage.setItem('melee:locale', 'fr')

        if (withoutNickname) {
          localStorage.removeItem('melee:nickname')
        }
      },
      { withoutNickname: screen.withoutNickname }
    )
    await page.addInitScript(mockOverlaidKeyboard)
    await page.setViewportSize(OVERLAID_KEYBOARD.page)
    await page.goto(screen.path)
    await focusOnceLive({ field: screen.field, page })
    // Measured once the pan reads true: inside the stale window the band
    // itself reads at the top, where the page wrongly is.
    await page.evaluate(async ({ heightPx, staleForMs }) => {
      Reflect.get(window, 'raiseOverlaidKeyboard')(heightPx, staleForMs)
      await new Promise((resolve) => setTimeout(resolve, staleForMs))
    }, OVERLAID_KEYBOARD)

    await expect
      .poll(() => page.evaluate(measureInShownBand, screen.inView))
      .toEqual([])
  })
}

/**
 * The band's pan read after each of several `scroll`s the real engine keeps
 * firing while it holds a field above its keyboard. A pan that reads its own
 * result flips on every one, which is the whole screen shaking.
 */
const readPanOverRepeatedScrolls = async () => {
  const readings: string[] = []

  for (let reading = 0; reading < 4; reading++) {
    window.visualViewport?.dispatchEvent(new Event('scroll'))
    await new Promise((resolve) => requestAnimationFrame(resolve))
    readings.push(
      document.documentElement.style.getPropertyValue('--visual-viewport-pan')
    )
  }

  return readings
}

/**
 * A television's browser and a 720p one. The console ran a family evening on
 * the first with no wall, and every reveal below drew one text over another — the menu over the head of the standings, the
 * next-round press over the podium, a clue over its neighbour.
 */
const TV_VIEWPORTS = [
  TELEVISION,
  TELEVISION_UNDER_ITS_BAR,
  [1280, 720]
] as const

const tvRevealOf = ({
  content,
  game,
  mode,
  players
}: {
  content: object
  game: object
  mode: object
  players: readonly { id: string }[]
}) => {
  const view = consoleView(LONGEST_PROMPT)
  const paid = players.slice(0, Math.min(players.length, 5))

  return {
    ...view,
    phase: 'revealed',
    players,
    round: {
      ...view.round,
      advancesAt: SERVER_TIME + 20_000,
      answers: [],
      awards: paid.map(({ id }, order) => ({
        isPerfect: true,
        isUnsent: false,
        playerId: id,
        points: (90 - order * 10) * 1_000,
        scoredAfterMs: 2_400 + order * 800,
        speedBonus: (6 - order) * 1_000,
        verdict: { isCorrect: true, kind: 'single' }
      })),
      content,
      countdownMs: 3_000,
      isFinal: false,
      isFlaggedForReview: false,
      isReadyHold: false,
      openedWithPlayerIds: players.map(({ id }) => id),
      revealedAnswers: []
    },
    settings: {
      ...view.settings,
      autoAdvanceMs: 25_000,
      game,
      lineUp: [game],
      lineUpAt: 0,
      mode
    },
    wallCount: 0,
    youId: null
  }
}

const MYSTERY_TRIES = [
  ['MAISON', ['placed', 'present', 'absent', 'absent', 'present', 'absent']],
  ['MARINE', ['placed', 'placed', 'present', 'absent', 'absent', 'placed']],
  ['MARGES', ['placed', 'placed', 'placed', 'absent', 'present', 'absent']],
  ['MARCHE', ['placed', 'placed', 'placed', 'placed', 'placed', 'placed']]
] as const

const TV_REVEALS = [
  {
    content: (players: readonly { id: string }[]) => ({
      kind: 'mostlikely',
      labels: inEveryLocale(
        'Qui a le plus de chances de finir de monter un meuble avec des vis en trop ?',
        'Who is most likely to finish building furniture with screws left over?'
      ),
      tally: players.slice(0, 4).map(({ id }, at) => ({
        playerId: id,
        voterIds: players
          .filter((_, seat) => seat % 4 === at)
          .map((voter) => voter.id)
      })),
      yourBallot: null
    }),
    game: { kind: 'mostlikely', roundDurationMs: 30_000 },
    mode: { kind: 'vote' },
    name: 'most likely'
  },
  {
    content: () => ({
      events: LONG_TIMELINE_EVENTS,
      kind: 'timeline',
      revealedEvents: LONG_TIMELINE_EVENTS.map((event, at) => ({
        ...event,
        year: 1824 + at * 40
      })).toReversed()
    }),
    game: { homeCountry: 'FRA', kind: 'timeline', roundDurationMs: 45_000 },
    mode: { kind: 'order' },
    name: 'timeline'
  },
  {
    content: (players: readonly { id: string }[]) => ({
      ...fiveCluesContent({ mode: 'choice', players }),
      answer: FIVE_CLUES_ANSWER,
      nextClueAt: null,
      standings: players.map(({ id }, seat) =>
        seat % 5 === 4
          ? { playerId: id, status: 'out' }
          : { clueIndex: seat % 4, playerId: id, status: 'found' }
      ),
      yourStanding: null
    }),
    game: FIVE_CLUES_GAME,
    mode: { kind: 'choice' },
    name: 'five clues'
  },
  {
    content: () => ({
      asksForAFilm: false,
      choices: [],
      clip: { startMs: 0, windowMs: null },
      clipId: 'clip-1',
      kind: 'blindtest',
      playback: { hasEnded: false, isPaused: false, restarts: 0 },
      revealedTrack: {
        artist: 'Véronique Sanson',
        coverUrl: null,
        film: null,
        id: 't1',
        title: 'Amoureuse (Remasterisé en 2008)'
      }
    }),
    game: {
      difficulty: 'mixed',
      homeCountry: 'FRA',
      kind: 'blindtest',
      roundDurationMs: 30_000,
      source: {
        decades: null,
        genres: [],
        hasCharts: true,
        hasFilmScores: false,
        kind: 'catalogue'
      }
    },
    mode: { kind: 'choice' },
    name: 'blind test'
  },
  {
    content: (players: readonly { id: string }[]) => ({
      firstLetter: 'M',
      grids: [],
      kind: 'mysteryword',
      language: 'fr',
      length: 6,
      revealedGrids: players.map(({ id }, seat) => ({
        playerId: id,
        tries: MYSTERY_TRIES.slice(0, (seat % 4) + 1).map(([word, marks]) => ({
          marks: [...marks],
          word
        }))
      })),
      revealedWord: 'MARCHE',
      yourTries: null
    }),
    game: {
      difficulty: 'mixed',
      kind: 'mysteryword',
      language: 'fr',
      roundDurationMs: 120_000,
      wordLengths: [6]
    },
    mode: { kind: 'typed' },
    name: 'mot mystère'
  }
]

/** The corner's presses drawn over a row of the standings or a press. */
const underTheMenu = (): string[] => {
  const trigger = document
    .querySelector('.app-menu .corner')
    ?.getBoundingClientRect()

  if (trigger === undefined) {
    return []
  }

  return [
    ...document.querySelectorAll<HTMLElement>(
      '.stage .standings li, .stage .section-heading > h2, .reveal-panel > *, main > footer :is(button, a)'
    )
  ]
    .filter((element) => element.checkVisibility())
    .filter((element) => {
      const box = element.getBoundingClientRect()
      const across =
        Math.min(box.right, trigger.right) - Math.max(box.left, trigger.left)
      const down =
        Math.min(box.bottom, trigger.bottom) - Math.max(box.top, trigger.top)

      return across > 1 && down > 1
    })
    .map(
      (element) =>
        `menu over ${element.tagName.toLowerCase()}.${String(element.className).replaceAll(' ', '.')}`
    )
}

/**
 * A rung of the five clues' ladder drawn over its neighbour, or a clue or a
 * finder spilling out of its rung: the ladder is one piece of the panel, so
 * `collisionsOnTheConsole` never compares what is inside it.
 */
const rungsOverlap = (): string[] => {
  const rungs = [
    ...document.querySelectorAll<HTMLElement>('.five-clues-ladder > .rung')
  ]
  const crossed = rungs.flatMap((rung, at) => {
    const next = rungs[at + 1]

    if (next === undefined) {
      return []
    }

    const below = rung.getBoundingClientRect()
    const above = next.getBoundingClientRect()

    return above.bottom > below.top + 1
      ? [`rung ${at + 2} over rung ${at + 1}`]
      : []
  })
  const spilt = rungs.flatMap((rung, at) => {
    const box = rung.getBoundingClientRect()

    return [...rung.querySelectorAll<HTMLElement>('.clue > *, .finder, .worth')]
      .filter((piece) => piece.checkVisibility())
      .filter((piece) => {
        const inner = piece.getBoundingClientRect()

        return inner.top < box.top - 1 || inner.bottom > box.bottom + 1
      })
      .map((piece) => `${piece.className} out of rung ${at + 1}`)
  })
  const summit = document
    .querySelector('.five-clues-summit')
    ?.getBoundingClientRect()
  const heading = document
    .querySelector('.this-round-head')
    ?.getBoundingClientRect()
  const ladder = document
    .querySelector('.five-clues-ladder')
    ?.getBoundingClientRect()
  const stacked =
    summit !== undefined &&
    ladder !== undefined &&
    [heading, ladder].some(
      (under) => under !== undefined && under.top < summit.bottom - 1
    )
      ? ['the summit over the ladder']
      : []

  const outOfTheLadder =
    ladder === undefined
      ? []
      : rungs
          .filter((rung) => {
            const box = rung.getBoundingClientRect()

            return box.top < ladder.top - 1 || box.bottom > ladder.bottom + 1
          })
          .map((rung) => `rung ${rungs.indexOf(rung) + 1} out of the ladder`)

  return [...crossed, ...spilt, ...stacked, ...outOfTheLadder]
}

const TV_TABLES = [
  { name: 'seven seats', players: table.slice(0, 7) },
  { name: 'a full table', players: fullTable }
]

for (const reveal of TV_REVEALS) {
  for (const seats of TV_TABLES) {
    test(`[layout] room, ${reveal.name} reveal with ${seats.name} on a television, no wall: nothing drawn over anything, nothing scrolls`, async ({
      page
    }) => {
      await serveRoom({
        page,
        view: tvRevealOf({
          content: reveal.content(seats.players),
          game: reveal.game,
          mode: reveal.mode,
          players: seats.players
        })
      })
      await page.addInitScript(() => {
        localStorage.setItem('melee:locale', 'fr')
        localStorage.setItem('melee:volume', '0')
      })
      await page.setViewportSize({ height: 540, width: 960 })
      await page.goto(`/host/${ROOM_CODE}`)
      await expect(page.locator('.stage.revealed')).toBeVisible()

      const faults: string[] = []

      for (const [width, height] of TV_VIEWPORTS) {
        await resizeTo({ height, page, width })

        if (process.env.MELEE_TV_SHOTS !== undefined) {
          await page.screenshot({
            path: `${process.env.MELEE_TV_SHOTS}/${reveal.name}-${seats.players.length}-${width}.png`
          })
        }

        const found = [
          ...(await page.evaluate(collisionsOnTheConsole)),
          ...(await page.evaluate(underTheMenu)),
          ...(await page.evaluate(rungsOverlap)),
          // The standings' own list is the one box made to scroll there.
          ...(await page.evaluate(scrollingBoxes)).filter(
            (box) => !box.startsWith('ol.scoreboard')
          )
        ]

        if (found.length > 0) {
          faults.push(`${width}×${height} ${found.join(', ')}`)
        }
      }

      expect(faults).toEqual([])
    })
  }
}
