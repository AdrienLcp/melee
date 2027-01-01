import { defineDictionary, defineTranslation } from '@adrienlcp/i18n'

import { COUNTRY_NAMES_EN } from '@melee/core/countries/country-names-en'

/**
 * The reference dictionary: its keys are the type every other locale is checked
 * against, so a string added here does not compile until every locale has it.
 *
 * A count declares `plural` here the moment *any* locale inflects around it,
 * even where English does not — the shape of a key is the same in every
 * dictionary, so English writing only `other` is what lets French write `one`.
 *
 * `blindtest.*`, `buzzer.*` and `quiz.*` are the namespaces a single game owns.
 * Everything else — joining a room, the roster, the buzzer *mode*, the field a
 * simultaneous round is answered in, the round counter, the connection, the
 * errors — is the shell that the next game reuses unchanged. See
 * `docs/game-catalogue.md`.
 */
export const EN_DICTIONARY = defineDictionary({
  /** The back office at `/admin`: live rooms and error reports, read by the site's owner alone. */
  admin: {
    ago: {
      days: defineTranslation('{when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'day' } }
      }),
      hours: defineTranslation('{when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'hour' } }
      }),
      minutes: defineTranslation('{when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'minute' } }
      })
    },
    banks: {
      left: defineTranslation('{left:plural}', {
        plural: { left: { other: '{?} left of {size:number}' } }
      }),
      tip: defineTranslation(
        '{rubric}: {served:plural} in the period, out of {size:number} in the bank.',
        {
          plural: {
            served: {
              one: '{?} question served',
              other: '{?} questions served'
            }
          }
        }
      ),
      title: 'Banks',
      titleTip:
        'Questions of each rubric served in the period, against what the bank holds.'
    },
    days: {
      before: 'The {period} before',
      now: 'These {period}',
      tip: defineTranslation(
        '{day} · {rounds:plural} · {tables:plural} · {before:plural} on {beforeDay}',
        {
          plural: {
            before: { one: '{?} round', other: '{?} rounds' },
            rounds: { one: '{?} round', other: '{?} rounds' },
            tables: { one: '{?} table', other: '{?} tables' }
          }
        }
      ),
      tipByMonth: defineTranslation(
        '{month} · {rounds:plural} · {tables:plural} · {before:plural} a year earlier',
        {
          plural: {
            before: { one: '{?} round', other: '{?} rounds' },
            rounds: { one: '{?} round', other: '{?} rounds' },
            tables: { one: '{?} table', other: '{?} tables' }
          }
        }
      ),
      title: 'Rounds by day',
      titleByMonth: 'Rounds by month'
    },
    detail: {
      close: 'Back to the list',
      context: 'Context',
      copyCommand: 'Copy the command',
      delete: 'Delete',
      deleteFailed: 'The report was not deleted.',
      failed: 'This report could not be loaded.',
      frames: 'Last frames',
      groups: {
        device: 'Device',
        other: 'The rest',
        versions: 'Builds',
        where: 'Where'
      },
      noFrames: 'No frame kept',
      noStack: 'No stack',
      received: 'Received',
      sent: 'Sent',
      stack: 'Stack'
    },
    dropped: {
      empty: 'No game dropped more than once in seven.',
      tip: 'Games losing at least one round in seven before its reveal.',
      title: 'Most dropped'
    },
    flagged: {
      clear: defineTranslation('{count:plural}', {
        plural: {
          count: { one: 'Delete it', other: 'Delete all {?}' }
        }
      }),
      clearFailed: 'These flags were not deleted.',
      empty: 'No question flagged.',
      open: 'See the round of {day}, {time}',
      rounds: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} play', other: '{?} plays' } }
      }),
      stillOpen: 'The round’s detail opens once its table has closed.',
      success: '{share} right',
      title: 'To look at again',
      votes: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} × to look at', other: '{?} × to look at' }
        }
      }),
      votesTip:
        'Players and consoles that pressed “Question to look at again” on its reveal, every round added up.'
    },
    games: {
      dropped: 'Dropped',
      droppedCell: defineTranslation(
        '{dropped:plural} out of {started:plural}',
        {
          plural: {
            dropped: { one: '{?} round dropped', other: '{?} rounds dropped' },
            started: { other: '{?} started' }
          }
        }
      ),
      droppedTip: 'Share of rounds started then dropped before their reveal.',
      fewer: 'Fewer games',
      game: 'Game',
      more: defineTranslation('{count:plural}', {
        plural: {
          count: { one: 'The other game', other: 'The {?} other games' }
        }
      }),
      rounds: 'Rounds',
      roundsCell: defineTranslation(
        '{game}: {rounds:plural}, {before:number} the {period} before',
        {
          plural: {
            rounds: { one: '{?} round revealed', other: '{?} rounds revealed' }
          }
        }
      ),
      roundsTip:
        'Rounds revealed in the period; the dashed outline, the {period} before.',
      success: 'Success',
      successCell: defineTranslation('{correct:plural}', {
        plural: {
          correct: {
            one: '{?} right answer out of {answers:number}',
            other: '{?} right answers out of {answers:number}'
          }
        }
      }),
      successTip: 'Right answers out of every answer given.',
      tables: 'Tables',
      tablesCell: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} table played this game',
            other: '{?} tables played this game'
          }
        }
      }),
      tablesTip: 'Tables that played at least one round of this game.',
      time: 'Time',
      timeTip: 'Answer time: the mean of each round’s median time.',
      title: 'Most played games'
    },
    key: {
      label: 'Admin key',
      refused: 'This key opens nothing here.',
      submit: 'Open',
      unreachable: 'The server cannot be reached.'
    },
    live: {
      title: 'Live'
    },
    nav: {
      activity: 'Activity',
      contents: 'Content',
      label: 'Views',
      reports: 'Reports',
      reportsCount: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} report in the last 24 hours',
            other: '{?} reports in the last 24 hours'
          }
        }
      }),
      sessions: 'Sessions'
    },
    ownDevice: {
      label: 'This device is mine'
    },
    past: {
      ending: 'End',
      endings: {
        abandoned: 'Emptied',
        closed: 'Closed',
        idle: 'Idle'
      },
      games: 'Games',
      length: 'Length',
      lengthTip: 'From the first round to the last.',
      rounds: 'Rounds',
      seats: 'Seats',
      seatsTip: 'Seats taken at the table’s peak.',
      wall: 'Big screen',
      yes: 'Yes'
    },
    period: {
      label: 'Period',
      month: '30 days',
      week: '7 days',
      year: '12 months'
    },
    picks: {
      decoy: 'Decoy {n:number}',
      empty: 'No multiple-choice question played in the period.',
      overTip:
        '{label}: picked {count:number} times, more often than the right answer.',
      right: 'Right answer',
      tip: '{label}: picked {count:number} times',
      title: 'Choices'
    },
    reports: {
      any: 'Any',
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} report', other: '{?} reports' }
        }
      }),
      empty: 'No report',
      emptyDetail: 'Widen the window or clear a filter.',
      erase: defineTranslation('{count:plural}', {
        plural: {
          count: { one: 'Delete it', other: 'Delete all {?}' }
        }
      }),
      eraseFailed: 'These reports were not deleted.',
      filters: {
        browser: 'Browser',
        build: 'Build',
        game: 'Game',
        kind: 'Kind',
        room: 'Table code',
        since: 'Since'
      },
      more: 'Older reports',
      noMessage: 'No message',
      silentClip: 'Silent clip',
      tables: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} table', other: '{?} tables' }
        }
      }),
      windows: {
        day: '24 hours',
        hour: '1 hour',
        month: '30 days',
        week: '7 days'
      }
    },
    rooms: {
      active: 'active {when}',
      closed: 'Closed',
      empty: 'No table open',
      emptyDetail: 'This list asks again every ten seconds.',
      lineUp: defineTranslation('{count:plural}', {
        plural: {
          count: { one: 'Line-up of {?} game', other: 'Line-up of {?} games' }
        }
      }),
      noGame: 'No game picked',
      opened: 'opened {when}',
      phases: {
        buzzed: 'Buzzed',
        countdown: 'Countdown',
        finished: 'Finished',
        lobby: 'Lobby',
        playing: 'Playing',
        revealed: 'Reveal'
      },
      round: 'Round {n:number}',
      roundOf: 'Round {n:number} of {total:number}',
      seats: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} seat', other: '{?} seats' } }
      }),
      walls: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} big screen', other: '{?} big screens' } }
      })
    },
    round: {
      answeredTip: 'Seats that gave an answer before the reveal.',
      choice: 'Option {n:number}',
      contentId: 'Content',
      correctTip: 'Right answers, and their share of the answers given.',
      details: 'Details',
      dropped: 'Dropped before the reveal',
      elsewhere: 'Elsewhere',
      elsewhereCount: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'right at {?} other table',
            other: 'right at {?} other tables'
          }
        }
      }),
      elsewhereTip:
        'The same content at the other tables of the period: right answers against answers.',
      endedAt: 'Revealed at',
      flags: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} flag',
            other: '{?} flags'
          }
        }
      }),
      gone: 'This round is no longer in the period.',
      medianTip: 'The median time the answers took.',
      noFlags: 'No flag',
      noLabel: 'Nothing dealt',
      noStakes: 'Not kept for this round',
      pay: {
        after: 'Took',
        cases: 'Cases',
        catchUp: 'catch-up',
        clockOff: 'no clock',
        clockOn: 'clock pays',
        none: 'No answer',
        note: 'Each seat is told apart by its pawn, never its name. Points: the answer, then the clock’s share; ★ the top step.',
        paid: 'Points',
        points: 'For points',
        seat: 'Seat',
        team: 'Team',
        title: 'Pay by seat',
        track: 'On a track',
        verdict: 'Verdict'
      },
      picks: 'What the table picked',
      picksNote:
        'Who picked what is never kept, only how many picked each option.',
      players: 'Players',
      playersTip: 'Seats the round opened on.',
      position: 'Round {n:number} of {count:number}, {time}',
      stakeCounts: {
        cash: '{count:number} on cash',
        duo: '{count:number} with 2 options',
        square: '{count:number} with 4 options'
      },
      stakeNames: {
        cash: 'Cash',
        duo: '2 options',
        square: '4 options'
      },
      stakes: 'Stakes',
      steps: 'Rounds of this table',
      table: 'Table of {time}'
    },
    rubrics: {
      cellTip: defineTranslation(
        '{rubric}, {tier}: {share} right answers ({answers:plural} over {rounds:plural}).',
        {
          plural: {
            answers: { one: '{?} answer', other: '{?} answers' },
            rounds: { one: '{?} round', other: '{?} rounds' }
          }
        }
      ),
      empty: 'No round of this game in the period.',
      game: 'Game',
      rubric: 'Rubric',
      thinTip: defineTranslation(
        '{rubric}, {tier}: {count:plural}, {min:number} are needed for a rate worth reading.',
        {
          plural: { count: { one: 'only {?} round', other: 'only {?} rounds' } }
        }
      ),
      title: 'Success by rubric'
    },
    search: {
      empty: 'No results',
      groups: {
        contents: 'Content',
        games: 'Games',
        reports: 'Reports'
      },
      label: 'Search',
      placeholder: 'Content, game, report…',
      rounds: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} round', other: '{?} rounds' } }
      })
    },
    sessions: {
      browsers: {
        chrome: 'Chrome',
        edge: 'Edge',
        firefox: 'Firefox',
        opera: 'Opera',
        other: 'Another browser',
        safari: 'Safari',
        'samsung-internet': 'Samsung Internet'
      },
      cityTip:
        'Guessed by Cloudflare from the connection, so approximate. Erased 30 days after the table ended.',
      consoles: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} device',
            other: '{?} devices'
          }
        }
      }),
      consoleTip:
        'Numbered in the order of its first table in the period. Anonymous id {id}, drawn by the device itself and kept 13 months at most.',
      device: '{browser} · {system}',
      empty: 'No table played in the period.',
      emptyTables: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} table opened with no round played, not listed.',
            other: '{?} tables opened with no round played, not listed.'
          }
        }
      }),
      gameTip: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{game}: {?} round',
            other: '{game}: {?} rounds'
          }
        }
      }),
      mine: 'My device',
      moreGames: '+{count:number}',
      number: 'Device {number:number}',
      open: 'Open the table of {time}',
      opened: 'Opened',
      rounds: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} round',
            other: '{?} rounds'
          }
        }
      }),
      seats: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} player at most',
            other: '{?} players at most'
          }
        }
      }),
      span: '{from} → {to}',
      statement: {
        games: 'Games',
        gamesTip: 'Games played at least once.',
        roundsTip: 'Rounds the listed tables played.',
        seats: 'Players at most',
        seatsTip: 'The most seats one table held.',
        sessions: 'Sessions',
        sessionsTip: 'One device’s tables played less than an hour apart.',
        tablesTip:
          'Tables that ended in the period with at least one round played.'
      },
      systems: {
        android: 'Android',
        chromeos: 'ChromeOS',
        ios: 'iOS',
        linux: 'Linux',
        macos: 'macOS',
        other: 'another system',
        tizen: 'Tizen',
        webos: 'webOS',
        windows: 'Windows'
      },
      tables: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} table',
            other: '{?} tables'
          }
        }
      }),
      title: 'Who played, and when',
      unknown: 'Unknown device',
      unknownTip:
        'Opened before devices were named, or by one that refuses audience measurement.'
    },
    statement: {
      before: '{value} before',
      deltaTip: 'Gap to the {period} before.',
      dropped: {
        label: 'Rounds dropped',
        of: '{part:number} of {whole:number}',
        tip: 'Rounds started then dropped before their reveal: the table changed game, closed or emptied.'
      },
      length: {
        hours: '{h:number} h {m} min',
        hoursFlat: '{h:number} h',
        label: 'Table length',
        minutes: '{n:number} min',
        tip: 'Median time from a table’s first round to its last.'
      },
      rounds: {
        label: 'Rounds',
        tip: 'Rounds revealed, plus those dropped before their reveal, in the period.'
      },
      seats: {
        label: 'Players per table',
        range: 'median · {min:number} to {max:number}',
        tip: 'Seats taken at each table’s peak: the median, then the smallest and the largest table.'
      },
      tables: {
        label: 'Tables',
        tip: 'Tables that ended in the period with at least one round played to its reveal. The others are counted apart.',
        unplayed: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: '{?} opened, not played',
              other: '{?} opened, not played'
            }
          }
        })
      }
    },
    table: {
      answered: 'Answered',
      answeredCell: '{answers:number} / {players:number}',
      answeredColumn: 'Answered',
      answeredTip: 'Answers given against the seats each round opened on.',
      byGame: 'By game',
      clock: 'Minute by minute',
      closedAt: 'ended at {time}',
      content: 'Content',
      correct: 'Right',
      doors: {
        game: 'Opened from a game',
        lineUp: 'A line-up',
        lobby: 'Opened from home',
        readyMade: 'A ready-made line-up'
      },
      dropped: 'Dropped',
      droppedCount: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} dropped',
            other: '{?} dropped'
          }
        }
      }),
      fewer: 'Fewer rounds',
      median: 'Median',
      mode: 'Mode',
      more: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: 'One more round',
            other: '{?} more rounds'
          }
        }
      }),
      noRounds: 'No round played.',
      noWall: 'No big screen',
      openRound: 'Open the round of {time}',
      pause: '{length} break',
      readyMadeChanged: '{name}, changed',
      rounds: 'Rounds',
      settings: {
        added: 'Added',
        changed: 'Changed by the host',
        dropped: 'Replaced',
        no: 'No',
        removed: 'Removed',
        title: 'Settings'
      },
      tail: 'No round after {time}: the table stayed open until {end}.',
      time: 'Time',
      title: 'Table of {time}, {day}',
      trail: 'Where you are',
      wall: 'With a big screen'
    },
    tier: {
      easy: 'Easy',
      hard: 'Hard',
      medium: 'Medium',
      none: 'No level'
    },
    title: 'Back office',
    unreachable: {
      detail: 'Check the connection, then try again.',
      retry: 'Try again',
      retrying: 'Trying again every ten seconds.',
      title: 'Server unreachable'
    },
    views: {
      reports: 'Reports',
      rooms: 'Live tables'
    },
    withoutOwn: {
      hidden: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} round left out', other: '{?} rounds left out' }
        }
      }),
      label: 'Without my tables',
      tip: defineTranslation(
        'Tables opened from a device marked as yours, or driven by a program: {rounds:plural} and {tables:plural} left out of every figure.',
        {
          plural: {
            rounds: { one: '{?} round', other: '{?} rounds' },
            tables: { one: '{?} table', other: '{?} tables' }
          }
        }
      )
    }
  },
  assistant: {
    address: {
      copy: 'Copy the address',
      heading: 'Copy the address',
      note: 'No account and no key: the address is all it needs.'
    },
    ask: {
      copy: 'Copy the example',
      example:
        'Plan two hours of games for a family with young children, with nothing the host has to judge.',
      heading: 'Ask in your own words',
      note: 'Say who is at the table, for how long, and what to leave out.',
      ownQuiz: {
        copy: 'Copy the family quiz',
        example:
          'Write a ten-question quiz about our family — I’ll tell you about us — and play it first in an hour of games.',
        note: 'Its link holds every answer: open it yourself rather than sending it to the table.'
      }
    },
    connect: {
      claude: {
        name: 'Claude',
        steps:
          'Settings → Connectors → Add custom connector, then paste the address.'
      },
      claudeCode: {
        command: 'claude mcp add --transport http melee {url}',
        copy: 'Copy the command',
        name: 'Claude Code'
      },
      heading: 'Add it to your assistant',
      other: {
        name: 'Another assistant',
        steps:
          'Any assistant that takes a remote MCP server: give it the address as Streamable HTTP.'
      }
    },
    intro:
      'An AI assistant such as Claude can put the line-up together for you: it knows every game on the shelf, and hands back a link that opens it ready to play.',
    outcome:
      'It answers with a link. Open it on the screen that will run the table: the line-up is laid out there, ready to open a table or to keep among yours.',
    title: 'Plan with an assistant'
  },
  atlas: {
    answer: {
      cancel: 'Cancel',
      confirm: 'Put it here',
      sent: 'Your pawn is down. Waiting for the others.'
    },
    asks: {
      name: 'Name {places} on the map',
      place: 'Find {places}',
      places: {
        countries: 'a country',
        frenchCities: 'a city in France',
        portugueseCities: 'a city in Portugal',
        worldCapitals: 'a capital'
      }
    },
    country: COUNTRY_NAMES_EN,
    direction: {
      label: 'The round asks',
      name: 'Name the place lit up on the map',
      place: 'Put the named place on the map'
    },
    home: {
      description:
        'A country, a capital or a city of France or Portugal comes up, and everyone puts a pawn down on a map they can zoom: on it scores in full, off it is paid by the kilometre. At the reveal, every pawn draws its line to the place. Or the other way round: the map lights a place up, and the table names it.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A place comes up on every screen: a country, a capital, or a city in France or Portugal.',
        points:
          'A pawn inside the place scores the full 100. Outside, it is paid by the kilometre to the border, less and less, so a near miss still scores. The closer pawn always earns more, and speed only splits perfect answers.',
        second:
          'Everyone puts a pawn on a map they can zoom into, where they think the place is.',
        third:
          'At the answer, every pawn draws its line to the real place, and the whole table sees who was closest. The other way round, the map lights up a place and everyone names it.'
      }
    },
    howTo: {
      name: 'Name the place that lights up.',
      place: 'Put your pawn where the place is.'
    },
    map: {
      hint: 'Zoom in, then put your pawn down on it',
      label: 'World map',
      labelFrance: 'Map of France',
      labelPortugal: 'Map of Portugal',
      loading: 'Unfolding the map…',
      moveHint: 'Choose another spot to move it',
      whole: 'Whole world',
      wholeFrance: 'Whole of France',
      wholePortugal: 'Whole of Portugal',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out'
    },
    name: 'Atlas',
    naming: {
      capital: 'Which capital is this?',
      city: 'Which city is this?',
      country: 'Which country is this?'
    },
    places: {
      countries: 'Countries of the world',
      frenchCities: 'Cities of France',
      label: { name: 'What to name', place: 'What to place' },
      portugueseCities: 'Cities of Portugal',
      worldCapitals: 'World capitals'
    },
    play: 'Play Atlas',
    prompt: 'Place {place}',
    reveal: {
      away: '{distance} km away',
      capitalOf: '{capital}, {country}',
      capitalTitle: 'The capital:',
      cityTitle: 'The city:',
      inside: 'Inside',
      km: '{distance} km',
      onTheSpot: 'Spot on',
      title: 'The country:'
    },
    roundDuration: 'Time per round',
    scoring:
      'Everyone puts a pawn down at once. Inside the country it scores 100 points, falling steadily to nothing 1,500 km from its border — the nearer, the more.',
    scoringCapitals:
      'Everyone puts a pawn down at once. Within 100 km of the capital it scores 100 points, falling to nothing at 1,000 km.',
    scoringCities:
      'Everyone puts a pawn down at once on a map of France. Within 25 km of the city it scores 100 points, falling to nothing at 150 km.',
    scoringMixed:
      'Everyone puts a pawn down at once — a country, a capital or a city, round by round. The nearer your pawn, the more it scores, up to 100 points.',
    scoringName: {
      choice:
        'The map shows a place and offers four names, everyone at once. The right one scores 100 points, and you can change your pick until time runs out.',
      staked:
        'The map shows a place and everyone picks how they answer: two names, four names, or they type it. The right one scores 40, 60 or 100 points. A name picked can be changed until time runs out; a typed answer goes once.',
      typed:
        'The map shows a place and everyone types its name at once. The right one scores 100 points.'
    },
    scoringPortugueseCities:
      'Everyone puts a pawn down at once on a map of Portugal. Within 12 km of the city it scores 100 points, falling to nothing at 75 km.',
    tagline: 'One place. Put your pawn on it, or name it.'
  },
  blacksquare: {
    answer: {
      found: '“{line}”: found',
      label: 'An answer',
      miss: '“{line}”: nothing',
      retry: 'As many as you like. One of them is the black word.'
    },
    answerCount: {
      label: 'Answers to find',
      summary: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} answer', other: '{?} answers' } }
      })
    },
    blackWord: {
      ends: 'Your round stops here. It is worth nothing.',
      givenBy: 'Given by',
      nobodyGave: 'Nobody gave it',
      stamp: 'Black word'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} home-made theme', other: '{?} home-made themes' }
        }
      }),
      spent: 'Home-made themes used up'
    },
    domains: {
      culture: 'Culture',
      food: 'Food',
      home: 'Home and everyday',
      label: 'Themes',
      leisure: 'Leisure and sport',
      nature: 'Nature and animals',
      world: 'World'
    },
    duration: 'Time per round',
    found: defineTranslation('{count:plural}', {
      plural: { count: { other: '{?} of {total:number} found by the table' } }
    }),
    grid: 'The answers',
    home: {
      description:
        'A theme comes up — Quentin Tarantino’s films, the countries bordering France — and four answers hide behind it — up to nine if you like — the less obvious paying more. Everyone fires answers from their own screen, as many as they like. Hidden with them is one black word: an answer that sounds right and is not, and whoever lands on it loses the round.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A theme comes up, such as Quentin Tarantino’s films or the countries bordering France. Behind it hide four answers, or anywhere from three to nine, and one black word.',
        points:
          'A full grid is worth 100 points. A rare answer weighs three times an obvious one, and an answer nobody else found counts double. Landing on the black word scores nothing for the round.',
        second:
          'Everyone fires answers from their own screen, as many as they like. The black word sounds right and is not: land on it and you lose the round.',
        third:
          'The answer turns over every hidden square, the black word with them. Teams can also play it out loud: one team speaks while a player from another ticks the answers.'
      }
    },
    howTo: 'Find the hidden answers and avoid the black word.',
    lone: {
      doubled: '×2',
      hint: 'An answer only one player finds pays double.',
      label: 'Nobody else had it',
      said: 'Nobody else had it, so it paid double'
    },
    name: 'Black square',
    nobody: 'Nobody',
    othersLooking: 'The others are still looking.',
    play: 'Play Black square',
    scoring:
      'Answers are hidden, and the sheet is worth 100 points shared among them: an obvious one counts one share, a less known one two, a rare one three. Hit the black word and your round is worth nothing.',
    scoringLoneFinds:
      'Answers are hidden, and the sheet is worth 100 points shared among them: an obvious one counts one share, a less known one two, a rare one three, and an answer nobody else finds counts double — the sheet still tops out at 100. Hit the black word and your round is worth nothing.',
    scoringSpoken:
      'One team says its answers out loud and somebody from another team ticks them off. The sheet is worth 100 points shared among its answers: an obvious one counts one share, a less known one two, a rare one three. Say the black word and the team’s round is worth nothing.',
    spoken: {
      blackWord: {
        ask: 'Did they say it? Their round ends, worth nothing.',
        confirm: 'They said it',
        keep: 'Not said'
      },
      guessing: 'Out loud: <name>{team}</name>',
      hidden:
        'Hidden, so you can hold the screen up without giving anything away.',
      hide: 'Hide the list',
      keep: 'You keep the list for <name>{team}</name>. Tick each answer you hear.',
      keeper: '<name>{nickname}</name> keeps the list',
      show: 'Show the list',
      yourTeam:
        'Say your answers out loud. <name>{nickname}</name> ticks them off.'
    },
    tagline: 'Hidden answers. One black word.',
    /** A cell's tier said aloud, where the pips show it and the sheet's pay is the seat's own figure. */
    tierOf: 'Tier {tier:number} of {most:number}',
    yours: 'You found it'
  },
  blindtest: {
    answer: {
      anyOrder: 'The title, the artist, or both — as many goes as you like.',
      anyOrderFilm:
        'The film, the composer, or both — as many goes as you like.',
      artistFound: 'Artist ✓',
      bothFound: 'You have both. Sit back.',
      composerFound: 'Composer ✓',
      filmFound: 'Film ✓',
      titleFound: 'Title ✓'
    },
    /**
     * The one screen in the product that admits to being silent. A console that
     * reloaded mid-round never asked the browser for permission, and nothing on
     * the screen would otherwise say so.
     */
    audio: {
      /**
       * What the last press got. Without these the offer above repeats itself
       * for the whole evening and nothing on the screen ever says that every
       * press has already failed.
       *
       * `blocked` names the site's sound permission rather than saying "try
       * again", because the press behind it is always a real gesture — both
       * `unlock()` call sites are synchronous inside `onPress` — so a
       * `NotAllowedError` here is a setting rather than a mistimed press, and
       * pressing again answers it identically for the rest of the evening.
       *
       * All three end on the same way out, so a console that cannot be fixed
       * where it stands is told once what to do instead of three times what
       * went wrong.
       */
      /**
       * A clip the speaker was allowed to play and could not: the file, never
       * the screen, so nothing here asks for a press.
       */
      fault: {
        stalled:
          'The music is stuck loading here. Check this screen’s connection.',
        unreachable:
          'The music would not load here. An ad blocker, the browser’s tracking protection or a network filter often stops it: allow this site, or reveal this one and go on.'
      },
      /**
       * Told to the console about the big screen, which is the one sounding
       * and the one the host is not looking at.
       */
      onWall: {
        blocked:
          'The big screen plays no sound until someone presses Start the music on it.',
        stalled:
          'The music is stuck loading on the big screen. Reveal this one and go on, or check that screen’s connection.',
        unreachable:
          'The big screen could not load the music. An ad blocker, the browser’s tracking protection or a network filter often stops it there: allow this site on that screen, or reveal this one and go on.'
      },
      pause: 'Pause',
      playing: 'The music plays here now.',
      refused: {
        blocked:
          'The browser refused the sound. Allow it for this site, or run the table from another screen.',
        broken:
          'It broke on our side. Try again, or run the table from another screen.',
        unsupported:
          'This screen cannot play the clip. Run the table from another screen.'
      },
      replay: 'From the top',
      resume: 'Resume',
      silent: 'No sound is coming from here.',
      start: 'Start the music'
    },
    clip: 'Round length',
    decade: {
      '1970s': '70s',
      '1980s': '80s',
      '1990s': '90s',
      '2000s': '2000s',
      '2010s': '2010s',
      '2020s': '2020s',
      label: 'Which years'
    },
    deezerCredit: 'Music from Deezer',
    flash: 'Flash',
    genre: {
      '52': 'French songs',
      '106': 'Electro',
      '113': 'Dance',
      '116': 'Rap and hip hop',
      '129': 'Jazz',
      '132': 'Pop',
      '144': 'Reggae',
      '152': 'Rock',
      '165': 'R&B',
      '169': 'Soul and funk',
      '197': 'Latin',
      '464': 'Metal',
      label: 'Which music'
    },
    hearing: {
      flashOf: '{seconds:number}-second flash',
      label: 'What the table hears',
      whole: 'All of it'
    },
    home: {
      description:
        'Three notes are sometimes enough, and the whole table is already hunting. Title, artist, or both: the quickest to know takes the round.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A 30-second extract plays on the screen that carries the table’s sound. The host picks where the music comes from: the charts, the decades, film scores, the classics or any Deezer playlist.',
        points:
          'The title or the artist alone is worth 40 points, both together the round’s full 100. Being right comes first: speed only pays the last tenth, enough to split two players who both knew. The host can switch speed off for a table of children and grandparents.',
        second:
          'Everyone answers on their own screen: type the title and the artist, pick from four suggestions, or buzz and say it out loud for the host to judge. For a film score, name the film.',
        third:
          'Then the answer goes up with the cover, the title and the artist, and the standings move. Played as a flash, the track plays for a second or two and you answer in silence.'
      }
    },
    howTo: {
      buzzer: 'Buzz as soon as you know, then answer out loud.',
      choice: 'Listen, then choose the right title.',
      staked: 'Choose from two or four answers, or write your own.',
      typed: 'Write the title and the artist.',
      typedFilm: 'Write the film and the composer.',
      typedMixed: 'Write the title or the film, and the artist.'
    },
    listening: 'Listening…',
    mixing: {
      crossed: 'Crossed',
      crossedHint: 'Only {genres} tracks from the {decades}.',
      crossedHintEvery: 'Only {genres} tracks, from every decade.',
      label: 'Genres and decades',
      mixed: 'Mixed',
      mixedHint:
        'A {genres} track from today’s charts, or any track from the {decades}.',
      mixedHintEvery:
        'A {genres} track from today’s charts, or any track from any decade.'
    },
    name: 'Blind test',
    oneHearing: 'One hearing only',
    play: 'Play Blind test',
    reveal: {
      title: 'It was'
    },
    scoring: {
      buzzer:
        'First to buzz answers out loud. The host judges the title and the artist, 40 points each and 100 for both — a wrong answer sits you out for the rest of the round.',
      choice:
        'Four choices over the same clip, everyone at once. The right one scores 100 points, and you can change your pick until time runs out.',
      staked:
        'Everyone picks how they answer over the same clip: two choices, four choices, or they type it. The right one scores 40, 60 or 100 points; typed, title or artist alone scores 40. A choice picked can be changed until time runs out; a typed answer goes once.',
      typed:
        'Everyone types, over the same clip. Title or artist alone scores 40 points, and both together score 100.'
    },
    scoringFilm: {
      buzzer:
        'First to buzz answers out loud. The host judges the film and the composer, 40 points each and 100 for both — a wrong answer sits you out for the rest of the round.',
      typed:
        'Everyone types, over the same clip. Film or composer alone scores 40 points, and both together score 100.'
    },
    scoringMixed: {
      buzzer:
        'First to buzz answers out loud: the title and the artist, or the film and the composer when it is a film score. The host judges each, 40 points apiece and 100 for both — a wrong answer sits you out for the rest of the round.',
      typed:
        'Everyone types, over the same clip: the title and the artist, or the film and the composer when it is a film score. Either one alone scores 40 points, and both together score 100.'
    },
    source: {
      catalogue: 'The catalogue',
      chart: 'Top charts',
      children: 'Children’s songs',
      childrenHint: 'Disney, cartoons and nursery rhymes.',
      classics: 'The classics',
      decades: 'Decades',
      film: 'Film scores',
      label: 'Where the tracks come from',
      noneInPlaylist: 'Nothing playable in that playlist. Check the id.',
      noneInSearch: 'Nothing well-known enough matched. Try another search.',
      playlist: 'A Deezer playlist',
      playlistId: 'Playlist id',
      playlistIdHint: 'The number at the end of the playlist’s Deezer address.',
      preview: 'See what that finds',
      query: 'Search for',
      queryHint: 'Your search goes to Deezer, which finds the tracks.',
      ready: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} track ready', other: '{?} tracks ready' } }
      }),
      search: 'A search',
      strands: 'What it draws from',
      wholeCatalogue: 'The whole catalogue'
    },
    tagline: 'Name the track before anyone else.',
    verdict: {
      artistOnly: 'Artist only',
      both: 'Title + artist',
      bothFilm: 'Film + composer',
      composerOnly: 'Composer only',
      filmOnly: 'Film only',
      miss: 'Wrong',
      titleOnly: 'Title only'
    }
  },
  board: {
    at: 'Square {case:number}',
    back: 'Move {team} back a square',
    case: 'Square {case:number} of {length:number}',
    finish: 'Finish',
    fix: 'Fix the squares',
    forward: 'Move {team} forward a square',
    /** Under the whole track, on a screen in the hand when no wall draws the race. */
    lead: {
      ahead: defineTranslation('In front by {gap:plural}', {
        plural: { gap: { one: '{?} square', other: '{?} squares' } }
      }),
      behind: defineTranslation(
        '<name>{leader}</name> in front, {gap:plural} ahead',
        {
          plural: { gap: { one: '{?} square', other: '{?} squares' } }
        }
      ),
      level: 'Level at the front'
    },
    more: '+{count:number}',
    points: 'On points',
    recentre: 'Back to my square',
    rule: {
      answer: 'A right answer moves 3 squares, part of one fewer.',
      noClock: 'Speed never counts.',
      quickest:
        'When several are right, the quickest moves one more if it answered at least 0.3 s before the next.'
    },
    setting: {
      catchUp: {
        hint: 'Whoever is far behind the leader moves one square more on a round they score.',
        label: 'Help whoever is far behind'
      },
      /** The lobby's board preview, which opens the setup on the board's strip. */
      hint: {
        points: 'Points on every screen: the highest total wins.',
        seats:
          'No points: a pawn for every player on a board, moving on after each round.',
        teams:
          'No points: a pawn for every team on a board, moving on after each round.'
      },
      label: 'Play for',
      points: 'Points',
      /** Under each length on the board's strip, which prints the number alone. */
      unit: 'squares'
    },
    standing: '{team}: square {case:number} of {length:number}',
    start: 'Start',
    summary: 'a {length:number}-square board',
    walked: '+{count:number}',
    /** What the round walked a seat's pawn, on the round's podium. */
    walkedSquares: defineTranslation('{count:plural}', {
      plural: { count: { one: '+{?} square', other: '+{?} squares' } }
    }),
    /** Beside the figure a seat's own round token prints alone: what it counts. */
    walkedUnit: defineTranslation('{count:plural}', {
      plural: { count: { one: 'square', other: 'squares' } }
    })
  },
  buzz: {
    action: 'Buzz',
    blocked: {
      host_away: 'The host stepped away. Everything is on hold.',
      round_not_running: 'Waiting for the host',
      someone_else_buzzed: 'Someone got there first',
      you_already_missed: 'You are out for this round',
      your_answer_is_pending: 'Say your answer out loud'
    },
    sendFailed: 'That buzz did not get through. Hit it again.',
    theyBuzzed: '<name>{nickname}</name> buzzed',
    won: 'You are in. Say it out loud'
  },
  buzzer: {
    clearLockouts: 'Let everyone back in',
    home: {
      description:
        'You bring the questions — a charade, a quiz off a sheet of paper, a lesson, whatever the table is up for. Only one thing gets settled here: who was in first. And that is never in doubt.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'The host brings the content: a charade, a quiz off a sheet of paper, a lesson, a game of their own. Here there is only the buzzer.',
        points:
          'A right answer takes the round’s 100 points. The round has no clock, since the host sets the pace, and the board keeps everyone’s score.',
        second:
          'Everyone’s screen becomes a buzzer. Who was first is settled the moment the presses arrive, so there is nothing to argue about.',
        third:
          'Whoever has the floor answers out loud, and the host says right or wrong. The host decides whether a wrong answer sits out the rest of the round, and can reopen the race.'
      }
    },
    howTo: 'Buzz as soon as you have the answer.',
    lockout: 'A wrong answer sits you out',
    name: 'Buzzer',
    play: 'Play Buzzer',
    running: 'Ask away',
    scoring:
      'First in answers out loud, and the host says right or wrong. 100 points for right — and a wrong answer sits you out until they let you back in.',
    tagline: 'Your questions, and a race to the buzzer.'
  },
  challenge: {
    atTheTable: 'Played at the table — the host calls the placings.',
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} home-made line', other: '{?} home-made lines' }
        }
      }),
      spent: 'Home-made lines used up'
    },
    hand: {
      aloud: 'I’ll say it aloud',
      own: 'Yours',
      spent: 'The bank is spent: write the line, or say it aloud.',
      write: 'Write my own',
      writePlaceholder: 'Or write your own…'
    },
    home: {
      description:
        'Cut a vegetable into two halves of the same weight, stack the most raclette potatoes: the challenge is played at the table, away from every screen. The host puts it up on the big screen, says who came first, second and third, and the points land on the board like any round’s.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'The host puts a challenge up on the big screen, typed in or drawn from a list: cut a vegetable into two halves of the same weight, stack the most raclette potatoes.',
        points:
          'First place takes 100 points, second two thirds of that, third one third. In teams, the host places the teams. A challenge slots into a line-up between any other games.',
        second:
          'The table plays it for real, away from every screen. Everyone watches, cheers and argues.',
        third:
          'The host says who came first, second and third, and the points land on the board like any other round’s.'
      }
    },
    howTo: 'Read the challenge and play it at the table.',
    line: {
      aloud: 'Left empty, you say it aloud.',
      description: 'Left empty, the line shown is played — or type your own.',
      label: 'The challenge',
      redeal: 'Deal another line'
    },
    name: 'Challenge',
    own: {
      add: 'Add',
      description:
        'Dealt before the bank, in this order, even on a round that opens by itself. Kept on this device.',
      field: 'Line {index:number}',
      new: 'A new line',
      newPlaceholder: 'Write a line…',
      played: 'Played',
      remove: 'Remove line {index:number}',
      summary: '{count:number} to come',
      title: 'Your lines'
    },
    places: {
      confirm: 'Confirm the placings',
      first: '1st',
      label: 'Placings',
      nobody: 'Nobody wins',
      none: '—',
      second: '2nd',
      third: '3rd'
    },
    play: 'Play Challenge',
    scoring:
      'Played at the table. The host places the first three: 100 points for first, 67 for second, 33 for third — a tie shares its place.',
    tagline: 'Played at the table, counted in the standings.',
    untitled: 'A challenge at the table'
  },
  chat: {
    allows: {
      emotes: 'Emojis',
      everything: 'Text and emojis',
      label: 'Chat',
      nothing: 'Off'
    },
    emote: {
      clap: 'Well done',
      cool: 'Cool',
      cry: 'In tears',
      fire: 'On fire',
      heart: 'Heart',
      laugh: 'Laughing',
      scream: 'Scared',
      think: 'Thinking'
    },
    field: 'Your message',
    label: 'Chat',
    opens: {
      always: 'All the time',
      alwaysHint: 'Somebody can give the answer away during a round.',
      betweenRounds: 'Between rounds',
      label: 'When'
    },
    send: 'Send'
  },
  compose: {
    addGame: 'Add a game',
    count: defineTranslation('{games:plural} · {rounds:plural}', {
      plural: {
        games: { one: '{?} game', other: '{?} games' },
        rounds: { one: '{?} round', other: '{?} rounds' }
      }
    }),
    entry: {
      drag: 'Move {name}',
      duplicate: 'Duplicate {name}',
      remove: 'Delete {name}'
    },
    lid: {
      caption: 'Compose',
      name: 'Your line-up'
    },
    name: {
      label: 'Line-up name',
      placeholder: 'My line-up'
    },
    or: 'or',
    order: 'Games, in order',
    play: 'Play',
    save: 'Save',
    saved: 'Saved',
    shelf: {
      done: 'OK',
      removeOne: 'Remove one {name}',
      title: 'Add'
    },
    startFrom: 'Start from',
    table: 'Rules',
    templateName: '{name}, my way'
  },
  connection: {
    closed: 'Reconnecting',
    connecting: 'Connecting',
    latency: '· {milliseconds:number} ms',
    open: 'Connected',
    refused: 'Disconnected',
    updating: 'Updating'
  },
  /**
   * These three sentences are not blurb. CC BY-SA 4.0 §3(a)(1)(B) asks that a
   * modification be indicated, and it is the one item on that list owed
   * whatever the upstream supplied — so each has to stay true to what the
   * ingestion in `apps/server/scripts/` actually does to that bank.
   */
  credits: {
    enable:
      'Its words of two to nine letters were kept, written in capitals, as every word a player may try in English.',
    flagIcons:
      'Each flag is drawn as it ships, renamed after its own drawing rather than its country, with the country code written inside each file replaced, so the file a screen is sent says nothing of the answer. Seven flags drawn exactly like another country’s were left out.',
    frequencyWords:
      'Its Portuguese word counts, taken from film subtitles, rank the hidden words into three levels and pick the long words a table would know on the reveal; no word is taken from it.',
    lexique:
      'Every form was written in the capitals A to Z — accents dropped, Œ and Æ spelled as two letters — and the ones holding a hyphen, an apostrophe or a space were left out, as were the ones shorter than two letters or longer than nine. The words a hidden word is drawn from are its nouns, adjectives and infinitives of five to eight letters, ranked by how often films say them, minus crude words and a few a reading judged unfit.',
    licences: {
      publicDomain: 'Public domain',
      scowl: 'SCOWL licence'
    },
    mintaka:
      'It supplies questions and no wrong answers at all, so the three candidates beside each right one were built here, out of entities Wikidata files under the same kind as the answer and that are read about roughly as much in French. Five of its eight rubrics were kept and mapped onto the subjects used here, along with four of its nine question shapes — the others name their own candidates in the question, accept more answers than they record, or ask in two hops. Questions that name the present were left behind, the corpus being fixed at October 2021. Of what remained, only the ones whose answer and whose subject have a French Wikipedia article people actually read were banked, and no answer comes up more than five times in one subject. Some of its questions were translated into European Portuguese, leaving out what only one country knows.',
    mmmlu:
      'A professional French translation of MMLU, a benchmark rather than a quiz, filtered to trivia: only the subjects a table can play were kept, and within them only the questions a reading judged a table could answer. Some questions were reworded or corrected and some wrong answers replaced.',
    natura:
      'Every stem was unfolded through its affix rules into the forms it accepts, in the spelling of the 1990 agreement, and each form written in the capitals A to Z — accents and the cedilla dropped. Proper names, abbreviations and forms holding a hyphen were left out, as were the ones shorter than two letters or longer than nine. The hidden words are drawn from its common nouns, adjectives and infinitives of five to eight letters, ranked by how often films say them, minus crude words and a few a reading judged unfit.',
    openquizzdb:
      'Its rubrics were mapped onto the subjects used here, its anecdotes kept as the line shown once an answer is public, and its adult-rated questions marked so the host can leave them out. Questions that did not carry exactly three wrong answers were left behind, as were the ones whose wrong answers cannot be told from the right one once written down. One answer spelled against its own anecdote was corrected. Some of its questions were translated into European Portuguese, leaving out what only one country knows.',
    opentdb:
      'Its text arrives HTML-encoded and was decoded, its categories were mapped onto the subjects used here, and questions that did not carry exactly three wrong answers were left behind, as were the ones whose wrong answers cannot be told from the right one once written down. Some of its questions were translated into European Portuguese, leaving out what only one country knows.',
    others: {
      ai: 'Much of what Mêlée writes itself — the questions and puzzles no source above is credited for, the themes, lines and clues of its games, and every European Portuguese translation — was written with an AI model, Claude, made by Anthropic. It was checked before it shipped; the Portuguese by the model alone, since Mêlée’s publisher does not read Portuguese.',
      deezer:
        'The blind test’s clips, covers and track names come from <deezer>Deezer</deezer>, played and shown as Deezer serves them.',
      heading: 'Typefaces, icons, map, music and writing',
      notices:
        'The full licence texts are kept in two files: <libraries>the open-source libraries</libraries> Mêlée is built with, and <data>the flags, questions and words</data> it ships.'
    },
    photographs: 'Photographs',
    photographsChanges:
      'Each photograph is resized to 640 pixels on its longer side and saved as WebP; nothing else is changed.',
    polyfact:
      'It is built from Wikidata in fourteen question shapes, and seven of them were kept and mapped onto the subjects used here — the others ask about hamlets nobody has heard of, or give the answer away in the question. Of what remained, only the questions whose subject and whose four candidates all have a French Wikipedia article people actually read were banked. A wrong answer the source leaned on far too often was swapped for one it had barely used, and questions whose wrong answers cannot be told from the right one once written down were left behind.',
    scowl:
      'Its three smallest sizes give the words a hidden word is drawn from in English: the ones of five to eight letters, in lowercase and found in ENABLE, never an inflected form, minus its own lists of slurs and profanity and a few more a reading judged unfit. The size a word comes from says how hard it is.',
    shareAlike:
      'The assembled question bank and the English and French word banks are shared under CC BY-SA 4.0, the Portuguese word bank under LGPL 2.1, and the code that assembles them is open.',
    title: 'Credits',
    vikidia:
      'Its quizzes are written in wikitext and were parsed line by line into a question, an answer and three wrong answers. Each of its pages was mapped by hand onto one of the subjects used here, the wiki having no rubrics to fold; the ones about the wiki itself were left out. Questions carrying fewer than four candidates, questions with several right answers, and questions whose whole point is a mathematical formula, a piece of code or a picture were left behind. Templates carrying a unit or a quotation were replaced by what they print. Every question kept was read once: the false ones were removed, the ones whose wording no longer named its own subject were completed, and the ones that can only be won by picking were marked. Some of its questions were translated into European Portuguese, leaving out what only one country knows.',
    whatChanged: 'What we changed'
  },
  error: {
    already_buzzed: 'Someone got there first.',
    api: {
      rate_limited: 'That is a lot of tables. Wait a minute and retry.',
      rejected: 'That did not go through. Try again.',
      unexpected_response: 'We did not know what to make of that. Try again.',
      unreachable: 'We cannot reach Mêlée. Try again in a moment.'
    },
    chat_too_fast: 'Wait a moment before sending another.',
    colour_still_shown: 'Wait for the colour to hide before sending yours.',
    colour_taken: 'Somebody just took that piece — pick another.',
    false_start: 'Too soon. Wait for the change.',
    host_already_connected: 'Someone is already running this table.',
    host_away: 'The host stepped away. The round is waiting for them.',
    host_only_action: 'Only the host can do that.',
    host_reconnecting:
      'This table has just lost its host, and is waiting for them.',
    illegal_move:
      'That move is not possible: your board has been brought up to date.',
    internal_error: 'Something broke on our side. Try again.',
    invalid_calculation:
      'Those tiles cannot make that: a tile used twice, a subtraction below one or a division with a remainder.',
    invalid_message: 'We did not understand that. Try again.',
    joined_mid_round: 'You are in from the next round.',
    judging_round: 'You are judging this round, and play again from the next.',
    letter_not_in_draw:
      'That word takes a letter the draw does not hold, or one more often than it was drawn.',
    music_source_unavailable:
      'Deezer, where the music comes from, is not answering. It is not your speakers: try again in a moment.',
    nickname_kept_for_guests: 'That nickname is kept for guests.',
    nickname_of_away_seat:
      'A seat under this name is waiting for its player, whose screen went away.',
    nickname_taken: 'Someone already took that nickname.',
    no_content_available: 'Nothing left to play. Try other settings.',
    no_game_chosen: 'Pick a game first.',
    not_in_dictionary: 'Not in the dictionary.',
    not_one_word: 'One word, letters only.',
    not_your_turn: 'This round is a duel between two other players.',
    opened_elsewhere: 'Your seat is open on another screen now.',
    pairing_not_found:
      'That screen code has expired. Open the screen again for a new one.',
    player_locked_out: 'You are out for this round.',
    pot_not_climbing: 'The pot is not climbing yet. Wait for it to start.',
    protocol_version_mismatch: 'This page is out of date. Reload it.',
    rate_limited: 'That is a lot at once. Wait a moment and retry.',
    removed_by_host: 'The host removed you from the table.',
    room_closed: 'The host closed the table.',
    room_full: 'That table is full.',
    room_not_found: 'No table under that code.',
    room_paused: 'The game is paused. Wait for the host.',
    room_plays_aloud: 'This table answers aloud, with no screen to join on.',
    screen: {
      build: 'build {build}',
      description:
        'The game hit something it could not carry on from. Reloading almost always fixes it — and if the site updated while this tab was open, it always does.',
      reload: 'Reload the page',
      report: "We've already got the report:",
      title: 'Something broke'
    },
    sheet_not_full:
      'Every line needs a word on the letter before calling stop.',
    spoken_needs_two_teams:
      'Team by team needs two teams with somebody in each.',
    stale_round: 'That round is already over.',
    teams_locked: 'The teams cannot change that way now.',
    vote_finished: 'You said you were done: your vote is in.',
    wall_dismissed: 'The host let this screen go.',
    wall_not_paired:
      'This screen is not paired. Pair it from the device running the table.',
    wrong_first_letter: 'The word starts with the letter shown.',
    wrong_length: 'Not the right number of letters.',
    wrong_phase: 'Too late, the game has moved on.'
  },
  estimate: {
    answer: {
      label: 'Your estimate',
      send: 'Send',
      sent: 'Your estimate is in. Waiting for the others.'
    },
    asks: {
      area: {
        city: 'How large is this town?',
        country: 'How large is this country?',
        department: 'How large is this department?',
        region: 'How large is this region?'
      },
      elevation: { mountain: 'How high is this mountain?' },
      height: { building: 'How tall is this building?' },
      length: { river: 'How long is this river?' },
      population: {
        city: 'How many people live in this city?',
        country: 'How many people live in this country?',
        department: 'How many people live in this department?',
        region: 'How many people live in this region?'
      },
      price: { item: 'How much does it cost?' }
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} home-made number', other: '{?} home-made numbers' }
        }
      }),
      spent: 'Home-made numbers used up'
    },
    format: {
      estimate: 'Estimate',
      higherlower: 'Higher or lower',
      label: 'Format'
    },
    home: {
      description:
        'A question whose answer is a number — how many people live in Japan, how high is Mont Blanc, what a PlayStation 5 cost at launch — and everyone types an estimate. Nobody has to know: the closer, the more it pays, and the reveal lines every guess up against the truth. Or two at once — two cities, two rivers — and all it takes is saying which one is bigger.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A question whose answer is a number comes up: how many people live in Japan, how high Mont Blanc is, what a PlayStation 5 cost at launch.',
        points:
          'The exact figure is worth 100 points, and the further off, the less it pays, as a proportion, so missing by half weighs the same on a population as on a height. Three times too high or too low scores nothing. In Higher or lower, every right pick scores.',
        second: 'Everyone types an estimate. Nobody has to know.',
        third:
          'The answer lines every guess up against the true figure. Higher or lower is played from the same box: two cities, two rivers, and all you say is which one is bigger.'
      }
    },
    howTo: 'Write a number. The closest scores the most.',
    line: {
      divided: '÷{factor}',
      times: '×{factor}'
    },
    name: 'Close enough',
    /** A number the evening asked in its own unit, which is written as given. */
    ownUnit: '{value} {unit}',
    play: 'Play Close enough',
    reveal: {
      over: 'Too high · ×{factor}',
      spotOn: 'Spot on',
      under: 'Too low · ÷{factor}',
      yours: 'You said {guess}'
    },
    roundDuration: 'Time to estimate',
    scoring:
      'A question whose answer is a number, and everyone types an estimate. Spot on scores 100 points, falling to nothing at three times off, either way — the closer, the more. No bonus for speed.',
    tagline: 'Nobody knows. Who comes closest?',
    /** What the host ticks to choose the questions, each a measure rather than a source. */
    topics: {
      area: 'Areas',
      height: 'Heights',
      label: 'Questions on',
      length: 'Lengths',
      population: 'Populations',
      price: 'Prices'
    },
    unitNames: {
      euros: '€',
      kilometres: 'km',
      metres: 'm',
      people: 'people',
      squareKilometres: 'km²'
    },
    units: {
      euros: '€{value}',
      kilometres: '{value}\u00a0km',
      metres: '{value}\u00a0m',
      people: '{value} people',
      squareKilometres: '{value}\u00a0km²'
    }
  },
  /** The page a line-up shared as a link opens on. */
  eveningLink: {
    documentTitle: '{name} — Mêlée',
    open: 'Open a table',
    save: 'Save',
    saved: 'Saved',
    /** Under the save press once the line-up is kept. */
    savedWhere: 'It waits on the home page, under “Your line-ups”.',
    unreadable: {
      description:
        'The link was probably cut short on its way here. Ask for the whole of it again.',
      documentTitle: 'Link cut short — Mêlée',
      title: 'This line-up won’t open'
    }
  },
  fiveclues: {
    answer: {
      animal: 'An animal',
      character: 'A character',
      country: 'A country',
      film: 'A film',
      landmark: 'A landmark',
      person: 'A person'
    },
    climbing: '{count:number} still climbing',
    clue: {
      area: 'land',
      capital: 'Capital',
      inhabitants: 'inhabitants',
      reference: 'Compared with'
    },
    clueDuration: 'Time per clue',
    home: {
      description:
        'A country, a person, a film, a character, an animal or a landmark hides behind five clues, from the hardest to the most obvious. The whole table climbs the ladder a clue at a time, one answer a clue. Find it on the first and it pays the most; wait for the last and it pays the least.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'Something is hidden: a country, a person, a character, a film, an animal or a landmark.',
        points:
          'Found on the first clue it pays 100 points, then 80, 60, 40 and 20. Players who find it on the same clue are split by speed, but the slowest on one clue still beats the quickest on the next.',
        second:
          'Five clues open one after another on every screen, from the hardest to the most obvious. You get one answer per clue.',
        third:
          'When you pick from four choices, you can change your mind until the next clue, but a wrong pick puts you out for the round. When you type or buzz, you try again on the next clue.'
      }
    },
    howTo: 'Read the clues and find the answer as early as you can.',
    kind: {
      cities: 'Cities',
      comparison: 'Compared size',
      flag: 'Flag and capital',
      image: 'Picture',
      outline: 'Outline',
      text: 'Clue'
    },
    name: 'Five clues',
    outCount: defineTranslation('{count:plural}', {
      plural: { count: { other: '{?} out' } }
    }),
    play: 'Play Five clues',
    rung: 'Clue {index:number}, worth {worth:number}',
    scoring:
      'The earlier the clue you find it on, the more you score: 100 points on the first, then 80, 60, 40 and 20 on the last.',
    subjects: {
      animal: 'Animals',
      character: 'Characters',
      country: 'Countries',
      film: 'Films',
      label: 'Hidden',
      landmark: 'Landmarks',
      person: 'People'
    },
    tagline: 'Name it before anyone else.',
    you: {
      found: 'Found on clue {index:number}',
      held: 'One guess a clue. Next try on clue {index:number}',
      heldLast: 'One guess a clue, and that was the last',
      kept: 'Answer kept until the next clue. Press it again to cancel it.',
      keptLast: 'Answer kept until time runs out. Press it again to cancel it.',
      lockedLast: 'Wrong, and no clue is left',
      lockedUntil: 'Wrong. You buzz again on clue {index:number}',
      out: 'Out: wrong pick'
    }
  },
  /** What every game’s own page says around that game’s rules. */
  gamePage: {
    howToPlay: 'How to play',
    needs: 'What you need',
    needsText:
      'One big screen shows the game and its QR code: a TV, a laptop or a projector. Everyone else joins from whatever they have to hand, a phone, a tablet or a computer, by scanning the QR code or typing the four-character code. Nothing to install and no account to create. Up to 24 players, on their own or in teams, and the host can take a seat and play too.',
    otherGames: 'The other games',
    points: 'Points',
    round: 'A round, step by step'
  },
  higherlower: {
    answer: {
      counter: 'Pair {index:number} of {count:number}',
      sent: 'Your pick is in. Waiting for the others.'
    },
    asks: {
      area: {
        city: 'Which town covers more ground?',
        country: 'Which country is larger?',
        department: 'Which department is larger?',
        region: 'Which region is larger?'
      },
      elevation: { mountain: 'Which mountain is higher?' },
      height: { building: 'Which building is taller?' },
      length: { river: 'Which river is longer?' },
      population: {
        city: 'Which city has more people?',
        country: 'Which country has more people?',
        department: 'Which department has more people?',
        region: 'Which region has more people?'
      },
      price: { item: 'Which costs more?' }
    },
    dealt: 'Two names. Which is bigger?',
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} home-made pair', other: '{?} home-made pairs' }
        }
      }),
      spent: 'Home-made pairs used up'
    },
    home: {
      description:
        'Two cities, two rivers, two mountains: which one has more people, which is longer, which is higher? One pair a round, one pick, and the reveal puts both numbers up.'
    },
    howTo: 'Read the question and choose one of the two answers.',
    name: 'Higher or lower',
    play: 'Play Higher or lower',
    reveal: {
      higher: 'the bigger one',
      score: '{right:number} of {count:number} right',
      yourPick: 'your pick'
    },
    roundDuration: 'Time to pick',
    scoring:
      'Two things of the same kind — two cities, two rivers, two mountains — and you pick the bigger one. A right pick scores 100 points.',
    tagline: 'Two names. Which one is bigger?'
  },
  home: {
    /** The press that ticks every game of one family, or unticks them once all are. */
    allOfFamily: 'All',
    /** The rows the shelf groups its games into. */
    families: {
      culture: 'Culture',
      instinct: 'Instinct',
      logic: 'Logic',
      table: 'About you',
      words: 'Words'
    },
    /** Over the games with no content of their own, shelved under the families. */
    hostTools: 'You bring the questions',
    opening: 'Opening the table…',
    openWith: defineTranslation('Open a table · {count:plural}', {
      plural: {
        count: { one: '{?} game', other: '{?} games', zero: 'no game' }
      }
    }),
    /** When the last table on a line-up was played, on its ticket. */
    played: {
      days: defineTranslation('Played {when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'day' } }
      }),
      months: defineTranslation('Played {when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'month' } }
      }),
      weeks: defineTranslation('Played {when:relative}', {
        relative: { when: { numeric: 'auto', unit: 'week' } }
      })
    },
    /** Under the statement, on a first visit: what it costs to try, in three answers. */
    promise: 'Free · No account · Nothing to install',
    resume: 'Back to table',
    /** The press that asks again for a table the room service refused. */
    retryOpening: 'Try again',
    /** On a spine's end, the link to that game's own page and its rules. */
    rules: 'Rules',
    /** The same link said in full, the spine's game named. */
    rulesOf: 'Rules of {game}',
    /** A ticket's star, pressed when the line-up is saved, which leads the row. */
    saveLineUp: 'Save “{name}”',
    shelf: 'Or your own games',
    /** Under the wordmark, on a first visit only: what the product is, in one sentence. */
    statement: 'Games to play together, everyone on their own screen.',
    tickAll: 'Tick all',
    /** What a family’s press is heard as. */
    tickFamily: 'Tick all of {family}',
    title: 'Mêlée',
    untickAll: 'Untick all',
    /** The row of line-ups the host starred or played on this machine. */
    yourLineUps: {
      copyLink: 'Copy the link to “{name}”',
      edit: 'Edit “{name}”',
      editTip: 'Edit',
      forget: 'Forget “{name}”',
      forgetTip: 'Forget',
      /** A played line-up's name, its first games then how many it leaves out. */
      gamesAndMore: defineTranslation('{games} and {count:plural}', {
        plural: { count: { other: '{?} more' } }
      }),
      played: 'Played recently',
      putBack: 'Put it back',
      remove: 'Remove “{name}”',
      removed: '“{name}” removed',
      removeTip: 'Remove',
      saveTip: 'Save',
      title: 'Your line-ups'
    }
  },
  host: {
    answered: defineTranslation('{count:plural} of {total:number} in', {
      plural: { count: { other: '{?}' } }
    }),
    answerMode: {
      buzzer: 'First to buzz',
      calculation: 'Make the number',
      choice: 'Four choices',
      colour: 'Rebuild the colour',
      flip: 'Turn over cards',
      label: 'How to answer',
      letters: 'Make the longest word',
      match: 'Think like the table',
      move: 'Move the match',
      number: 'Type a number',
      order: 'Put them in order',
      pairs: 'Pick the bigger one',
      point: 'Pin it on the map',
      size: 'Resize to scale',
      solve: 'Solve the puzzles',
      spoken: 'Team by team',
      staked: 'Your call',
      tap: 'Catch the squares',
      typed: 'Type it',
      vote: 'Vote for someone',
      word: 'Find the word'
    },
    answerWindow: {
      label: 'Time to answer after a buzz'
    },
    /** A seat taken while a game runs, said for a few seconds and gone. */
    arrival: '<name>{nickname}</name> joins',
    autoAdvance: 'Time before the next round',
    backToRoom: 'Back to the table',
    changeGame: {
      confirm: 'Change',
      label: 'Change game',
      warning:
        'Everyone keeps their seat, and the scores start again from zero.'
    },
    closeRoom: {
      confirm: 'Close',
      label: 'Close the table',
      warning: 'Everyone is sent out, and the code stops working.'
    },
    countdown: 'Countdown',
    difficulty: {
      easy: 'Easy',
      evening: 'Level for every game',
      hard: 'Hard',
      label: 'Level',
      mixed: 'Mixed'
    },
    endGame: {
      confirm: 'End',
      label: 'End the game',
      warning: 'Straight to the final standings.'
    },
    evening: {
      actions: 'Options for {name}',
      add: 'Add a game',
      addHint: 'Another game, or the same one set up differently',
      challengeLine:
        'Its line is picked when its round comes up, from three: your own lines first, then the bank.',
      chance: {
        among: defineTranslation('among {count:plural}', {
          plural: { count: { one: '{?} game', other: '{?} games' } }
        }),
        drawn: '{count:number} by chance',
        endless: 'Then by chance',
        over: defineTranslation('{total:plural}', {
          plural: {
            total: {
              one: 'too many for {?} round',
              other: 'too many for {?} rounds'
            }
          }
        }),
        overHint: 'Every planned game is played once, so it needs more rounds.',
        race: 'Then by chance, until someone gets home',
        raise: 'Make it {count:number}'
      },
      detail: {
        allSubjects: 'Every subject',
        drawnCategories: '{count:number} categories drawn',
        everyDecade: 'Every decade',
        loneFinds: 'A lone find pays double',
        oneGo: 'One go each',
        openField: 'Unlimited tries',
        playlist: 'Deezer playlist {id}',
        search: '“{query}”',
        swatch: 'Shown {shown:number}s, {rebuild:number}s to rebuild',
        without: 'No {letters}'
      },
      drag: 'Move round {number:number}, {name}',
      draw: {
        add: 'Add a game to the draw',
        addHint: 'Drawn only, without a planned round',
        brought:
          'A game you bring the content for is played once, so it is never drawn.',
        empty: 'No game in the draw: any planned game can come up.',
        heading: 'Drawn by chance',
        inDraw: 'Drawn',
        inDrawNamed: '{name} in the draw',
        onlyDrawn: 'Drawn only',
        said: 'Every round past the planned ones is drawn among these games.',
        takeOut: 'Take {name} out of the draw'
      },
      duplicate: 'Duplicate',
      earlier: 'Earlier',
      fills: 'Fills the rest',
      fixed: 'Already played: it no longer changes.',
      fold: {
        fewer: 'Show fewer',
        more: defineTranslation('{count:plural}', {
          plural: {
            count: { one: 'Show the next one', other: 'Show the next {?}' }
          }
        })
      },
      later: 'Later',
      next: 'Still to come',
      once: 'Played once',
      order: {
        balanced: 'Balanced',
        hint: {
          balanced: 'The games take turns, never the same one twice in a row.',
          random: 'Each round draws a game, and the same one may come back.'
        },
        label: 'Order',
        random: 'At random'
      },
      pastThePlan: {
        draw: 'Draw',
        hint: {
          draw: 'Once the list is played, each round draws a game.',
          repeat: 'Once the list is played, it plays again in the same order.'
        },
        label: 'After the list',
        repeat: 'From the top'
      },
      pick: 'Add a game',
      pickHint:
        'A game you bring the content for is played once. The others fill the rounds you have not prepared.',
      planned: defineTranslation('{count:plural}', {
        plural: { count: { one: 'Planned', other: 'Planned {?}×' } }
      }),
      rounds: 'Planned games',
      settings: 'Set up',
      span: {
        all: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: '{?} round',
              other: '{?} rounds'
            }
          }
        }),
        endless: 'until you stop',
        from: 'from round {from:number}',
        last: 'round {number:number}',
        race: 'until someone gets home',
        rest: 'rounds {from:number} to {to:number}'
      },
      stamp: {
        beyond: 'Past the end',
        count: '{count:number}×',
        first: 'First',
        next: 'Next',
        now: 'Now',
        once: 'Once',
        played: 'Played'
      },
      takenOut: '{name} taken out',
      undo: 'Undo'
    },
    eveningEnd: {
      finish: 'Finish',
      finishSummary: 'First home wins',
      hint: {
        countOnTrack:
          'Reaching the end does not stop it: you wait there for the last round.',
        finish: 'The game stops as soon as someone reaches the last square.'
      },
      label: 'Game ends'
    },
    familyFriendly: {
      hint: {
        off: 'The quiz may land on questions meant for adults.',
        on: 'No question meant for adults.'
      },
      label: 'Family-friendly',
      summaryOff: 'adult questions in'
    },
    final: {
      nobody: 'Nobody scored'
    },
    game: {
      label: 'What we’re playing',
      prompt: 'Pick a game to plan it. You can add others to play in a row.'
    },
    holdReveal: 'Wait',
    homeContent: {
      music: {
        FRA: {
          beside: 'Mixed in',
          hint: {
            beside: 'French music among the rest.',
            none: 'No French playlist.',
            only: 'Only French music, while it lasts.'
          },
          label: 'French music',
          none: 'None',
          only: 'Only'
        },
        PRT: {
          beside: 'Mixed in',
          hint: {
            beside: 'Portuguese music among the rest.',
            none: 'No Portuguese playlist.',
            only: 'Only Portuguese music, while it lasts.'
          },
          label: 'Portuguese music',
          none: 'None',
          only: 'Only'
        }
      },
      questions: {
        FRA: {
          beside: 'Mixed in',
          hint: {
            beside: 'Questions about France among the others.',
            none: 'No question specific to France.',
            only: 'Only questions about France, while they last.'
          },
          label: 'Questions about France',
          none: 'None',
          only: 'Only'
        },
        PRT: {
          beside: 'Mixed in',
          hint: {
            beside: 'Questions about Portugal among the others.',
            none: 'No question specific to Portugal.',
            only: 'Only questions about Portugal, while they last.'
          },
          label: 'Questions about Portugal',
          none: 'None',
          only: 'Only'
        }
      }
    },
    hostDecides: 'You decide',
    inPlay: defineTranslation('{count:plural} of {total:number} in play', {
      plural: { count: { other: '{?}' } }
    }),
    /** Over the games the host judges however they are answered, last in the list to pick from. */
    judgedGames: 'You judge these games, so you sit them out.',
    /** On a judged answer mode. */
    judgedMark: {
      host: 'Host judges',
      you: 'You judge, sitting out'
    },
    judgesGames:
      'You judge {games} yourself: if you play too, you sit those rounds out.',
    keepPlaying: 'Keep playing',
    lineUp: {
      takeOut: 'Take it out'
    },
    needsGame: 'Pick what the table is playing',
    needsPlayer: 'You need at least one at the table',
    /** Beside *Next round*: opens it as two seats of two teams head to head, the room watching. */
    nextDuel: 'As a duel',
    nextRound: 'Next round',
    onTrial: 'On trial',
    /**
     * The console's own panel, behind a press of its own in the corner on a
     * desk — `label`, the panel's name too — or its screens behind a tab bar
     * below that width. `stage` is the bar's first tab, the game itself.
     */
    panel: {
      close: 'Close the panel',
      fold: 'Fold the panel',
      label: 'Settings',
      /** Past the lobby, in place of the teams and the board the server no longer lets change. */
      settled: 'Settled for this game',
      tabs: {
        game: 'Games',
        players: 'Players',
        room: 'Room',
        stage: 'Play',
        table: 'Rules'
      },
      unfold: 'Keep the panel beside'
    },
    /** The reveal of a turn with another team still to play its round. */
    playAgain: 'Play again',
    players: {
      count: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} player', other: '{?} players' } }
      }),
      remove: 'Remove from the table',
      removeNamed: 'Remove <name>{nickname}</name>'
    },
    /** The console laid out in three zones while a wall shows the game. */
    podium: {
      /** Names the roster's row menu, whose trigger is a bare glyph. */
      actions: '{nickname}, {standing}: change or remove',
      change: '{nickname}, {standing}: change',
      empty:
        'Nobody yet. Read {code} aloud, or show the QR code on the big screen.',
      /** The roster's summary on a narrow screen, after its first three seats. */
      more: '+{count:number}',
      roster: 'Players',
      settings: 'Settings',
      tied: 'tied'
    },
    /**
     * Points by hand, for a bonus nobody planned or a challenge played at the
     * table. `give` and `take` name a row's +1 and −1 for whoever cannot see the
     * name they sit beside.
     */
    points: {
      add: 'Add',
      amount: 'How many',
      erase: 'Erase',
      give: 'One point more for {name}',
      label: 'Points',
      oneLess: '−1',
      oneMore: '+1',
      remove: 'Take off',
      take: 'One point less for {name}',
      unit: 'points'
    },
    ready: {
      everyone: 'Everyone’s ready',
      hostAlone: {
        hint: {
          off: 'Once the whole table is ready, the game starts, moves on, shows the results and plays again on its own.',
          on: 'Nobody is asked whether they’re ready: the game, each round, the results and a replay start when you start them.'
        },
        label: 'You start everything'
      }
    },
    recovery: {
      action: 'Run the table from here',
      description: 'It is in the console’s Room tab, under This screen.',
      field: 'Recovery code',
      hint: 'Type it elsewhere to run the table from there.',
      invalid: 'That is not a recovery code.',
      refused: 'That code does not match this table.',
      retry: 'Try again',
      reveal: 'Show the recovery code'
    },
    reveal: 'Give it away',
    /** The console’s Room tab: the table drawn from above, each shape the button for what it does. */
    roomScene: {
      here: {
        mark: 'Here',
        name: 'This screen',
        playsToo: 'You play on it too.',
        runs: 'This screen runs the table.',
        showsGame: 'It shows the game and plays the sound.',
        state: 'you run it'
      },
      label: 'The table from above',
      seat: {
        betweenRounds: 'You can take a seat between two rounds.',
        free: 'free',
        launchSeats:
          'Nobody has sat down yet: starting the game gives you a seat.',
        lines:
          'You run the table without playing. Take a seat to answer from this screen, as everyone does from theirs.',
        name: 'Your seat',
        title: 'Play too',
        titleTaken: 'Your seat at the table'
      },
      sound: {
        everywhere: 'Every screen',
        here: 'Here',
        identify: 'Show which screen is which',
        playsOn: 'Played on',
        title: 'The sound',
        wall: 'The big screen',
        wallNumbered: 'Screen {number:number}'
      },
      table: {
        count: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: '{?} player',
              other: '{?} players'
            }
          }
        }),
        empty: 'Nobody at the table yet',
        emptyButYou: 'Nobody else at the table yet'
      },
      wall: {
        anotherLines:
          'It shows the game too. Open Mêlée on it, choose “Become the big screen”, then type the code it shows here.',
        anotherTitle: 'One more screen',
        dismiss: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: 'Let the big screen go',
              other: 'Let the big screens go'
            }
          }
        }),
        linesOff:
          'For now, this screen shows the game and plays the sound. Nothing else is needed: the table plays fine like this.',
        linesOn: defineTranslation('{count:plural}', {
          plural: {
            count: {
              one: 'It shows the game. This screen keeps the controls.',
              other: 'They show the game. This screen keeps the controls.'
            }
          }
        }),
        name: 'The big screen',
        off: 'none for now',
        on: defineTranslation('{count:plural}', {
          plural: { count: { one: 'connected', other: '{?} connected' } }
        }),
        pairLines:
          'Open Mêlée on it and choose “Become the big screen”, then type the code it shows here.',
        pairTitle: 'A screen nearby',
        tabTitle: 'Or a tab of this one',
        titleOff: 'Put the game on another screen',
        titleOn: 'The big screen'
      }
    },
    roundCount: {
      open: 'No end',
      openSummary: 'Until you stop',
      summary: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} round', other: '{?} rounds' } }
      })
    },
    rounds: 'Rounds',
    saved: {
      door: 'Saved line-ups',
      doorCount: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} saved', other: '{?} saved' } }
      }),
      doorEmpty: 'Save this one to run it again another time',
      empty:
        'No line-up saved yet. Name this one to run it again another time.',
      endless: 'No end',
      export: 'Export',
      forget: 'Forget {name}',
      heading: 'Saved line-ups',
      import: 'Import',
      imported: defineTranslation('{evenings:plural}, {lines:plural}.', {
        plural: {
          evenings: {
            one: '{?} line-up imported',
            other: '{?} line-ups imported',
            zero: 'No line-up imported'
          },
          lines: {
            one: '{?} new line added',
            other: '{?} new lines added',
            zero: 'no new line'
          }
        }
      }),
      importRefused: 'This file is not a Mêlée export.',
      inLobby: 'A saved line-up is run before the first round.',
      loaded: 'Running “{name}”',
      name: 'Name this line-up',
      replace: 'Replace',
      replaces:
        'A line-up is already saved under this name: this one takes its place.',
      rounds: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} round', other: '{?} rounds' } }
      }),
      run: 'Run {name}',
      save: 'Save it',
      savedOver: '“{name}” is up to date',
      saveOver: 'Save over it',
      saveOverNamed: 'Save over “{name}”'
    },
    seat: {
      action: 'Take a seat',
      /**
       * What the seat costs, which is not the same thing in a game with no
       * answer to hold back: there the screen is the whole of it, and promising
       * a hidden answer would name something the round does not have.
       */
      cost: {
        hiddenAnswer: 'You stop seeing the answer before everyone else.',
        sharedScreen: 'You race on the big screen.'
      },
      label: 'Play from this screen, as',
      leave: 'Give up the seat',
      offer: 'Play from this screen',
      sittingOut: 'You judge this round, and play again from the next.',
      taken: 'You are playing as <name>{nickname}</name>.',
      /**
       * Why there is no seat here, one line per `SeatWithheldReason`. `mode`
       * names the way out rather than the rule, because the strip that undoes
       * it is on the same screen a few lines up.
       */
      withheld: {
        aloud:
          'The teams answer aloud and you judge them, so there is no seat here.'
      }
    },
    seatCap: {
      tag: '{cap:number} at most',
      warning:
        '{seats:number} in the room: {cap:number} at most a round, everyone in turn.'
    },
    seeResults: 'See the results',
    setup: {
      group: {
        room: 'The room',
        table: 'The rules'
      },
      roundInPlay: 'Changes apply from the next round',
      summary: {
        holdOpen: 'Next round when you say'
      }
    },
    skipRound: 'Skip this round',
    speedBonus: {
      hint: {
        off: 'Only the right answer counts: it scores the full 100.',
        on: 'A perfect answer scores 90, and giving it early adds up to 10.'
      },
      label: 'Speed bonus',
      summaryOff: 'no speed bonus'
    },
    standings: 'Standings',
    startGame: 'Gather round',
    /** The room's own screen while the teams sit down: the evening's card and the trays under it. */
    table: {
      arrivals: {
        chosen: '{count:number} at the table, picking their teams',
        drawn: '{count:number} at the table, waiting for the draw',
        seats: '{count:number} at the table, each with a pawn on Start'
      },
      evening: 'Team games',
      eveningSeats: 'Party games',
      /** The seats a list on the wall has no room left to name. */
      more: '+{count:number}',
      rules: {
        points: defineTranslation(
          '{rounds:plural}: the team that scores most wins.',
          {
            plural: { rounds: { one: '{?} round', other: '{?} rounds' } }
          }
        ),
        pointsOpen: 'The team that scores most wins.',
        seatTrack: defineTranslation(
          '{rounds:plural}, {length:number} squares: the one furthest along wins.',
          { plural: { rounds: { one: '{?} round', other: '{?} rounds' } } }
        ),
        seatTrackOpen:
          '{length:number} squares, no end: the one furthest along at the end wins.',
        seatTrackRace: '{length:number} squares: the first one home wins.',
        track: defineTranslation(
          '{rounds:plural}, {length:number} squares: the team furthest along wins.',
          { plural: { rounds: { one: '{?} round', other: '{?} rounds' } } }
        ),
        trackOpen:
          '{length:number} squares, no end: the team furthest along at the end wins.',
        trackRace: '{length:number} squares: the first team home wins.'
      }
    },
    /** How the rounds from here are played, offered where a round can be one team's. */
    verdict: {
      alsoSaid: 'Also said:',
      right: 'Right',
      showAnswer: 'Show me the answer',
      wrong: 'Wrong'
    }
  },
  innerclock: {
    counted: defineTranslation('{seconds:number} s', {
      number: {
        seconds: { maximumFractionDigits: 1, minimumFractionDigits: 1 }
      }
    }),
    deadOn: 'Spot on',
    endCount: 'Stop the count',
    gap: defineTranslation('{seconds:number} s', {
      number: {
        seconds: {
          maximumFractionDigits: 1,
          minimumFractionDigits: 1,
          signDisplay: 'exceptZero'
        }
      }
    }),
    go: 'Count.',
    home: {
      description:
        'The big screen gives a number of seconds, then every screen goes still: no clock, nothing that moves. Count in your head and press once when you think you are there — the closer you stop, the more you score. The table is welcome to put you off out loud.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first: 'A number of seconds comes up: count them in your head.',
        points:
          'On the dot is worth 100 points, falling to nothing a quarter of the target away, early or late alike. One press, no second chance.',
        second:
          'Every screen goes still: no clock, nothing moving. Press once when you think you are there. The table is welcome to put you off out loud.',
        third: 'The answer shows how far off each press landed, early or late.'
      }
    },
    howTo: 'Count in your head and press just once.',
    name: 'Inner clock',
    nobody: 'Nobody pressed',
    play: 'Play Inner clock',
    press: 'Stop',
    pressed: 'Stopped. Somebody is still counting.',
    prompt: {
      after: 'seconds in your head',
      before: 'Count to'
    },
    scoring:
      'Count in your head and press once. 100 points on the dot, nothing a quarter of the count away — the closer, the more.',
    silent: 'never pressed',
    tagline: 'Count in your head. Stop on the dot.',
    target: {
      description: 'Seconds, from 10 to 180.',
      draw: 'Draw another',
      label: 'Count to'
    }
  },
  invite: {
    action: 'Invite',
    copied: 'Copied',
    copyCode: 'Copy the code',
    copyFailed: 'Could not copy',
    copyLink: 'Copy the link',
    documentTitle: 'Invitation — Mêlée',
    joinLate: 'Join any time',
    nextRound: 'Anyone who arrives during a round plays from the next one.',
    project: 'Show the QR code, big',
    share: 'Share',
    shareTitle: 'Join table {code} on Mêlée',
    title: 'Scan to play',
    typeIt: 'Type it at <address>{host}</address>',
    unknown: {
      description:
        'That code opens no table. It may have been closed, or read wrong.',
      title: 'No table here'
    }
  },
  join: {
    host: {
      action: 'Open a table'
    },
    player: {
      action: 'Join',
      /** The player's door on the home page, named as the person arriving would say it. */
      title: 'I have a code'
    },
    /**
     * The door beside *open a table*: the table opens with whoever pressed it
     * already seated and the first round under way, and stays open to anyone
     * arriving after. Never *solo*, because the others can still come.
     */
    rightAway: {
      action: 'Play now',
      as: 'As <name>{nickname}</name>',
      change: 'Change',
      name: 'What should we call you?',
      starting: 'Setting the table…'
    },
    roomCode: {
      label: 'Table code',
      unknown: 'No table under that code.',
      unsupportedCharacters: 'A table code never contains {characters}.',
      wrongLength: defineTranslation('{length:plural}', {
        plural: {
          length: {
            one: 'A table code is {?} character long.',
            other: 'A table code is {?} characters long.'
          }
        }
      })
    }
  },
  legal: {
    host: {
      body: 'Mêlée is hosted, and its tables are run, by:',
      heading: 'Host',
      location:
        'Cloudflare, Inc. is an American company. The tables, the big screens’ pairings and the reports are stored in its data centres in the European Union; its request logs are kept on its network worldwide. What leaves the European Union does so under Cloudflare’s data processing agreement, which rests on the EU–US Data Privacy Framework and the European Commission’s standard contractual clauses.'
    },
    intro:
      'Who publishes Mêlée, what it keeps about the people who play and for how long, and how to change that.',
    measurement: {
      body: 'Visits are counted by a tool I built and run myself, at analytics.adrienlcp.com, without cookies. A page view records the page’s address without anything after it, the name of the site you came from and whether you arrived from elsewhere, your browser’s language and theme, whether its window is a phone’s, a tablet’s or a computer’s, the country your IP address points to, whether you touched, scrolled or typed on the page, whether a program was driving the browser, and how fast the page drew. The IP address itself is never kept. A key drawn afresh for each page view joins your first touch to it, then is erased: nothing tells one visitor from another, not even from one page to the next.',
      counted: 'Your visits are counted, anonymously.',
      exemption:
        'This measurement needs no consent under the CNIL’s guidelines, and you can still refuse it for this browser.',
      heading: 'Audience measurement',
      refused: 'Your visits are not counted in this browser.',
      refusedByBrowser:
        'Your browser sends Global Privacy Control, so your visits are never counted.',
      retention: defineTranslation(
        'Each record is kept {months:plural} at most.',
        {
          plural: { months: { one: '{?} month', other: '{?} months' } }
        }
      ),
      saveFailed:
        'Your browser did not keep this choice. Try again, or turn on Global Privacy Control.',
      storageBlocked:
        'This browser blocks site storage, so a refusal cannot be kept here. Turning on Global Privacy Control in your browser refuses measurement on every site.',
      switch: 'Count my visits'
    },
    publisher: {
      address:
        'As a non-professional publisher, I give the host’s identity in place of a postal address, as France’s law on confidence in the digital economy (LCEN) allows.',
      body: 'Mêlée is published by {name}, a private individual, not a business. You can write to me through <contact>this contact page</contact>.',
      heading: 'Publisher'
    },
    rights: {
      bases:
        'Holding the table you join and remembering your choices in your browser are what you asked Mêlée for (GDPR, article 6(1)(b)). Protecting the site from abuse, the error reports, the reports you send and audience measurement rest on its legitimate interest in a site that works and is not flooded (article 6(1)(f)), which you may object to.',
      body: 'Under the GDPR, you may access, correct or erase what concerns you, have its use restricted, get it back in a format you can take elsewhere, or object to its use. Most of it lives in your browser, and clearing this site’s data erases it. For the rest, ask through <contact>the contact page</contact>; I answer within a month.',
      complaint:
        'If you believe your rights are not respected, you may lodge a complaint with the <authority>CNIL</authority>.',
      content:
        'A table is private: only the people holding its code see what is written at it, and it goes when the table ends. Its host can remove any seat, and anything unlawful seen on Mêlée can be reported through <contact>the contact page</contact>, with the table’s code.',
      heading: 'Your rights'
    },
    storage: {
      adminKey:
        'The publisher’s key to their admin page, on their own device once they have typed it, forgotten as soon as the server refuses it.',
      analyticsOptOut:
        'Your refusal of audience measurement, if you turn it off below.',
      bugReports:
        'If you press “Report a problem” in the menu, that screen sends Mêlée what you typed there, if anything, with what it knows at that moment: the browser’s full identification string, the app it was opened in, the screen’s size, zoom and safe margins, your theme and language, the page’s address, the table’s code, game, phase and round, the table as that screen shows it — the nicknames at it included —, the state of its connection, and what the screen went through in the last two minutes: resizes, rotations, the keyboard opening, which kind of field had the focus — never what was typed in it — and its errors. The publisher is told by an email, received in their Gmail inbox (Google), that holds only the report’s number and a link to it: neither your note nor anything the screen sent. Nothing leaves before you press Send, no IP address is kept with it, and the report is deleted after 30 days.',
      challengeLines:
        'The challenge lines the host wrote in advance, and which of them have been played.',
      chat: 'A chat message goes through the server to show on the table’s screens. It is not kept.',
      consoleId:
        'An id this device draws the first time it opens a table and sends with each table it opens, unless you refused audience measurement: the publisher reads one device’s tables as one session. Never sent anywhere else, and drawn again after 13 months.',
      device:
        'Mêlée sets no cookies. What it remembers stays in your browser, for this site only, until you clear it:',
      errorReports:
        'When something breaks on a screen — a page that will not draw, a clip that stays silent — that screen sends Mêlée a report: the error and where in the code it happened, the page’s address, the browser’s name and version, the screen’s size, the table’s code, its game, phase and round, whether the screen plays the sound, at what volume and what the browser answered when it was turned on, and the kinds of the last messages it exchanged, never what they said. It holds no nickname, no answer, nothing you typed and no IP address, and it is deleted after 30 days. It is how a fault seen once on a TV gets fixed, not audience measurement, so the audience switch below does not stop it.',
      heading: 'What Mêlée keeps',
      history:
        'Cloudflare keeps its own recovery history behind a deletion: up to 30 days for a table, 7 days for a report. Mêlée never restores anything from it.',
      hostSetup:
        'How you set up the last table you ran, game by game, so the next one opens the same way.',
      hostTokens:
        'The key to each table you opened, which lets you take it back from another screen. Forgotten after a day.',
      locale: 'The language you picked.',
      logs: 'Cloudflare keeps a log of each request for seven days, to find what broke: it holds your IP address, roughly where it points to, your browser’s name and the address asked for — the table’s code with it —, and never a nickname or what you answered.',
      mostlikelyLines:
        'The “most likely” lines the host wrote in advance, and which of them have been played.',
      nickname:
        'The name you last played under, so the next table fills it in for you.',
      ownDevice:
        'That this device is the publisher’s, if they said so on their admin page: the tables it opens are left out of the statistics.',
      ownLineUpsHeight:
        'How tall your line-ups were drawn on the front door, and at what window width, so the next visit keeps their room before they load.',
      ownSound:
        'The table where you turned the sound on or off on this screen, so your choice holds if the page reloads.',
      panelFolded:
        'Whether you last folded the panel beside the table you run.',
      pawn: 'The pawn you last picked — its colour and its head — which the next table gives you if nobody there holds it yet.',
      recentContent:
        'The ids of the questions, themes and tracks your last tables were dealt — the last thousand —, sent with the next table you open so it deals something else first.',
      recentTables:
        'The line-ups of the last tables you ran, each with its code, when it was played and how many rounds it went, to run one again.',
      rounds:
        'For each round played, Mêlée keeps a line of figures: the game, its rubric, level and language, the id of what was dealt and its wording as Mêlée wrote it — a theme, a question, a track’s title and artist —, the answer mode, how many played, answered and got it right, the median answer time, how many picked each option, how many took each stake, how many screens asked for the question to be looked at again and, for each player told apart only by their pawn’s colour and shape, the stake they took, whether their answer was right or how far off it landed, how long they took, what the round paid them and how many cases they moved. For each table, as it closes: how long it lasted, the most players at once, whether a big screen showed it, its games and number of rounds, how it ended, where it was opened from, its settings and those of the ready-made line-up it loaded — never a word the host typed, a line-up’s name, a playlist, a search or a category of their own —, whether a program drove the browser that opened it and, unless that device refused audience measurement, the id it drew for itself with its browser and system, so the tables one device opens in a row read as one session, and the city Cloudflare places its connection in, to know where Mêlée is played — that city is erased after 30 days. The two are linked by an id drawn at random, never the table’s code, and hold no nickname, never your answer itself, nothing you typed and no IP address. They are used to fix questions and balance the games, and are deleted after 13 months.',
      savedEvenings:
        'The line-ups you saved under a name, each game with its settings, and their flow, to run them again.',
      seats:
        'The seat you hold at each table you joined, so a reload or a locked screen brings you back to it with your score. Forgotten after a day.',
      server:
        'While a table is played, Cloudflare’s servers hold it: the nicknames at it, the answers given, the scores, the settings, any questions or lines the line-up and the host brought, and the key of each screen at it and of its host, kept only as a fingerprint that cannot be turned back into the key. All of it is deleted when the host closes the table, an hour after the last screen leaves it, or a day after anyone last acted in it, even with a screen still open. There are no accounts, and nothing about you outlives the table, save a report somebody at it sends (below).',
      session: 'These are kept for the open tab alone, and go when it closes:',
      shelfChanges:
        'The games you ticked or unticked on the home page’s shelf; every other game stays ticked.',
      slateKeys:
        'The answers to a slate the host typed in advance, before the table opens.',
      staleBuild:
        'When this tab last reloaded itself onto a newer version of the site, so it never reloads in a loop.',
      theme: 'The theme you picked: light, dark or your system’s.',
      thinkalikeLines:
        'The “great minds” prompts the host wrote in advance, and which of them have been played.',
      volume:
        'The volume last set from this screen: the one it plays at for you, and the one the next table it opens starts at.',
      wallKeys:
        'The key each big screen was paired to a table with, which lets it back in after a restart and opens nothing else. Forgotten after a day.',
      wallSessions:
        'Which big screen this tab is, so a reload keeps it and a second tab is another screen.'
    },
    thirdParties: {
      assistant:
        'If you plan with an assistant, its provider sends Mêlée what it put together — the line-up, and any questions it wrote for you, such as a quiz about your family — and gets a link back. Mêlée keeps none of it on the way: the questions travel in the link alone, and in a table opened from it they last as long as that table. What you tell the assistant falls under its provider’s own terms.',
      cloudflare:
        'Cloudflare, the host, receives your IP address with every request, to deliver the page and protect the site from abuse. Most requests — opening or joining a table, pairing a big screen, a search, a cover, a clip, a sound check, a report — count against your IP address for one minute, so that nobody can flood the site; the address itself is never kept.',
      deezer:
        'The blind test takes its music from Deezer. What the host searches for, or the playlist they name, is sent to Deezer by Mêlée’s server, with nothing about you. The album covers come through Mêlée’s server too, and so do the 30-second clips when you turn the sound on on your player’s screen: Deezer receives nothing about you. The screen that plays the table’s sound loads them straight from Deezer’s servers, and so does the host’s screen or a big screen with its sound turned on as well, and Deezer therefore receives the IP address and browser name of those screens. <policy>Deezer’s privacy policy</policy> applies to them.',
      google:
        'When somebody sends a report from the menu, an email tells me so on Gmail. All Google sees in it is the report’s number and a link only I can open.',
      heading: 'Who else receives your data',
      nobodyElse:
        'No other service is called. The typefaces are served by Mêlée itself, and the QR code is drawn in your browser.'
    },
    title: 'Legal notice and privacy'
  },
  lights: {
    board: 'The grid',
    cell: {
      dark: 'Empty',
      lit: 'Square',
      trap: 'Cross'
    },
    hasTraps: 'Traps',
    home: {
      description:
        'A nine-cell grid on everyone’s screen, one square at a time: catch it and the next one comes up somewhere else. Twenty seconds to catch as many as you can, and now and then a cross comes up with it: press that and your grid locks for a second. The big screen shows the race, one bar a player, climbing with every hit.'
    },
    howTo: 'Catch the lit square, then the next one.',
    instruction: {
      plain: 'Catch the square.',
      trapped: 'Catch the square, avoid the cross.'
    },
    name: 'Lights',
    play: 'Play Lights',
    race: 'The race',
    scoring:
      'Every square you hit counts: the most hits of the round score 100 points, half as many score 50.',
    tagline: 'Catch the square. Then the next one.',
    trapped: 'Trap · 1 s',
    traps: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} trap', other: '{?} traps' } }
    }),
    window: 'Duration'
  },
  lineUpColours: {
    label: 'Colour',
    labelOf: 'Colour of “{name}”',
    names: {
      apricot: 'Apricot',
      blue: 'Cornflower',
      coral: 'Coral',
      lilac: 'Lilac',
      lime: 'Lime',
      mint: 'Mint',
      rose: 'Rose',
      sky: 'Sky',
      sun: 'Sun'
    },
    none: 'No colour'
  },
  /**
   * The app itself arriving, which is the one wait with nothing more specific
   * to say: at this point the route has not resolved and no room is known.
   */
  loading: 'Loading…',
  longestword: {
    bestSaid: defineTranslation('The draw held {word}, {count:plural}', {
      plural: { count: { one: '{?} letter', other: '{?} letters' } }
    }),
    draw: 'The draw',
    drawSaid: 'The draw: {letters}',
    emptyWord: 'Your word, empty',
    erase: 'Erase',
    home: {
      description:
        'Nine letters go up on every screen. Everyone types the longest word they can make from them, each letter used once, as many words as they like: only the longest counts. The table sees how long everyone’s word is, never the word, until the reveal names the longest the draw held.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first: 'Nine letters go up on every screen.',
        points:
          'A word as long as the longest possible takes the full 100 points. A shorter one is paid by its length against that best, so a hard draw is not a lost round.',
        second:
          'Everyone types the longest word they can make from them, each letter used once. Try as many words as you like: only your longest counts.',
        third:
          'The big screen shows how long each word is, never the word, until the answer names the longest word the draw held.'
      }
    },
    howTo: 'Write the longest word you can from nine letters.',
    kept: ', the word kept',
    language: 'Words in',
    name: 'Longest word',
    noWord: 'No word',
    play: 'Play Longest word',
    ranking: 'Everyone’s longest word',
    refusal: {
      already_buzzed: 'Your word is already as long as the draw’s longest.',
      letter_not_in_draw: 'A letter is not in the draw, or is used twice.',
      not_in_dictionary: 'Not in the dictionary.',
      not_one_word: 'One word, letters only.'
    },
    reveal: {
      alsoLong: defineTranslation('{length:plural}: {words}', {
        plural: {
          length: { one: 'Also {?} letter', other: 'Also {?} letters' }
        }
      }),
      title: 'The draw held'
    },
    roundDuration: 'Time to search',
    scoring:
      'Your longest word is paid by its length against the longest the draw held: as long scores 100 points, shorter scores less, and three letters or fewer score nothing.',
    seat: 'Your longest word',
    send: 'Send',
    shuffle: 'Shuffle',
    tagline: 'Nine letters, one word, as long as you can.',
    tower: {
      best: defineTranslation('{name}: a word of {count:plural}', {
        plural: { count: { one: '{?} letter', other: '{?} letters' } }
      }),
      none: '{name}: no word yet'
    },
    typing: 'Your word: {word}',
    words: 'Your accepted words'
  },
  makenumber: {
    distance: '{distance:number} off',
    exact: 'Spot on!',
    hint: 'Choose a tile, a sign, then another tile.',
    home: {
      description:
        'Six number tiles and a target go up on every screen. Everyone merges the tiles two at a time — add, subtract, multiply, divide — towards the target, as many calculations as they like: only the nearest counts. The table sees everyone’s number, never how they made it, until the reveal shows the shortest way the tiles allowed.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first: 'Six number tiles and a target go up on every screen.',
        points:
          'Hitting the target exactly pays the full 100 points. Each unit away takes a tenth off, and ten away scores nothing. Only an exact hit races the clock for the last tenth.',
        second:
          'Everyone merges the tiles two at a time, adding, subtracting, multiplying or dividing, to get as close to the target as they can. Only your nearest result counts.',
        third:
          'The big screen shows each player’s number, never how they got there, until the answer writes out the shortest way the tiles allowed.'
      }
    },
    howTo: 'Combine the tiles to get close to the number.',
    kept: ', the calculation kept',
    made: ', a calculated tile',
    name: 'Make the number',
    nearest: {
      exact: 'spot on',
      exactSeat: '{name}: spot on',
      label: 'Everyone’s number, nearest first',
      seat: '{name}: {value:number}, {distance:number} off',
      waiting: 'not yet',
      waitingSeat: '{name}: no number yet'
    },
    operator: {
      add: 'Plus',
      divide: 'Divided by',
      multiply: 'Times',
      subtract: 'Minus'
    },
    operators: 'The operations',
    play: 'Play Make the number',
    rack: 'Your tiles',
    refusal: {
      already_buzzed: 'You already made the number: nothing more to send.',
      invalid_calculation:
        'That calculation does not work out with these tiles.'
    },
    reveal: {
      none: 'No calculation',
      ranking: 'Everyone’s calculation, nearest first',
      shortest: 'The shortest, for {target:number}',
      unsent: 'left unsent',
      yours: 'Your calculation'
    },
    roundDuration: 'Time to count',
    scoring:
      'Your nearest calculation is paid by how close it lands: the target itself scores 100 points, each unit off scores ten fewer, and ten away or more scores nothing.',
    seat: 'Your count',
    send: 'Send',
    sends: 'Your calculations sent',
    startOver: 'Start over',
    tagline: 'Six tiles, one target, every operation.',
    target: 'The number to make: ',
    tilesSaid: 'The tiles: {tiles}. The number to make: {target:number}.',
    undo: 'Undo',
    work: 'Your calculation so far'
  },
  matchsticks: {
    duration: 'Time per puzzle',
    goal: {
      biggest: 'Move one match to make the biggest number',
      equation: 'Move one match to make it true',
      smallest: 'Move one match to make the smallest number'
    },
    goals: {
      biggest: 'Biggest number',
      equation: 'Equations',
      label: 'Puzzles',
      smallest: 'Smallest number'
    },
    home: {
      description:
        'A false equation drawn in matches — or a number to make as big, or as small, as one match allows. Everyone picks a match up on their own screen and lays it somewhere else: the answer pays most, the next best numbers a little less. Or play it aloud: first to buzz says which match moves and where, and the host says right or wrong. Every puzzle is dealt fresh, so the game never runs out, and every one has an answer.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A false equation drawn in matches comes up, or a number to make as big, or as small, as one move allows.',
        points:
          'The right answer pays the full 100 points, and the next two best numbers still score. Only a perfect move races the clock for the last tenth.',
        second:
          'Everyone picks up a match on their own screen and lays it somewhere else, until the equation is true or the number is the best they can find.',
        third:
          'Or play it out loud: first to buzz says which match moves and where, and the host says right or wrong. Every puzzle is dealt fresh, and every one has an answer.'
      }
    },
    howTo: {
      buzzer: 'Buzz as soon as you know which match to move.',
      move: 'Move just one match to find the solution.'
    },
    move: {
      groove:
        'Empty place {slot}, in the {glyph} at position {position:number}',
      label: 'The matches',
      layDown: 'Now lay it on an empty place.',
      pickUp: 'Pick up a match and lay it somewhere else.',
      placed: 'Send this move, or move a match again.',
      send: 'Send',
      sent: 'Your move is in. Waiting for the others.',
      slot: {
        a: 'at the top',
        b: 'top right',
        c: 'bottom right',
        d: 'at the bottom',
        e: 'bottom left',
        f: 'top left',
        g: 'in the middle',
        h: 'across',
        v: 'upright'
      },
      stick: 'Match {slot}, in the {glyph} at position {position:number}',
      undo: 'Put it back',
      unreadable: 'Matches that read as no digits or signs'
    },
    name: 'Matchsticks',
    numberRule: {
      buzzer: 'Only the best number counts. A number never starts with 0.',
      move: 'A number never starts with 0.'
    },
    play: 'Play Matchsticks',
    reveal: {
      right: 'right',
      second: 'second best',
      short: 'better, not by enough',
      third: 'third best',
      title: 'The move:',
      wrong: 'not it',
      yours: 'Your move:'
    },
    scoring:
      'One stick to move. First in says the move out loud, and the host says right or wrong — 100 points for right.',
    scoringMove:
      'One match to move, everyone at once. The answer is 100 points — on a number, the next best 67 and the one after 33.',
    tagline: 'One match moves. Find which.'
  },
  menu: {
    build: 'Build {build}',
    buildDated: 'Build of {date} · {build}',
    fullscreen: {
      enter: 'Full screen',
      exit: 'Leave full screen'
    },
    home: 'Home',
    install: {
      action: 'Install Mêlée',
      /** Safari's own words for the two steps, which is what the visitor will look for. */
      apple: 'To install it: Share, then “Add to Home Screen”.'
    },
    label: 'Menu',
    leaveRoom: 'Leave the table',
    /**
     * `label` names the row and its summary is the name itself, which is the
     * only place a screen that skipped the join form ever shows it. `field` is
     * what the empty box below asks for, and it says *new* because the row
     * above is already carrying the old one.
     */
    nickname: {
      action: 'Change',
      field: 'New nickname',
      label: 'Nickname'
    },
    reload: 'Reload',
    /**
     * `attached` sits under the field because what it lists leaves the device
     * whether or not anything is typed.
     */
    report: {
      attached:
        'Sent with what this screen knows: the browser, its size, the table, and its last two minutes.',
      failed: 'It did not go through. Try again.',
      field: 'What happened (optional)',
      label: 'Report a problem',
      retry: 'Try again',
      send: 'Send',
      sent: 'Thanks, it is on its way.',
      tooSoon: 'One already went a moment ago. Try again in a minute.'
    },
    /** Said by the host, about the machine rather than the table: it outlives the room. */
    sound: {
      off: 'Turn the sound off',
      on: 'Turn the sound on',
      volume: 'Volume'
    },
    thisDevice: {
      qrCode: {
        action: 'Show it',
        description: 'For a screen by the door, without joining the game.',
        label: 'Show a table’s QR code'
      },
      wall: {
        label: 'Become the big screen'
      }
    }
  },
  mostlikely: {
    ballot: {
      label: 'Who is it?',
      sent: 'Your vote is in. Waiting for the others.',
      you: 'You'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} home-made line', other: '{?} home-made lines' }
        }
      }),
      spent: 'Home-made lines used up'
    },
    home: {
      description:
        'A line goes up — who is most likely to talk to their plants? — and everyone votes for one of the people at the table, themselves included. Nobody sees a vote until the reveal, which shows who voted for whom, and everyone who voted with the table scores.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A line goes up about the people at the table: who is most likely to talk to their plants?',
        points:
          'Everyone who voted with the table, for the person with the most votes, scores 100 points. When every vote goes somewhere different, the table chose nobody.',
        second:
          'Everyone votes for one person at the table, themselves included. Nobody sees a vote before the answer.',
        third: 'The answer shows who voted for whom, and who the table chose.'
      }
    },
    howTo: 'Read the line and vote for someone at the table.',
    name: 'Most likely',
    own: {
      add: 'Add',
      description:
        'Drawn before the bank, in this order, even on a round that opens by itself. Kept on this device.',
      field: 'Line {index:number}',
      new: 'A new line',
      newPlaceholder: 'Who is most likely to…',
      played: 'Played',
      remove: 'Remove line {index:number}',
      summary: '{count:number} to come',
      title: 'Your lines'
    },
    play: 'Play Most likely',
    reveal: {
      chose: 'The table chose',
      nobody: 'Nobody: the votes went every which way.',
      votedBy: 'Voted for by',
      votes: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} vote', other: '{?} votes' } }
      }),
      yourVote: 'Your vote'
    },
    roundDuration: 'Time to vote',
    scoring:
      'A line about one of you goes up and everyone votes for a seat, their own included. Vote with the table and you score 100 points. No bonus for speed.',
    tagline: 'One line, one of you. Who is it?'
  },
  /**
   * The way back to the front door, from any page that is a dead end without
   * one. Three screens show it — nothing here, a refused socket, the credits —
   * and one destination is named one way or the product has three fronts.
   */
  mysteryword: {
    found: {
      stillLooking: 'Still looking',
      title: defineTranslation('Found in {count:plural}', {
        plural: { count: { one: '{?} try', other: '{?} tries' } }
      })
    },
    grid: 'Your tries',
    home: {
      description:
        'A word is hidden, its first letter and its length on every screen. Six tries each to find it, every letter coloured: in place, elsewhere in the word, or not in it. The table sees every grid in colours, never the letters.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A word is hidden. Every screen shows its first letter and its length.',
        points:
          'Finding the word on the first or second try pays the full 100 points. Each try after that pays less, and a word never found scores nothing. The table plays in one language at a time.',
        second:
          'Everyone has six tries. After each one, every letter is coloured: in the right place, elsewhere in the word, or not in it.',
        third:
          'The big screen shows each player’s grid in colours, never the letters, so the table follows the race without spoiling it.'
      }
    },
    howTo: 'Find the hidden word in six tries.',
    keyboard: {
      erase: 'Erase',
      label: 'Letters',
      send: 'Try it'
    },
    language: 'Words in',
    legend: {
      absent: 'not in it',
      placed: 'in place',
      present: 'elsewhere'
    },
    length: '{count:number} letters',
    lengths: '{lengths} letters',
    mark: {
      absent: 'not in the word',
      placed: 'in place',
      present: 'elsewhere in the word'
    },
    name: 'Mystery word',
    notFound: 'Not found',
    play: 'Play Mystery word',
    refusal: {
      not_in_dictionary: 'Not in the dictionary.',
      not_one_word: 'One word, letters only.',
      wrong_first_letter: 'The word starts with the letter given.',
      wrong_length: 'Fill every letter first.'
    },
    reveal: {
      title: 'The word was'
    },
    roundDuration: 'Time to find it',
    scoring:
      'A word found on the first or second try scores 100 points, then 85, 70, 55 and 40 on the tries after; a word not found scores nothing.',
    skeleton: '{length:number} letters, starting with {letter}',
    spent: {
      detail: 'The word stays hidden until the round ends.',
      title: 'No tries left'
    },
    tagline: 'Six tries to find the hidden word.',
    tower: {
      found: defineTranslation('{name}: found in {count:plural}', {
        plural: { count: { one: '{?} try', other: '{?} tries' } }
      }),
      searching: defineTranslation('{name}: {placed:plural}, {count:plural}', {
        plural: {
          count: { one: '{?} try', other: '{?} tries' },
          placed: { other: '{?} in place' }
        }
      }),
      tries: '{used:number}/{count:number}'
    },
    typing: 'Your try: {word}',
    wallLegend: 'One step per letter in place, on each player’s best try',
    wordLength: 'Letters'
  },
  navigation: {
    back: 'Back to the games',
    skipToContent: 'Skip to content'
  },
  notFound: {
    description: 'That game is over, or the code was mistyped.',
    documentTitle: 'Nobody here — Mêlée',
    title: 'Nobody here'
  },
  notice: {
    dismiss: 'Dismiss',
    /** What a sound check found, on the screen that played it or, `onWall`, on the console. */
    soundCheck: {
      blocked: 'The browser refused the sound here.',
      catalogue: 'The music catalogue is not answering. Try again in a moment.',
      heard: 'The sound comes through here.',
      onWall: {
        blocked:
          'The big screen stays silent until someone presses Start the sound on it.',
        heard: 'The sound comes through the big screen.',
        stalled:
          'The music stays stuck loading on the big screen. Check that screen’s connection.',
        unreachable:
          'The big screen cannot load the music. An ad blocker, the browser’s tracking protection or a network filter often blocks it: allow this site on that screen.'
      },
      stalled:
        'The music stays stuck loading here. Check this screen’s connection.',
      start: 'Start the sound',
      tooMany: 'That is a lot of tests. Wait a minute and try again.',
      unreachable:
        'The music does not load here. An ad blocker, the browser’s tracking protection or a network filter often blocks it: allow this site.'
    }
  },
  pairsbrawl: {
    board: 'The board',
    card: {
      down: 'Card {index:number}, face down',
      shown: 'Card {index:number}, {picture}, shown by {name}',
      won: 'Card {index:number}, {picture}, found by {name}'
    },
    cleared: 'All found',
    home: {
      description:
        'One board of face-down cards, the same on every screen, and everyone turns them over at once. Two matching cards, and the pair is yours. A card turned over shows to the whole table for a moment: keep an eye on what the others uncover. Past eight players, the table plays in waves, a round each.',
      rules: {
        first: 'The same board of face-down cards shows on every screen.',
        points:
          'Everyone is paid by their pairs: 100 points for whoever found the most, half as much for finding half as many.',
        second:
          'Everyone turns cards over at once, and each card turned over shows to the whole table for a moment.',
        third:
          'Two matching cards turned by the same player win them the pair. The round ends when every pair is taken.'
      }
    },
    howTo: 'Turn the cards and find the pairs before the others.',
    left: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} pair to find', other: '{?} pairs to find' } }
    }),
    mine: 'Your pairs',
    name: 'Pairs',
    noPair: 'No pair',
    pairs: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} pair', other: '{?} pairs' } }
    }),
    picture: {
      anchor: 'anchor',
      apple: 'apple',
      bell: 'bell',
      boat: 'boat',
      cloud: 'cloud',
      cup: 'cup',
      fish: 'fish',
      heart: 'heart',
      house: 'house',
      key: 'key',
      leaf: 'leaf',
      moon: 'moon',
      star: 'star',
      sun: 'sun',
      tree: 'fir tree',
      umbrella: 'umbrella'
    },
    play: 'Play Pairs',
    rule: 'Turn over two cards: if they match, the pair is yours. Everyone plays at once.',
    scoring:
      'Everyone is paid by their pairs: 100 points for whoever found the most, half as much for finding half as many.',
    standings: 'Everyone’s pairs',
    status: {
      done: 'Every pair is found',
      find: 'Find the other {picture}',
      held: 'Shown by {name}: wait for it to turn back',
      idle: 'Turn over a card',
      late: 'Too late: {name} got it first',
      miss: 'Not a match: they turn back',
      pair: 'One more pair: it is yours!',
      won: 'Already found by {name}'
    },
    tagline: 'One deck of cards, everyone at once.',
    watching: 'Your table plays another round: watch the board.',
    wave: 'Table {index:number} of {count:number}'
  },
  pawn: {
    /** Under the pieces while a round plays, which is when the server refuses a change. */
    betweenRounds: 'It changes between two rounds, not during one.',
    /** One pawn's colour, where `team.colour` is what a team of them is called. */
    colour: {
      pawn1: 'Red',
      pawn2: 'Blue',
      pawn3: 'Yellow',
      pawn4: 'Green',
      pawn5: 'Purple',
      pawn6: 'Orange',
      pawn7: 'Pink',
      pawn8: 'Teal',
      pawn9: 'Lime',
      pawn10: 'Brown',
      pawn11: 'Magenta',
      pawn12: 'Sky'
    },
    /** The head a seat's piece wears beside its colour, as `piece` names it. */
    head: {
      point: 'pointed head',
      round: 'round head',
      square: 'square head'
    },
    /** Names the pieces: a seat's own pawn, or its team's when it sits in one. */
    label: {
      seat: 'My pawn',
      team: 'My team’s pawn'
    },
    /** A seat's piece, named whole: its colour's word, then its head. */
    piece: '{colour}, {head}',
    /**
     * `label` is all the host's team recolour press prints; `sheet` names the
     * sheet a seat's own row opens, its name above its pawn.
     */
    press: {
      label: 'Colour',
      sheet: 'Your name and pawn'
    },
    taken: '{pawn}, already taken',
    takenBy: '{pawn}, taken by {holder}',
    /** Under a team's twelve: the seat is not the only one it repaints. */
    teamHint: 'Your whole team changes colour with it.'
  },
  petitbac: {
    category: {
      animal: 'Animal',
      bodyPart: 'Body part',
      brand: 'Brand',
      cartoonCharacter: 'Cartoon character',
      cheese: 'Cheese',
      city: 'City',
      clothing: 'Clothing',
      colour: 'Colour',
      country: 'Country',
      dish: 'Dish',
      drink: 'Drink',
      famousPerson: 'Famous person',
      fictionalCharacter: 'Fictional character',
      film: 'Film',
      firstName: 'First name',
      fruitOrVegetable: 'Fruit or vegetable',
      gift: 'Gift',
      hobby: 'Hobby',
      instrument: 'Musical instrument',
      job: 'Job',
      kitchenThing: 'Something in a kitchen',
      lateExcuse: 'Excuse for being late',
      personalityTrait: 'Personality trait',
      plant: 'Plant',
      series: 'TV series',
      singer: 'Singer',
      sport: 'Sport',
      thingInABag: 'Something in a bag',
      tool: 'Tool',
      toy: 'Toy',
      vehicle: 'Vehicle'
    },
    home: {
      description:
        'A letter comes up and every screen gets the same sheet — a country, an animal, a first name — to fill with words starting with it. The first to fill theirs can call stop. Then the table votes on each category, and a word nobody else wrote pays double.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A letter comes up, and every screen gets the same sheet of categories: a country, an animal, a first name, and more.',
        points:
          'The sheet is worth 100 points, shared between its categories. A word nobody else wrote takes the whole share, and a word someone else wrote too takes half. The classic pen-and-paper game, without the pen or the paper.',
        second:
          'Everyone fills their own sheet with words starting with that letter. The first to finish can call stop.',
        third:
          'Then the table votes, category by category, on which words count.'
      }
    },
    host: {
      callStop: 'Call stop',
      cancelStop: 'Cancel the stop',
      nextCategory: 'Next category',
      toScores: 'Show the scores'
    },
    howTo: 'On each line, write a word that starts with the letter.',
    letter: 'Letter {letter}',
    name: 'Categories',
    play: 'Play Categories',
    reveal: {
      outcome: {
        empty: 'Blank',
        offLetter: 'Not a {letter}',
        refused: 'Doesn’t count',
        shared: 'Shared',
        unique: 'Nobody else'
      },
      strike: 'Strike out: {answer}',
      strikeHint: 'Pick a word to strike it out or put it back',
      title: 'Your sheet'
    },
    scoring:
      'One letter, a word for each category. The sheet is worth 100 points, shared equally among its categories, and the table votes on every answer: one nobody else wrote scores its whole share, one you shared half of it.',
    setup: {
      add: 'Add',
      bank: 'Ready-made',
      categories: 'Categories',
      count: 'Categories per round',
      drawn: 'New each round',
      duration: 'Time to write',
      fixed: 'Same every round',
      letters: 'Letters that can come up',
      new: 'A category of your own',
      newPlaceholder: 'Something green',
      own: 'Your own categories',
      remove: 'Remove {label}',
      stop: 'A full sheet can call stop',
      summary: defineTranslation(
        '{count:plural} · between {min:number} and {max:number}',
        { plural: { count: { one: '{?} category', other: '{?} categories' } } }
      )
    },
    sheet: {
      field: '{category}, starting with {letter}',
      label: 'Your sheet'
    },
    stop: {
      barred: 'Your stop was taken back: the others finish the round.',
      called: '<name>{nickname}</name> said stop',
      calledByHost: 'The host said stop',
      calledByYou: 'You said stop',
      filling: 'Stop · {filled:number}/{count:number}',
      offLetter: 'To stop, every line needs a word starting with {letter}.',
      press: 'Stop!'
    },
    tagline: 'One letter. Fill every line.',
    vote: {
      done: 'Done',
      doneCount: defineTranslation(
        '{done:plural} · the vote moves on once everyone is done',
        { plural: { done: { other: '{?} done' } } }
      ),
      moveOn: 'The vote moves on once everyone is done.',
      of: '{index:number} of {count:number}',
      refuse: 'Doesn’t count',
      refuseRow: 'Doesn’t count: {answer}',
      yours: 'Yours'
    },
    wall: {
      against: '{refusals:number} against',
      grid: 'Every sheet of the round, letter {letter}',
      legendNothing: 'Doesn’t count, not a {letter} or blank · nothing',
      lines: 'The categories',
      progress: '{filled:number}/{count:number}',
      roundTotal: 'Round',
      sheets: 'Lines filled'
    }
  },
  player: {
    /** A seat whose screen has gone quiet — beside that name, on every board. */
    away: 'away',
    /** A seat that pressed *ready* between two rounds, said to a screen reader beside its name. */
    back: 'back at the table',
    choosingGame: 'The host is choosing a game',
    final: {
      placing: 'You finished',
      rank: defineTranslation('{rank:plural}', {
        plural: {
          rank: {
            few: '{?}rd',
            one: '{?}st',
            other: '{?}th',
            two: '{?}nd',
            type: 'ordinal'
          }
        }
      })
    },
    /** The game's last reveal, waiting on the final board. */
    gameOver: {
      detail: 'Waiting for the results',
      title: 'Game over'
    },
    /**
     * A seat that gave no name, numbered by its table: `name` is what every
     * screen calls it, `rename` the press beside the field that gives it one.
     */
    guest: {
      name: 'Guest {number:number}',
      rename: 'OK'
    },
    /** `start` is the same press on the screen of a seat alone at its table. */
    lineUp: {
      ready: 'Ready',
      start: 'Start'
    },
    midRound:
      'Round\u00a0in\u00a0progress. You\u00a0play\u00a0the\u00a0next\u00a0one.',
    nickname: {
      action: 'Join',
      label: 'Nickname',
      takeBack: {
        action: 'Take my seat back',
        question: 'Is that you? Your seat is waiting, with your points.'
      },
      title: 'What should we call you?'
    },
    points: defineTranslation('{points:plural}', {
      plural: { points: { one: 'point', other: 'points' } }
    }),
    room: 'Table {code}',
    roomSize: '{count:number} at the table',
    /** The press that unfolds what the game pays, under its name in a seat's lobby. */
    rules: 'Rules',
    score: '{points:number}',
    seating: 'Taking your seat…',
    standing: {
      /** Where this seat placed in the round just revealed, among the seats it paid. */
      ofRound: defineTranslation('{rank:plural} this round', {
        plural: {
          rank: {
            few: '{?}rd',
            one: '{?}st',
            other: '{?}th',
            two: '{?}nd',
            type: 'ordinal'
          }
        }
      }),
      /**
       * This seat's place on the game's board, at the end of the overall
       * standings' heading — which is what says it is the game's.
       */
      overall: defineTranslation('{rank:plural} of {count:number}', {
        plural: {
          rank: {
            few: '{?}rd',
            one: '{?}st',
            other: '{?}th',
            two: '{?}nd',
            type: 'ordinal'
          }
        }
      })
    },
    /** Names the lobby roster for a reader who cannot see whose names those are. */
    table: 'At the table',
    upNext: 'You are about to play',
    you: 'You'
  },
  preferences: {
    language: 'Language',
    music: {
      arcade: 'Arcade',
      drift: 'Drift',
      label: 'Music',
      lofi: 'Lo-fi',
      lounge: 'Jazz lounge',
      marimba: 'Marimba terrace',
      mix: 'Random',
      off: 'None'
    },
    soundCheck: {
      press: 'Test the sound',
      stop: 'Stop the sample'
    },
    theme: {
      dark: 'Dark',
      label: 'Theme',
      light: 'Light',
      system: 'System'
    },
    volume: 'Table volume'
  },
  puzzles: {
    allCleared: 'All three boards done',
    boardCleared: 'Done',
    boardCovered: '{percent:number}% of the way covered at the bell',
    boardOf: 'Board {number:number} of {total:number}',
    boardUnopened: 'Not reached',
    cleared: 'Board {number:number} done',
    clearedLast: defineTranslation('In {moves:plural}.', {
      plural: { moves: { one: '{?} move', other: '{?} moves' } }
    }),
    clearedNext: defineTranslation(
      'In {moves:plural}. Board {next:number} is coming.',
      { plural: { moves: { one: '{?} move', other: '{?} moves' } } }
    ),
    columnBrick: 'Standing brick, row {row:number}, column {column:number}',
    duelBoard: '{name}’s board',
    duration: 'Time for the three boards',
    finishedSeats: defineTranslation('{count:plural}', {
      plural: {
        count: {
          one: '{?} of {total:number} has finished. The bell rings for the others.',
          other:
            '{?} of {total:number} have finished. The bell rings for the others.'
        }
      }
    }),
    home: {
      description:
        'Everyone gets the same three puzzles on their own screen, easy to hard: bricks to slide, pipes to turn, pieces to fit, a flag to put back in order. One minute to get as far as you can. The big screen shows where everyone stands, and the end replays the board the table got stuck on.',
      rules: {
        first:
          'Three boards of the same puzzle open one after another on every screen, easy to hard.',
        points:
          'The three boards pay 20, 30 and 50 points. The one in hand at the bell pays for the way covered: nothing is lost by not finishing.',
        second:
          'Everyone solves their own, and moves on as soon as one is done.',
        third:
          'When time is up, the board the table got stuck on is replayed move by move.'
      }
    },
    howTo: 'Solve three puzzles, from easiest to hardest.',
    kinds: {
      label: 'Which puzzles',
      pipes: 'Pipes',
      slidingBlocks: 'Bricks',
      slidingTiles: 'Sliding tiles',
      tiling: 'Pieces'
    },
    markedBrick: 'Red brick, row {row:number}, column {column:number}',
    moves: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} move', other: '{?} moves' } }
    }),
    name: 'Puzzles',
    payLegend:
      '20, 30 and 50 points at most. The board in hand at the bell counts for the way covered.',
    pipeJoined: 'Full pipe, row {row:number}, column {column:number}',
    pipeLoose: 'Empty pipe, row {row:number}, column {column:number}',
    play: 'Play Puzzles',
    replayCount: 'Move {step:number} of {total:number}',
    replayPieceCount: 'Piece {step:number} of {total:number}',
    replayTileCount: 'Pipe {step:number} of {total:number}',
    replayTitle: 'Board {number:number}, the shortest way',
    restart: 'Start this board again',
    rowBrick: 'Lying brick, row {row:number}, column {column:number}',
    rules: {
      pipes:
        'Press a pipe to turn it, until the water from the red disc fills them all.',
      slidingBlocks:
        'Slide the bricks along their length to get the red brick out through the door.',
      slidingTiles:
        'Slide the pieces into the empty square to put the flag back together.',
      tiling:
        'Drag the pieces into the shape until it is full. Press a piece in the tray to turn it.'
    },
    scoring:
      'Three boards, easy to hard: 20, 30 and 50 points. At the bell, the board in hand pays for the way covered.',
    seatCleared: defineTranslation('{count:plural}', {
      plural: { count: { other: '{?} of {total:number} boards done' } }
    }),
    step: {
      done: 'Board {number:number} done',
      later: 'Board {number:number} to come',
      now: 'Board {number:number} in hand'
    },
    tableRules: {
      pipes:
        'Three boards, each on its own screen: turn the pipes until the water fills them all.',
      slidingBlocks:
        'Three boards, each on its own screen: get the red brick out through the door.',
      slidingTiles:
        'Three boards, each on its own screen: put the flag back together by sliding the pieces.',
      tiling:
        'Three boards, each on its own screen: fill the shape with every piece.'
    },
    tagline: 'Three puzzles, one minute. Get as far as you can.',
    tilesModel: 'The model',
    tilesModelAlt: 'The flag to put back together',
    tilesPiece:
      'Piece {number:number}, row {row:number}, column {column:number}',
    tilesPieceMovable:
      'Piece {number:number}, beside the empty square, row {row:number}, column {column:number}',
    tilingPiecePlaced: 'Piece {number:number}, in the shape',
    tilingPieceTray: 'Piece {number:number}, in the tray',
    total: 'Total',
    yourRound: 'Your round'
  },
  quiz: {
    category: {
      arts: 'Arts and culture',
      capitals: 'Capitals',
      celebrities: 'Celebrities',
      cinema: 'Film and TV',
      everyday: 'Everyday',
      flags: 'Flags',
      geography: 'Geography',
      history: 'History',
      kids: 'Kids’ questions',
      label: 'Which subjects',
      logic: 'Logic',
      quotes: 'Quotes',
      rebus: 'Emoji',
      science: 'Science',
      silhouettes: 'Silhouettes',
      sport: 'Sport',
      videogames: 'Video games'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} home-made question',
            other: '{?} home-made questions'
          }
        }
      }),
      spent: 'Home-made questions used up'
    },
    duration: 'Time per question',
    figure: {
      alt: 'The figure to read'
    },
    flag: {
      alt: 'The flag to name'
    },
    home: {
      description:
        'History, science, sport, and questions nobody sees coming. Everyone answers at once, and the fastest right answer takes the round.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A question comes up on every screen: history, geography, science, arts, film and TV, celebrities, sport, video games, everyday life. Some rubrics show a flag, a country’s outline, a capital to find or a title written in emojis.',
        points:
          'A right answer is worth up to 100 points, typed or picked alike. Nine tenths pay for being right and the last tenth for being quick, so the fastest right answer takes the most. A wrong one scores nothing. The questions come in English, French and Portuguese.',
        second:
          'Everyone answers at once, picking one of four choices or typing the answer. In buzzer mode, the first to buzz answers out loud and the host says whether it is right.',
        third:
          'The answer goes up for the whole table, then the next question comes. A kids’ rubric lets a ten-year-old play beside the adults.'
      }
    },
    howTo: {
      buzzer: 'Buzz as soon as you know, then answer out loud.',
      choice: 'Choose the right answer.',
      staked: 'Choose from two or four answers, or write your own.',
      typed: 'Write the answer.'
    },
    language: 'Question language',
    name: 'Quiz',
    play: 'Play Quiz',
    rebus: {
      alt: 'The emojis to decode:'
    },
    reveal: {
      title: 'The answer was'
    },
    scoring: {
      buzzer:
        'First to buzz answers out loud, and the host says right or wrong. 100 points for right — and a wrong answer sits you out for the rest of the round.',
      choice:
        'Four choices, everyone at once. The right one scores 100 points, and you can change your pick until time runs out.',
      staked:
        'Everyone picks how they answer: two choices, four choices, or they type it. The right one scores 40, 60 or 100 points. A choice picked can be changed until time runs out; a typed answer goes once.',
      typed:
        'Everyone types their answer at once. The right one scores 100 points.'
    },
    silhouette: {
      alt: 'The silhouette to name'
    },
    tagline: 'A question, and the first one who knows it.'
  },
  readyMade: {
    change: 'Change',
    custom: 'Custom line-up',
    heading: 'Ready-made line-ups',
    lineUps: {
      bestOf: {
        caption: 'Nearly every game: first to square 40 wins.',
        name: 'Best-of'
      },
      calm: {
        caption: 'Simple games, and time to answer.',
        name: 'Easy does it'
      },
      family: {
        caption: 'Young and old at one table, and speed doesn’t count.',
        name: 'Family game'
      },
      firstGame: {
        caption: 'Nothing to judge or explain.',
        name: 'First game'
      },
      generalKnowledge: {
        caption: 'Something to show off with.',
        name: 'General knowledge'
      },
      grandMix: {
        caption: 'A bit of everything, no judge: first to square 100 wins.',
        name: 'Free-for-all'
      },
      international: {
        caption: 'Every screen in its own language, nothing from one country.',
        name: 'Without borders'
      },
      music: {
        caption: 'Three blind tests: French hits, the 80s and film scores.',
        name: 'Music special'
      },
      quick: {
        caption: 'The shortest, barely any reading.',
        name: 'Quick game'
      },
      trial: {
        caption: 'The games on trial, before they arrive for good.',
        name: 'Test bench'
      }
    },
    loaded: '{name} is loaded.',
    oneAtATime: 'Or one game at a time',
    open: 'Open',
    rounds: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} round', other: '{?} rounds' } }
    })
  },
  reflex: {
    falseStart: {
      detail: 'You watch this one from the bench.',
      title: 'Gone before the screen changed.'
    },
    flip: 'GO',
    format: {
      label: 'Format',
      lights: 'Lights',
      reflex: 'Flip'
    },
    home: {
      description:
        'Nothing to know and nothing to say. The screen holds still, then it changes — and the three quickest score, the first the most. Go before it changes and you watch that one from the bench. Or a nine-cell grid, one square at a time: twenty seconds to hit as many as your hands can.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'Every screen shows one colour and holds still. Nothing to know and nothing to answer: you wait.',
        points:
          'The three quickest score: 100 points for the fastest, then 60 and 30. Lights is played from the same box: a nine-cell grid, one square at a time, twenty seconds to hit as many as you can, and a cross that locks your grid for a second. The most hits takes the full 100.',
        second: 'Then the screen changes colour. Press as fast as you can.',
        third:
          'Press before it changes and it is a false start: you watch the rest of the round from the bench.'
      }
    },
    howTo: 'Wait for the screen to change colour, then press fast.',
    landed: defineTranslation('{count:plural}', {
      plural: { count: { one: '{?} player in', other: '{?} players in' } }
    }),
    name: 'Reflex',
    nobody: 'Nobody moved',
    notYet: 'Wait for the screen to change',
    play: 'Play Reflex',
    pressed: 'In.',
    reaction: '{milliseconds:number} ms',
    scoring:
      'The screen changes: the quickest takes 100 points, the second 60, the third 30. Go before it changes and you sit the round out.',
    tagline: 'The screen changes. First in wins.',
    tooEarly: 'too early',
    waiting: 'Watch the screen.'
  },
  room: {
    documentTitle: '{game} — Mêlée',
    documentTitleLobby: 'Mêlée',
    openingRefused: {
      music_source_unavailable:
        'The music is not answering. Trying again in a few seconds.',
      no_content_available:
        'Nothing new is left to play on these settings: the host has to change them.',
      spoken_needs_two_teams:
        'Played aloud, it takes two teams of at least one player each.',
      title: 'The round could not start'
    },
    pause: {
      detail: 'The round picks up where it stopped.',
      press: 'Pause',
      resume: 'Resume the game',
      title: 'Paused'
    }
  },
  round: {
    answer: {
      correct: 'You got it. Sit back.',
      label: 'Your answer',
      /**
       * Read together with `retry` under the field: this half says what the
       * guess did, that half says the way out. It is proof of delivery as much
       * as a grade — without it a wrong guess and a dropped frame look alike.
       */
      missed: 'Not that one.',
      precision: {
        magnitude: 'Say whether it’s thousands, millions…',
        magnitudeShort: 'Thousands, millions…?',
        unit: 'Say the unit.'
      },
      retry: 'As many goes as you like.',
      submit: 'Send it',
      waiting: defineTranslation('{count:plural}', {
        plural: { count: { other: '{?} in so far' } }
      })
    },
    /**
     * What the round paid, on the screen the whole room is watching. The clock's
     * share is split off rather than folded in, in the `+N` the product uses
     * everywhere else, because a lone `+4` beside a `+2` says only that two
     * players differ — the split is the rule saying itself, and it is how the
     * table learns that answering early pays without anybody explaining it.
     */
    awardWithSpeed: '{answer:number} +{speed:number}',
    /** The final board's strip of each game the evening played and who played it best. */
    bestPerGame: {
      /** The marks a seat carries past what its line holds, counted. */
      more: '+{count:number}',
      /** Names the games of the evening laid out under the podium. */
      played: 'Games played',
      title: 'By game',
      /** Names the marks beside a seat: the games it played best. */
      topped: 'best at:'
    },
    /**
     * The figure beside a round clock. A clock of a minute or more reads
     * `minutes` from its first second to its last; one under a minute reads
     * `seconds`.
     */
    clock: {
      minutes: defineTranslation('{minutes:number}:{seconds:number}', {
        number: { seconds: { minimumIntegerDigits: 2 } }
      }),
      seconds: '{seconds:number}'
    },
    duration: {
      minutes: '{minutes:number} min',
      minutesSeconds: '{minutes:number} min {seconds:number} s',
      seconds: defineTranslation('{seconds:number} s', {
        number: { seconds: { maximumFractionDigits: 1 } }
      })
    },
    /** One entry of an evening's line-up nothing else tells from another of its game. */
    entryNumbered: '{name} {number:number}',
    /** The ruled heading over the board that ends the game. */
    finalStandings: 'Final standings',
    /** The round's podium tally, under the three it paid the most: how many of those it was played on scored. */
    found: defineTranslation('{found:plural}', {
      plural: { found: { other: '{?} of {total:number} got it' } }
    }),
    index: 'Round {index:number} of {total:number}',
    indexOpen: 'Round {index:number}',
    /** The word printed before the round's figures, which alone read as a score. */
    label: 'Round',
    /**
     * The zero arm of `scored`, and the reason the reveal draws a block on
     * every player's screen rather than only on the ones that gained: a round
     * that paid you nothing is a result, and a screen that says nothing about
     * it leaves its owner to work out from an absence whether it was even
     * scored.
     */
    missed: 'Nothing this time.',
    /** The round's podium cut to its first: how many more it paid. */
    named: 'Round {number:number}: {name}',
    nobody: 'Nobody got it',
    othersScored: defineTranslation('{count:plural}', {
      plural: { count: { other: '+ {?} more' } }
    }),
    /**
     * The ruled heading over the game so far at a reveal, beside the round's
     * own block: no figure under it is the round's.
     */
    overallStandings: 'Overall standings',
    reviewFlag: {
      label: 'Question to look at again'
    },
    scored: '+{points:number}',
    silent: 'No answer',
    /**
     * Why two players who both got it right did not get the same. The clock
     * replaced a rank the room could count, so what it paid has to be said.
     */
    speedBonus: '{points:number} of that for being early',
    speedRule:
      'On the clock, a perfect answer keeps 90 points and giving it early adds up to 10 more.',
    stake: {
      cash: 'Type it',
      duo: 'Two choices',
      label: 'How much help?',
      oneTry: 'One go: put everything you know in the line.',
      othersAnswering: 'The others are still answering.',
      /** Stands for the line itself on a screen that reloaded and no longer holds it. */
      sent: 'Answer sent',
      square: 'Four choices',
      worth: '{points:number} pts'
    },
    /**
     * The ruled heading under the answer over every figure the round alone
     * paid — your own result, its podium, who found it.
     */
    thisRound: 'This round',
    /** A seat that never sent, paid on what its screen held as the round closed. */
    unsent: 'Never sent: taken as your screen held it.',
    unsentSeats:
      'Never sent, taken as their screen held it: <name>{names}</name>'
  },
  rush: {
    burst: 'Burst!',
    burstAt: 'Burst at {points:number}',
    burstNote:
      'It burst at {points:number}. Everyone keeps what they took; whoever was still in, nothing.',
    burstWhy: 'You were still in: nothing this round.',
    home: {
      description:
        'A pot climbs on every screen, and everyone presses whenever they like to take it: the take is worth what it held at that moment. Waiting pays more, but the pot bursts in the end, and whoever is still in walks away with nothing. From three players up, the last one left gets nothing either. The big screen shows who got out, and when.',
      rules: {
        first: 'A pot climbs on every screen.',
        points:
          'Your take is worth what the pot held when you pressed, up to 100 points. Still in when it bursts: nothing. From three players up, the last one left: nothing too.',
        second:
          'Everyone presses whenever they like to take it, and leaves with what it is worth at that moment.',
        third:
          'It bursts in the end: whoever is still in gets nothing. From three players up, so does the last one left.'
      }
    },
    howTo: 'Take the pot before it bursts.',
    inAtBurst: 'still in when it burst',
    lastIn: 'Last one in',
    lastInRow: 'last one in',
    lastNote: 'Everyone else took: {name}, the last one in, gets nothing.',
    lastWhy: 'Everyone else took before you: nothing this round.',
    name: 'The rush',
    nobodyYet: 'Nobody has taken yet.',
    notYet: 'About to climb…',
    play: 'Play The rush',
    pot: defineTranslation('Pot: {points:plural}', {
      plural: { points: { one: '{?} point', other: '{?} points' } }
    }),
    potBurst: 'Pot burst at {points:number} points',
    rule: 'The pot is climbing: press to take it before it bursts.',
    safe: 'points banked · watch the others hold on',
    scoring:
      'Your take is worth what the pot held at that moment, up to 100 points. Still in when it bursts: nothing. From three players up, the last one in: nothing too.',
    seatsIn: '{count:number} in out of {total:number}',
    stillIn: 'Still in',
    stillInCount: '{count:number} still in out of {total:number}',
    tagline: 'The pot is climbing. Take it before it bursts.',
    take: 'Take it',
    taken: 'Took it',
    took: 'You took',
    tookAt: 'took at {points:number}',
    twoLeft: 'Only two left in: don’t be the last!',
    twoLeftRoom: 'Only two left in: the last one gets nothing.',
    unit: defineTranslation('{points:plural}', {
      plural: { points: { one: 'point', other: 'points' } }
    }),
    worth: defineTranslation('{points:plural}', {
      plural: { points: { one: '{?} point', other: '{?} points' } }
    }),
    wouldHaveBurst: 'Would have burst at {points:number}'
  },
  scale: {
    adjusting: 'adjusting',
    answered: 'locked in',
    centimetres: '{size} cm',
    hint: 'Drag the handle up or down, pinch the drawing, or use the up and down arrow keys.',
    home: {
      description:
        'Two silhouettes side by side on every screen, an animal, a landmark, an object, and one of them is the wrong size. Everyone stretches or shrinks it until it stands at its true size beside the other. The reveal draws the true height and sets every try against it: the closer you are, the more you score.',
      rules: {
        first:
          'Two drawings show side by side on every screen, one of them the wrong size.',
        points:
          'Spot on, within 3%, scores 100 points, then less and less down to nothing at twice or half the size.',
        second: 'Everyone resizes it until it looks to scale beside the other.',
        third: 'The answer draws the true size and sets every try beside it.'
      }
    },
    howTo: 'Make the drawing bigger or smaller until it is its true size.',
    length: '{size} long',
    metres: '{size} m',
    millimetres: '{size} mm',
    name: 'To scale',
    noSize: 'No size sent',
    notToScale: 'Not to scale',
    play: 'Play To scale',
    prompt: 'at its true size beside: {reference}',
    reveal: {
      title: 'The answer was'
    },
    roundDuration: 'Time to resize',
    rule: 'Give the drawing its true size beside the other one: the closer you get, the more you score.',
    scoring:
      'Everyone resizes at once. Spot on, within 3%, scores 100 points, then less and less down to nothing at twice or half the size.',
    send: 'That’s the right size',
    sent: 'Locked in',
    sentCount: defineTranslation('{count:plural}', {
      plural: { count: { other: '{?} of {total:number} locked in' } }
    }),
    sentWait: 'Your size stays as it is. Waiting for the others.',
    sizeLabel: 'Size: {name}',
    spotOn: 'Within {percent:number}%',
    tableRule: 'Everyone gives the drawing its true size on their own screen.',
    tagline: 'Two drawings, one true size.',
    tooBig: '{percent:number}% too big',
    tooSmall: '{percent:number}% too small',
    yourSize: 'Yours: {yours}'
  },
  slate: {
    board: {
      close: 'Collect',
      closeItem: 'Collect {item} and mark it now',
      markItem: 'Mark {item}',
      sheets: 'The sheets',
      show: 'Mark',
      state: {
        closed: 'To mark',
        marked: 'Marked',
        open: defineTranslation('{filled:plural}', {
          plural: { filled: { other: '{?}/{count:number} written' } }
        })
      }
    },
    correct: {
      blanks: 'Left blank: <name>{names}</name>',
      finish: 'Show the scores',
      judge: 'Right',
      key: {
        reveal: 'Reveal the answer',
        title: 'The answer'
      },
      next: 'Next',
      nobody: 'Nobody wrote anything for this one.',
      previous: 'Previous'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: {
            one: '{?} home-made answer key',
            other: '{?} home-made answer keys'
          }
        }
      }),
      spent: 'Home-made answer keys used up'
    },
    home: {
      description:
        'Numbered things to guess — cups to taste, photos, prices — and everyone writes on a sheet nobody else can see, in any order they like. Then the host marks the papers one number at a time, and every answer they accept earns its share of the sheet’s 100 points.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'The host prepares numbered things to guess: cups to taste, photos, prices, questions read out from a sheet of paper. Everyone gets a sheet on their own screen.',
        points:
          'A sheet is one round worth 100 points, shared between its numbers, and every answer the host accepts earns its number’s share. No clock and no race, so take your time.',
        second:
          'Everyone writes on their own sheet, in any order, and nobody else sees it. When the table is done, the host collects the sheets.',
        third:
          'On the big screen, the host marks one number at a time, everyone’s answers side by side, accepting or refusing each one.'
      }
    },
    howTo: 'Write your answers. Nobody else sees them.',
    item: 'No. {index:number}',
    itemOf: 'No. {index:number} of {count:number}',
    items: {
      add: 'One more',
      label: 'Things to guess',
      summary: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} thing to guess', other: '{?} things to guess' }
        }
      })
    },
    key: {
      field: 'Answer for {item}',
      hint: 'Kept on this screen, and sent when the sheets open.',
      label: 'Answer key',
      summary: defineTranslation('{count:plural}', {
        plural: { count: { other: 'Hidden · {?} noted' } }
      })
    },
    labels: {
      duplicate: 'Another item already shows this.',
      hint: 'Leave a box empty to keep its number.',
      label: 'Names on the items',
      none: 'Numbered 1, 2, 3…',
      some: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} named', other: '{?} named' } }
      })
    },
    marking: {
      now: 'Being marked'
    },
    name: 'Slate',
    play: 'Play Slate',
    prepare: {
      keys: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} answer noted', other: '{?} answers noted' }
        }
      }),
      title: 'Prepare the sheet'
    },
    progress: '{filled:number}/{count:number}',
    scoring:
      'Everyone fills in their own sheet in private, then the host marks each answer. The sheet is worth 100 points, shared equally among its items.',
    sheet: {
      blank: 'Left blank',
      closedBeforeYou: 'Collected before you arrived',
      field: 'Your answer for {item}',
      grid: 'Your sheet',
      key: 'Answer: {key}',
      next: 'Next',
      previous: 'Previous',
      saved: 'You can change an answer until the host collects it.',
      tile: {
        empty: '{item}, empty',
        filled: '{item}: {answer}',
        locked: '{item}, collected'
      }
    },
    tagline: 'Everyone writes. Nobody peeks.',
    verdict: {
      pending: 'Waiting for the host…',
      right: 'Accepted',
      wrong: 'Not this time'
    },
    wall: {
      allCollected: 'Every sheet is in.',
      collect: 'Collect the sheets',
      collectRest: 'Collect the rest',
      filling: 'Sheets are open. Write what you think each one is.',
      toList: 'Back to the list',
      toSheets: 'Back to the sheets',
      toWall: 'Back to marking'
    },
    yourAnswer: 'You wrote',
    yourSheet: 'Your whole sheet'
  },
  swatch: {
    answer: {
      hue: 'Hue',
      label: 'Your colour',
      send: 'Send my colour',
      sent: 'Your colour is in. Waiting for the others.',
      tone: 'Shade and brightness'
    },
    hidden: 'Gone. Rebuild it from memory.',
    home: {
      description:
        'A colour comes up on every screen — a dusty teal, a warm ochre — for a few seconds, then hides. Everyone rebuilds it on their own screen, and the reveal lays every guess beside the real one, nearest first. Spot on pays the most, and close still scores.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A colour comes up on every screen, a dusty teal or a warm ochre, for a few seconds, then hides.',
        points:
          'The exact colour is worth 100 points, and less the further off you land, so close still scores. Nothing to know, only an eye and a memory.',
        second: 'Everyone rebuilds it from memory on their own screen.',
        third:
          'The answer lays every guess beside the real colour, nearest first.'
      }
    },
    howTo: 'Look closely at the colour, then remake it from memory.',
    name: 'Shades',
    play: 'Play Shades',
    rebuildDuration: 'Time to rebuild it',
    remember: 'Remember this colour',
    reveal: {
      table: 'The table’s colours',
      title: 'The colour',
      yours: 'Yours',
      yoursUnsent: 'Yours, taken where your picker stood'
    },
    scoring:
      'A colour shows, hides, and you rebuild it. Spot on is 100 points, falling to nothing the further off it is. Out of time unsent, your picker counts where it stands. No bonus for speed.',
    showDuration: 'Colour shown for',
    tagline: 'One colour, a few seconds. Rebuild it.'
  },
  team: {
    aloud: {
      artist: 'Artist',
      composer: 'Composer',
      confirm: 'Score it',
      film: 'Film',
      hadIt: 'Got it',
      label: 'Who got it?',
      needsScreens: 'Needs a screen in every hand.',
      nobody: 'Nobody got it',
      title: 'Title'
    },
    /**
     * What a team is called until the host renames it, by its pawn's colour.
     * Plural nouns standing alone, so they read as a heading, beside a score
     * and after "Move to" alike.
     */
    colour: {
      pawn1: 'Reds',
      pawn2: 'Blues',
      pawn3: 'Yellows',
      pawn4: 'Greens',
      pawn5: 'Purples',
      pawn6: 'Oranges',
      pawn7: 'Pinks',
      pawn8: 'Teals',
      pawn9: 'Limes',
      pawn10: 'Browns',
      pawn11: 'Magentas',
      pawn12: 'Skies'
    },
    count: 'How many teams',
    draw: 'Draw the teams',
    drawNeeds:
      'At least {count:number} players to make {count:number} teams — or pick fewer teams.',
    /** Two seats head to head, each named beside its team's pawn. */
    duel: {
      title: '<name>{first}</name> vs <name>{second}</name>'
    },
    empty: 'Nobody yet',
    final: {
      podium: 'Individual podium'
    },
    join: 'Join',
    move: {
      label: 'Move {nickname} to another team',
      short: 'Team',
      to: 'To the <name>{team}</name>'
    },
    needsSeats:
      'Teams start at {count:number} players — until then, everyone plays for themselves.',
    pick: 'Pick your team',
    /** `action` names the colour press on a team's head, starting with its printed word. */
    recolour: {
      action: 'Colour of the {team}',
      label: 'Pawn colour'
    },
    redraw: 'Draw again',
    rename: {
      action: 'Rename the {team}',
      label: 'Team name',
      submit: 'Rename'
    },
    scoring: {
      balanced: 'Balanced',
      balancedHint:
        'Each team scores its average per player, so a bigger team does not win on numbers alone.',
      label: 'Team score',
      sum: 'Added up',
      sumHint: 'Each team scores every point its players make.'
    },
    setting: {
      aloud: 'Aloud',
      aloudHint:
        'Nobody joins: the big screen asks, the teams shout, and you pick who got it.',
      aloudNeedsNoPhone:
        'Answering aloud takes a table nobody has joined: ask everyone to leave first.',
      chosen: 'Players choose',
      drawn: 'Drawn',
      label: 'Teams',
      off: 'Every player for themselves'
    },
    summary: {
      aloud: '{count:number} teams answering aloud',
      chosen: '{count:number} teams, players choose',
      drawn: '{count:number} drawn teams',
      off: 'No teams'
    },
    title: 'The teams',
    unassigned: {
      chosen: 'No team yet',
      drawn: 'Waiting for the draw'
    },
    yours: 'Your team'
  },
  thinkalike: {
    answer: {
      label: 'Your answer',
      length: '{length:number}/{max:number}',
      placeholder: 'Write your word here',
      send: 'Send',
      sent: 'Your card is laid face down.'
    },
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} home-made prompt', other: '{?} home-made prompts' }
        }
      }),
      spent: 'Home-made prompts used up'
    },
    home: {
      description:
        'A prompt goes up on every screen — a red fruit, something you find in a fridge — and everyone writes the first thing that comes to mind, once, before the clock runs out. Nobody sees a word until the reveal turns the answers over, from the lone ones up to the biggest crowd, and each answer is paid by how many of the others wrote it too.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'A prompt goes up on every screen: a red fruit, something you find in a fridge.',
        points:
          'Each answer is paid by how many of the others wrote it too. If everyone else wrote your word, you take the full 100 points; alone, you score nothing. Think like the table, not like yourself.',
        second:
          'Everyone writes one word, the first that comes to mind, before the clock runs out.',
        third:
          'The answer turns the words over, from the lone ones up to the biggest crowd. The host can merge two answers that mean the same thing, like fridge and refrigerator.'
      }
    },
    howTo: 'Write the word the others will write.',
    language: 'Prompts in',
    name: 'Great minds',
    own: {
      add: 'Add',
      description:
        'Drawn before the bank, in this order, even on a round that opens by itself. Kept on this device.',
      field: 'Prompt {index:number}',
      new: 'A new prompt',
      newPlaceholder: 'Something you…',
      played: 'Played',
      remove: 'Remove prompt {index:number}',
      summary: '{count:number} to come',
      title: 'Your prompts'
    },
    play: 'Play Great minds',
    reveal: {
      blank: 'Nothing written',
      crowd: defineTranslation('{count:plural}', {
        plural: { count: { one: '{?} card', other: '{?} cards' } }
      }),
      yours: 'Your pile'
    },
    roundDuration: 'Time to write',
    scoring:
      'Your answer is paid by how many of the others wrote it too: all of them score 100 points, half of them 50, nobody nothing.',
    sort: {
      close: 'Back to the answers',
      drag: 'Move “{answer}”',
      hint: 'Drag one answer onto another to count them as one.',
      into: 'With “{answer}”',
      label: 'The answers, to put together',
      mergeWith: 'Put “{answer}” with…',
      open: 'Group answers',
      takeOut: 'Take “{answer}” back out'
    },
    table: defineTranslation('{count:plural} of {total:number}', {
      plural: { count: { one: '{?} card down', other: '{?} cards down' } }
    }),
    tagline: 'Write what everyone else will.',
    waiting: 'Waiting on {count:number}'
  },
  timeline: {
    answer: {
      earliest: 'Earliest',
      hint: 'Drag a card, or use its arrows. 1 is the earliest.',
      label: 'Your order, earliest first',
      latest: 'Latest',
      moveDown: 'Move “{event}” later',
      moveUp: 'Move “{event}” earlier',
      send: 'Send my order',
      sent: 'Your order is in. Waiting for the others.'
    },
    dealt: 'Which came first? Put them in order, earliest first.',
    deck: {
      count: defineTranslation('{count:plural}', {
        plural: {
          count: { one: '{?} home-made event', other: '{?} home-made events' }
        }
      }),
      spent: 'Home-made events used up'
    },
    duration: 'Time per round',
    eras: {
      before1800: 'Before 1800',
      from1800: '1800–1949',
      from1950: '1950–1999',
      label: 'Which years',
      since2000: 'Since 2000'
    },
    home: {
      description:
        'Five events come up at once — the first steps on the Moon, the fall of the Berlin Wall, the first iPhone, a World Cup final. Everyone puts them in order, earliest first, and the years come out at the reveal. All five right pays the most, and one pair the wrong way round still scores.',
      /** A round of it in three steps and what it pays, on the game’s own page. */
      rules: {
        first:
          'Five dated events come up at once: the first steps on the Moon, the fall of the Berlin Wall, the first iPhone, a World Cup final.',
        points:
          'All five in order is worth 100 points. One pair the wrong way round still scores, while an order only half right, no better than chance, scores nothing. Speed only splits perfect orders.',
        second:
          'Everyone puts them in order on their own screen, earliest first. The years stay hidden.',
        third:
          'The answer brings the years out and shows the true order beside everyone’s.'
      }
    },
    howTo: 'Put the events in order, oldest to newest.',
    name: 'Before & after',
    play: 'Play Before & after',
    reveal: {
      perfect: 'In order',
      swapped: defineTranslation('{pairs:plural}', {
        plural: {
          pairs: { one: '{?} pair swapped', other: '{?} pairs swapped' }
        }
      }),
      title: 'The order:',
      unsent: 'The order',
      yours: 'Your order'
    },
    scoring:
      'Five events to put in order, earliest first. All of them right is 100 points, one pair the wrong way round 67, two pairs 33.',
    tagline: 'Five events. Which came first?',
    themes: {
      culture: 'Culture',
      film: 'Film',
      history: 'History',
      label: 'Questions on',
      music: 'Music',
      science: 'Science',
      sport: 'Sport',
      tech: 'Technology'
    }
  },
  tooSmallScreen: {
    /** Over the whole app, on a closed Flip's cover screen. */
    detail: 'Join the table on a bigger screen.',
    title: 'Screen too small'
  },
  wall: {
    arriving: 'The table is on its way…',
    hostAway: {
      takeOver: 'Run the table from here',
      title: 'The host stepped away. The game is waiting for them.'
    },
    menu: {
      description:
        'Open the table on another screen, then type the code it shows.',
      failed: 'That code shows nothing. The screen may have a new one.',
      handOver: {
        hint: 'Scan it from the screen that will run the table. It hands the table to whoever opens it, so keep it to yourself.',
        label: 'Run the table from another screen',
        summary: 'This screen then becomes the room’s.'
      },
      label: 'Screen code',
      openHere: 'Show the game in a new tab',
      pair: 'Show the table there',
      paired: 'Code accepted: the table is on its way to that screen…'
    },
    number: 'Screen {number:number}',
    numberSpeaking: 'Screen {number:number}, playing the sound',
    pair: {
      backToTable: 'Back to my table',
      description:
        'The screen showing {code} will display your table, with no answers and nothing to press.',
      documentTitle: 'Show a table — Mêlée',
      done: 'Your table is on that screen.',
      failed:
        'That did not go through. The code may have expired — the screen shows a new one.',
      nothingHeld: {
        description:
          'Only the screen running a table can show it somewhere else. Scan the square from that one.',
        title: 'No table to show'
      },
      show: 'Show table {room}',
      title: 'Show your table on that screen?'
    },
    pairAgain: 'Pair this screen',
    pairing: {
      caption: 'Scan from the screen running the table',
      codeCaption: 'Or type this code in its menu',
      documentTitle: 'Waiting for a table — Mêlée',
      failed: 'We cannot reach Mêlée for a code.',
      retry: 'Try again',
      title: 'This screen is waiting for its table'
    },
    sound: 'Turn the sound on'
  }
})
