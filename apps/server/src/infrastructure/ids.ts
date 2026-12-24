import { nanoid } from 'nanoid'

import {
  WALL_PAIRING_CODE_LENGTH,
  type WallPairingCode
} from '@melee/protocol/http'
import {
  type HostToken,
  type PlayerId,
  ROOM_CODE_ALPHABET,
  type RoundId,
  type WallKey
} from '@melee/protocol/identifiers'

import { generateHostToken } from '@melee/core/room/host-token'
import { generateCode, secureRandomIndex } from '@melee/core/room/random-code'

const PLAYER_ID_LENGTH = 12
const ROUND_ID_LENGTH = 10
const CLIP_ID_LENGTH = 21
const DECK_ID_LENGTH = 8
/** 43 of nanoid's 64 symbols: 258 random bits, for a secret nobody types. */
const WALL_SECRET_LENGTH = 43
const WALL_KEY_LENGTH = 43
const ERROR_ID_LENGTH = 16

export const newPlayerId = (): PlayerId => nanoid(PLAYER_ID_LENGTH)

export const newRoundId = (): RoundId => nanoid(ROUND_ID_LENGTH)

/** What a player's screen asks a clip by, in place of an address that names the track. */
export const newClipId = (): string => nanoid(CLIP_ID_LENGTH)

export const newDeckId = (): string => nanoid(DECK_ID_LENGTH)

/** Minted with the room and handed to its creator alone. */
export const newHostToken = (): HostToken => generateHostToken()

/** Proves a polling screen is the one that asked for its pairing code. */
export const newWallSecret = (): string => nanoid(WALL_SECRET_LENGTH)

/** Admits one paired wall to one room, and nothing else. */
export const newWallKey = (): WallKey => nanoid(WALL_KEY_LENGTH)

/** Names one server fault where the platform gave the request no `cf-ray`. */
export const newErrorId = (): string => nanoid(ERROR_ID_LENGTH)

/** Read off a television across a room, so it is drawn from the room code's unambiguous alphabet. */
export const newWallPairingCode = (): WallPairingCode =>
  generateCode({
    alphabet: ROOM_CODE_ALPHABET,
    length: WALL_PAIRING_CODE_LENGTH,
    randomIndex: secureRandomIndex
  })
