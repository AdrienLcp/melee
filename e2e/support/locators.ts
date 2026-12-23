import type { Page } from '@playwright/test'

/**
 * Roles and accessible names, in one place rather than inline in a spec — a
 * renamed button then breaks one line instead of five. Two locators reach for a
 * class because the text they point at is prose with no role of its own; that
 * is the exception, not a licence to add test ids.
 */
export const homePage = (page: Page) => ({
  /** The blind test's row on the shelf: a press ticks it for the host's door. */
  blindTest: page.getByRole('row', { name: /^Blind test/ }),
  /**
   * The host's door at the shelf's foot: a room on the ticked games, or with
   * nothing chosen when none is. Scoped to the shelf it stands under, and
   * matched on its first words: the count after them follows the ticks.
   */
  createRoom: page
    .getByRole('region', { name: 'Or your own games' })
    .getByRole('link', { name: /^Open a table/ }),
  /**
   * The first screen's door, which opens a table on a line-up already set.
   * The one of that exact name on screen: the page holds a door for the
   * first game and one for the best-of, and shows one.
   */
  openReadyTable: page
    .getByRole('link', { exact: true, name: 'Open a table' })
    .first(),
  /** Clears the shelf's ticks, which a fresh device opens on five of. */
  untickAll: page.getByRole('button', { name: 'Untick all' })
})

export const hostConsole = (page: Page) => ({
  /** The track under the buzzer, on the host screen only. */
  answer: page.locator('.verdict-panel .title'),
  /**
   * Picked rather than assumed: a blind test opens on four choices, and this
   * journey is the buzzer's.
   *
   * The label rather than the radio it names — react-aria hides the `<input>`
   * under a `<label>` that takes the pointer, so the accessible name is what
   * finds it and the label is what can be clicked. Its text runs on into the
   * *Host judges* stamp under it, so the match is anchored, not exact.
   */
  buzzerMode: page.getByText(/^First to buzz/),
  /** What the QR code encodes. Following it is what scanning it does. */
  // The console's skeleton draws a `.join-url` too, holding no link, and the
  // invitation kept beside the page for a wide screen's band holds the link
  // again, undrawn at these sizes.
  joinUrl: page.locator('#main .join-url').filter({ hasText: '/play/' }),
  /** The reveal's press that counts the next round in. */
  nextRound: page.getByRole('button', { exact: true, name: 'Next round' }),
  /**
   * On the podium, the card under the reveal naming the round that comes next
   * and holding the press that opens it.
   */
  nextRoundCard: page
    .getByRole('heading', { name: /^Round \d+: / })
    .locator('xpath=ancestor::section[1]'),
  /**
   * The blind test's row in the panel's list of planned games, which opens its
   * page — the answer mode among its settings. Its name runs on into the row's
   * detail and stamp.
   */
  openBlindTestRound: page
    .getByRole('list', { name: 'Planned games' })
    .getByRole('button', { name: /^Blind test/ }),
  /**
   * The panel's games tab, where the planned games are. On a desk the panel
   * is behind the corner's settings press, and a table opened already set to
   * its game shows it put away, so that press opens it first.
   */
  openGamesTab: {
    click: async (): Promise<void> => {
      const tab = page.getByRole('tab', { name: 'Games' })

      if (!(await tab.isVisible())) {
        await page.locator('.app-menu .panel-door').click()
      }

      await tab.click()
    }
  },
  /**
   * The reveal stays up until the host goes on. A blind test's lasts eight
   * seconds, and a slow engine reads its screens one by one for longer.
   */
  holdReveals: async (): Promise<void> => {
    await page.getByRole('tab', { name: 'Rules' }).click()
    await page
      .getByRole('radiogroup', { name: 'Time before the next round' })
      .getByText('You decide')
      .click()
  },
  /**
   * The blind test in the games tab's pick list, shown while the room has no
   * game. A press plans it and opens its page. Its name runs on into the
   * tagline.
   */
  pickBlindTest: page
    .getByRole('list', { name: 'What we’re playing' })
    .getByRole('button', { name: /^Blind test/ }),
  /** Ends a simultaneous round the room is not going to finish on its own. */
  reveal: page.getByRole('button', { name: 'Give it away' }),
  /** What a player wrote, published on the reveal and not before. */
  revealedAnswer: (said: string) =>
    page.getByRole('listitem').filter({ hasText: said }),
  /**
   * The roster in the lobby, and at the reveal the round's own line — which is
   * beside the standings there rather than instead of them, so the reveal panel
   * is what the search is scoped to. What the round paid and where the game
   * stands are two facts, and a bare row search finds a name in both.
   */
  rowFor: (nickname: string) =>
    page
      .locator('.reveal-panel, .stage.lobby')
      .getByRole('listitem')
      .filter({ hasText: nickname }),
  /** The staked journey's pick, found the same way as `buzzerMode`. */
  stakedMode: page.getByText('Your call', { exact: true }),
  /** The board under the reveal — beside a wall, the players' column ranks them instead. */
  standings: page.getByRole('region', { name: 'Standings' }),
  startGame: page.getByRole('button', { name: 'Gather round' }),
  /**
   * The bar of the console laid out flat, once the wall is connected. Waited
   * for before a press: the page changes shape as the wall arrives, and moved
   * the start from under one already aimed.
   */
  wallConnected: page.locator('.podium-wall-on'),
  theyBuzzed: (nickname: string) =>
    page.getByRole('heading', { name: `${nickname} buzzed` }),
  /** The typed journey's pick, found the same way as `buzzerMode`. */
  typedMode: page.getByText('Type it', { exact: true }),
  verdictBoth: page.getByRole('button', { name: 'Title + artist' })
})

export const playerScreen = (page: Page) => ({
  /** One field for either half — the server decides which one a guess was. */
  answerGuess: page.getByRole('textbox', { name: 'Your answer' }),
  buzz: page.getByRole('button', { name: 'Buzz' }),
  /** The lobby's own field, on a seat that arrived with no name. */
  nickname: page.getByRole('textbox', { name: 'What should we call you?' }),
  /** Sends the name the lobby's field holds. */
  sayName: page.getByRole('button', { exact: true, name: 'OK' }),
  /** The payout struck for this seat, apart from the same figure on the round's podium. */
  scored: (points: number) =>
    page.getByRole('paragraph').filter({ hasText: `+${points}` }),
  sendAnswer: page.getByRole('button', { name: 'Send it' }),
  /** One of a staked round's three presses, named by the mode it plays and then what it pays. */
  stake: (name: 'Four choices' | 'Two choices' | 'Type it') =>
    page.getByRole('button', { name: new RegExp(`^${name} `) }),
  /** The candidates a stake bought, one tile each. */
  tiles: page.getByRole('list').locator('.answer-tile')
})
