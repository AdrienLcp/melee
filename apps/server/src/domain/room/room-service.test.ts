import { beforeEach, describe, expect, it } from 'vite-plus/test'

import { MAX_PLAYERS_PER_ROOM } from '@melee/protocol/room'

import { generateHostToken } from '@melee/core/room/host-token'

import { newRoom } from './new-room'
import type { Room } from './room'
import {
  claimHost,
  HOST_RECLAIM_GRACE_MS,
  joinAsPlayer,
  markHostAway,
  markPlayerDisconnected,
  noticeUnseenHostExit,
  noticeUnseenSeatExits,
  removePlayer,
  renameSeat
} from './room-service'
import { toHostView, toPlayerView } from './room-view'

const NOW = 1_786_215_000_000

let room: Room

const join = (nickname: string | null, sessionId: string, at = NOW) =>
  joinAsPlayer({
    askedPiece: null,
    newPlayerId: `player-${sessionId}`,
    nickname,
    now: at,
    room,
    sessionId
  })

beforeEach(() => {
  room = newRoom({
    code: 'ABCD',
    games: ['blindtest'],
    hostTokenDigest: generateHostToken(),
    locale: 'fr',
    now: NOW
  })
})

describe('joinAsPlayer', () => {
  it('[room] seats a newcomer with no score', () => {
    const joined = join('Alice', 'session-alice')

    expect(joined.status).toBe('success')
    expect(joined.status === 'success' && joined.data.score).toBe(0)
    expect(room.players.size).toBe(1)
  })

  // The seat is the session's, not the socket's. This is what a player relies
  // on after a screen lock, and what makes StrictMode's double mount harmless.
  it('[room] returns the same seat and score to a returning session', () => {
    const first = join('Alice', 'session-alice')

    if (first.status !== 'success') {
      throw new Error('the first join should have succeeded')
    }

    first.data.score = 7

    const second = join('Alice', 'session-alice')

    expect(second.status === 'success' && second.data.id).toBe(first.data.id)
    expect(second.status === 'success' && second.data.score).toBe(7)
    expect(room.players.size).toBe(1)
  })

  // `renameSeat` is the only way a name changes, so a screen that renamed
  // itself and then blinked off Wi-Fi comes back to the name it chose rather
  // than to the one still sitting in its memory.
  it('[room] keeps the name a returning seat already holds', () => {
    join('Alice', 'session-alice')
    join('Alicia', 'session-alice')

    expect([...room.players.values()].map((player) => player.nickname)).toEqual(
      ['Alice']
    )
  })

  it('[room] refuses a nickname another player is using', () => {
    join('Alice', 'session-alice')

    const clash = join('alice', 'session-bob')

    expect(clash.status === 'failure' && clash.error).toBe('nickname_taken')
  })

  it('[room] refuses a newcomer once the room is full', () => {
    for (let index = 0; index < MAX_PLAYERS_PER_ROOM; index++) {
      join(`Player ${index}`, `session-${index}`)
    }

    const overflow = join('Latecomer', 'session-late')

    expect(overflow.status === 'failure' && overflow.error).toBe('room_full')
  })

  // A number is the table's and counts seats that were dealt one: a guest
  // turned away at a full table must not leave a gap the next guest reads.
  it('[guest] deals no number to a guest a full room refuses', () => {
    for (let index = 1; index < MAX_PLAYERS_PER_ROOM; index++) {
      join(`Player ${index}`, `session-${index}`)
    }

    join(null, 'session-first-guest')

    const overflow = join(null, 'session-late')

    expect(overflow.status === 'failure' && overflow.error).toBe('room_full')

    removePlayer(room, 'player-session-1', NOW)

    const admitted = join(null, 'session-late')

    expect(admitted.status === 'success' && admitted.data.guestNumber).toBe(2)
  })

  // A guest's seat is written from its number in each screen's own language,
  // so the three wordings of a number are one name: typed, they name that
  // seat, or nobody's yet.
  it.each(['Invité 1', 'guest1', 'CONVIDADO  1'])(
    '[guest] refuses %s to a screen while the guest it names is at the table',
    (typed) => {
      join(null, 'session-guest')

      const clash = join(typed, 'session-typed')

      expect(clash.status === 'failure' && clash.error).toBe('nickname_taken')
      expect(room.players.size).toBe(1)
    }
  )

  it('[guest] refuses a guest’s wording no seat holds, which a later guest would', () => {
    const typed = join('Invité 4', 'session-typed')

    expect(typed.status === 'failure' && typed.error).toBe('nickname_taken')
    expect(room.players.size).toBe(0)
  })

  it('[guest] hands an away guest’s seat to the screen that types its number, in any language', () => {
    const guest = join(null, 'session-guest')

    if (guest.status !== 'success') {
      throw new Error('the guest should have been seated')
    }

    guest.data.score = 7
    markPlayerDisconnected(room, guest.data.id, NOW)

    const asked = join('Convidado 1', 'session-other')
    const back = joinAsPlayer({
      askedPiece: null,
      newPlayerId: 'player-session-other',
      nickname: 'Convidado 1',
      now: NOW,
      room,
      sessionId: 'session-other',
      takesBackAwaySeat: true
    })

    expect(asked.status === 'failure' && asked.error).toBe(
      'nickname_of_away_seat'
    )
    expect(back.status === 'success' && back.data.id).toBe(guest.data.id)
    expect(back.status === 'success' && back.data.score).toBe(7)
    expect(back.status === 'success' && back.data.guestNumber).toBe(1)
    expect(room.players.size).toBe(1)
  })

  it('[guest] gives a returning guest its own seat and number back', () => {
    const first = join(null, 'session-guest')

    join(null, 'session-other')

    const back = join(null, 'session-guest')

    expect(first.status === 'success' && first.data.guestNumber).toBe(1)
    expect(back.status === 'success' && back.data.guestNumber).toBe(1)
    expect(room.players.size).toBe(2)
  })

  // The seat taken over keeps its number, so the session that lost it must
  // not be dealt that number again.
  it('[guest] moves a guest’s number with the seat another screen takes back', () => {
    const guest = join(null, 'session-guest')

    if (guest.status !== 'success') {
      throw new Error('the guest should have been seated')
    }

    markPlayerDisconnected(room, guest.data.id, NOW)
    joinAsPlayer({
      askedPiece: null,
      newPlayerId: 'player-session-other',
      nickname: 'Invité 1',
      now: NOW,
      room,
      sessionId: 'session-other',
      takesBackAwaySeat: true
    })

    const first = join(null, 'session-guest')

    expect(first.status === 'success' && first.data.guestNumber).toBe(2)

    removePlayer(room, guest.data.id, NOW)

    const other = join(null, 'session-other')

    expect(other.status === 'success' && other.data.guestNumber).toBe(1)
  })

  it('[guest] forgets the oldest guests past four full tables of them', () => {
    const arrivals = 4 * MAX_PLAYERS_PER_ROOM + 1

    for (let index = 1; index <= arrivals; index++) {
      join(null, `session-${index}`)
      removePlayer(room, `player-session-${index}`, NOW)
    }

    const newest = join(null, `session-${arrivals}`)
    const oldest = join(null, 'session-1')

    expect(newest.status === 'success' && newest.data.guestNumber).toBe(
      arrivals
    )
    expect(oldest.status === 'success' && oldest.data.guestNumber).toBe(
      arrivals + 1
    )
  })
})

describe('renameSeat', () => {
  const seatOf = (nickname: string, sessionId: string) => {
    const joined = join(nickname, sessionId)

    if (joined.status !== 'success') {
      throw new Error('the join should have succeeded')
    }

    return joined.data
  }

  const rename = (participant: ReturnType<typeof seatOf>, nickname: string) =>
    renameSeat({ nickname, now: NOW, participant, room })

  it('[room] keeps the seat and the score across a rename', () => {
    const alice = seatOf('Alice', 'session-alice')

    alice.score = 7

    const renamed = rename(alice, 'Alicia')

    expect(renamed.status).toBe('success')
    expect(room.players.size).toBe(1)
    expect(room.players.get(alice.id)?.nickname).toBe('Alicia')
    expect(room.players.get(alice.id)?.score).toBe(7)
  })

  it('[room] refuses a nickname another player is using', () => {
    const alice = seatOf('Alice', 'session-alice')

    seatOf('Bob', 'session-bob')

    const clash = rename(alice, 'bob')

    expect(clash.status === 'failure' && clash.error).toBe('nickname_taken')
    expect(room.players.get(alice.id)?.nickname).toBe('Alice')
  })

  it.each(['Invité 2', 'guest 9', 'convidado1'])(
    '[guest] refuses a rename to %s, which reads as a guest’s seat',
    (typed) => {
      const alice = seatOf('Alice', 'session-alice')

      join(null, 'session-guest')

      const clash = rename(alice, typed)

      expect(clash.status === 'failure' && clash.error).toBe('nickname_taken')
      expect(room.players.get(alice.id)?.nickname).toBe('Alice')
    }
  )

  // Its own name typed back is nothing to refuse, in whichever language the
  // screen beside it reads the seat.
  it.each(['Invité 1', 'guest 1'])(
    '[guest] leaves a guest typing its own seat as %s the guest it is',
    (typed) => {
      const guest = join(null, 'session-guest')

      if (guest.status !== 'success') {
        throw new Error('the guest was not seated')
      }

      expect(rename(guest.data, typed).status).toBe('success')
      expect(guest.data.guestNumber).toBe(1)
      expect(guest.data.nickname).toBe('Guest 1')
    }
  )

  // A room full of seats is nothing a rename can make worse, and refusing one
  // there would strand the last player to arrive under a name they mistyped.
  it('[room] renames a seat in a room that is full', () => {
    const first = seatOf('Player 0', 'session-0')

    for (let index = 1; index < MAX_PLAYERS_PER_ROOM; index++) {
      seatOf(`Player ${index}`, `session-${index}`)
    }

    expect(rename(first, 'Alicia').status).toBe('success')
  })
})

describe('claimHost', () => {
  const A_STRANGERS_GUESS = 'ABCDABCD'

  const claim = ({
    at = NOW,
    hostTokenDigest = null,
    isHostConnected = false,
    sessionId
  }: {
    at?: number
    hostTokenDigest?: string | null
    isHostConnected?: boolean
    sessionId: string
  }) =>
    claimHost({ hostTokenDigest, isHostConnected, now: at, room, sessionId })

  const openingClaim = () =>
    claim({ hostTokenDigest: room.hostTokenDigest, sessionId: 'session-host' })

  /** When the console goes in these tests: after the seats taken at `NOW`. */
  const LEFT = NOW + 1_000
  const PAST_GRACE = LEFT + HOST_RECLAIM_GRACE_MS

  it('[room] hands the room to the screen that opened it', () => {
    expect(openingClaim().status).toBe('success')
    expect(room.hostSessionId).toBe('session-host')
  })

  it('[room] refuses the code alone before any console came', () => {
    const stranger = claim({ sessionId: 'session-stranger' })

    expect(stranger.status === 'failure' && stranger.error).toBe(
      'host_reconnecting'
    )
    expect(room.hostSessionId).toBeNull()
  })

  it('[room] refuses a second screen while a host is connected', () => {
    openingClaim()

    const intruder = claim({
      isHostConnected: true,
      sessionId: 'session-other'
    })

    expect(intruder.status === 'failure' && intruder.error).toBe(
      'host_already_connected'
    )
    expect(room.hostSessionId).toBe('session-host')
  })

  it('[room] lets the same host reclaim the room after a reload', () => {
    openingClaim()

    expect(
      claim({ isHostConnected: true, sessionId: 'session-host' }).status
    ).toBe('success')
  })

  it('[room] holds the room for the console that has just dropped', () => {
    openingClaim()
    markHostAway(room, NOW)

    const early = claim({
      at: NOW + HOST_RECLAIM_GRACE_MS - 1,
      sessionId: 'session-replacement'
    })

    expect(early.status === 'failure' && early.error).toBe('host_reconnecting')
    expect(room.hostSessionId).toBe('session-host')
  })

  // The room keeps `hostSessionId` after the tab closes, so without this a host
  // whose laptop slept would be locked out of their own game forever.
  it('[room] lets a seated player take over once the grace window runs out', () => {
    openingClaim()
    join('Zoe', 'session-replacement')
    markHostAway(room, LEFT)

    expect(
      claim({ at: PAST_GRACE, sessionId: 'session-replacement' }).status
    ).toBe('success')
    expect(room.hostSessionId).toBe('session-replacement')
    expect(room.hostLeftAt).toBeNull()
  })

  it('[room] refuses a stranger once the grace window runs out', () => {
    openingClaim()
    markHostAway(room, NOW)

    const stranger = claim({
      at: NOW + HOST_RECLAIM_GRACE_MS,
      sessionId: 'session-stranger'
    })

    expect(stranger.status === 'failure' && stranger.error).toBe(
      'host_reconnecting'
    )
    expect(room.hostSessionId).toBe('session-host')
  })

  // The code, then a seat: joining once the console has gone is the code alone
  // with one more step.
  it('[room] refuses a seat taken after the console left', () => {
    openingClaim()
    markHostAway(room, LEFT)
    join('Mallory', 'session-stranger', LEFT + 1)

    const latecomer = claim({ at: PAST_GRACE, sessionId: 'session-stranger' })

    expect(latecomer.status === 'failure' && latecomer.error).toBe(
      'host_reconnecting'
    )
    expect(room.hostSessionId).toBe('session-host')
  })

  // Taking over an away seat by its name shows no new seat on any screen, so
  // the seat's age cannot vouch for the screen that now holds it.
  it('[room] refuses an away seat taken over after the console left', () => {
    openingClaim()
    join('Zoe', 'session-zoe')
    markHostAway(room, LEFT)
    const zoe = [...room.players.values()][0]

    if (zoe === undefined) {
      throw new Error('Zoe should hold a seat')
    }

    zoe.isConnected = false
    joinAsPlayer({
      askedPiece: null,
      newPlayerId: 'player-stranger',
      nickname: 'Zoe',
      now: LEFT + 1,
      room,
      sessionId: 'session-stranger',
      takesBackAwaySeat: true
    })

    const adopter = claim({ at: PAST_GRACE, sessionId: 'session-stranger' })

    expect(adopter.status === 'failure' && adopter.error).toBe(
      'host_reconnecting'
    )
    expect(room.hostSessionId).toBe('session-host')
  })

  // A restarted object never hears the console's socket close: read back, the
  // room must still count it gone, or no seat could ever pick it up.
  it('[room] lets a seat rescue a room whose console left unseen', () => {
    openingClaim()
    join('Zoe', 'session-replacement')
    noticeUnseenHostExit({ isHostConnected: false, now: LEFT, room })

    expect(
      claim({ at: PAST_GRACE, sessionId: 'session-replacement' }).status
    ).toBe('success')
  })

  it('[room] keeps a console read back while it is still connected', () => {
    openingClaim()
    noticeUnseenHostExit({ isHostConnected: true, now: LEFT, room })

    expect(room.hostLeftAt).toBeNull()
  })

  it('[room] counts no console gone from a room none ever claimed', () => {
    join('Zoe', 'session-zoe')
    noticeUnseenHostExit({ isHostConnected: false, now: LEFT, room })

    const early = claim({ at: PAST_GRACE, sessionId: 'session-zoe' })

    expect(early.status === 'failure' && early.error).toBe('host_reconnecting')
  })

  it('[room] counts a seat gone whose close nobody heard, and keeps the ones still there', () => {
    join('Zoe', 'session-zoe')
    join('Max', 'session-max')
    noticeUnseenSeatExits({
      connectedIds: new Set(['player-session-max']),
      now: LEFT,
      room
    })

    expect(room.players.get('player-session-zoe')).toMatchObject({
      disconnectedAt: LEFT,
      isConnected: false
    })
    expect(room.players.get('player-session-max')).toMatchObject({
      disconnectedAt: null,
      isConnected: true
    })
  })

  it('[room] refuses a seated player in a room no console ever claimed', () => {
    join('Zoe', 'session-zoe')

    const early = claim({ at: PAST_GRACE, sessionId: 'session-zoe' })

    expect(early.status === 'failure' && early.error).toBe('host_reconnecting')
    expect(room.hostSessionId).toBeNull()
  })

  // The takeover was never the problem; it not being undoable was.
  it('[room] gives the room back to the screen holding the token', () => {
    openingClaim()
    join('Zoe', 'session-replacement')
    markHostAway(room, LEFT)
    claim({ at: PAST_GRACE, sessionId: 'session-replacement' })

    expect(
      claim({
        at: PAST_GRACE,
        hostTokenDigest: room.hostTokenDigest,
        isHostConnected: true,
        sessionId: 'session-host'
      }).status
    ).toBe('success')
    expect(room.hostSessionId).toBe('session-host')
  })

  it('[room] is no more open to a wrong token than to none', () => {
    openingClaim()

    const intruder = claim({
      hostTokenDigest: A_STRANGERS_GUESS,
      isHostConnected: true,
      sessionId: 'session-other'
    })

    expect(intruder.status === 'failure' && intruder.error).toBe(
      'host_already_connected'
    )
  })
})

describe('the two views', () => {
  beforeEach(() => {
    join('Alice', 'session-alice')
    room.trackPool = [
      {
        artist: 'Daft Punk',
        coverUrl: null,
        film: null,
        id: '3135556',
        title: 'Harder, Better, Faster, Stronger'
      }
    ]
  })

  it('[room] shows the host the pool, and no content before a round opens', () => {
    const view = toHostView({
      isHostConnected: true,
      now: NOW,
      room,
      seatId: null,
      walls: []
    })

    expect(view.remainingPoolSize).toBe(1)
    expect(view.currentContent).toBeNull()
  })

  it('[anti-cheat] lists what the table dealt to the console between rounds alone, never a line the host wrote', () => {
    room.playedContentIds = new Set([
      'quiz-1',
      'own:challenge:Sing',
      'deck:d:0'
    ])

    const viewOf = () =>
      toHostView({
        isHostConnected: true,
        now: NOW,
        room,
        seatId: null,
        walls: []
      })

    expect(viewOf().playedContentIds).toEqual(['quiz-1'])

    room.phase = 'playing'

    expect(viewOf().playedContentIds).toEqual([])
  })

  // The projection is the seam the whole anti-cheat guarantee rests on: a player
  // view is built from a room that holds the answer, and must not carry it.
  it('[anti-cheat] never puts the pool or the track in a player view', () => {
    const player = [...room.players.values()][0]

    if (player === undefined) {
      throw new Error('the fixture should have seated a player')
    }

    const serialised = JSON.stringify(
      toPlayerView({
        isHostConnected: true,
        isWallConnected: false,
        now: NOW,
        room,
        youId: player.id
      })
    )

    expect(serialised).not.toContain('Daft Punk')
    expect(serialised).not.toContain('cdnt-preview')
    expect(serialised).not.toContain('remainingPoolSize')
    expect(JSON.parse(serialised).youId).toBe(player.id)
  })

  it('[room] tells each player which seat is theirs', () => {
    join('Bob', 'session-bob')

    const [alice, bob] = [...room.players.values()]

    expect(
      toPlayerView({
        isHostConnected: true,
        isWallConnected: false,
        now: NOW,
        room,
        youId: alice?.id ?? ''
      }).youId
    ).not.toBe(
      toPlayerView({
        isHostConnected: true,
        isWallConnected: false,
        now: NOW,
        room,
        youId: bob?.id ?? ''
      }).youId
    )
  })
})

describe('removePlayer', () => {
  it('[room] frees the seat and the nickname', () => {
    const joined = join('Alice', 'session-alice')

    if (joined.status !== 'success') {
      throw new Error('the join should have succeeded')
    }

    removePlayer(room, joined.data.id, NOW)

    expect(room.players.size).toBe(0)
    expect(join('Alice', 'session-carol').status).toBe('success')
  })
})
