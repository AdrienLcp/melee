import { z } from 'zod'

export const protocolErrorCodes = [
  'room_not_found',
  'room_full',
  'room_closed',
  /**
   * The host taking a seat back. Fatal like `room_closed`, and the one exit a
   * player does not choose — so it is the one that has to be said out loud, or
   * a screen holding a `youId` the roster no longer has simply stops counting.
   * It voids the seat too: the room is still there, and a claim replayed on the
   * next reload would walk straight back in.
   */
  'removed_by_host',
  'nickname_taken',
  /**
   * The name asked for is a seat whose screen went away — the same player most
   * of the time, back on a device that lost its claim (a scanner's own browser,
   * then the real one). Non-fatal: the form offers to take the seat back
   * (`takesBackAwaySeat`), or another name.
   */
  'nickname_of_away_seat',
  'invalid_message',
  'protocol_version_mismatch',
  'host_already_connected',
  /**
   * A second console arriving in the seconds after the first one's socket died.
   * Its own code rather than `host_already_connected`, because nobody is
   * connected and the two ask for different things: one says the room is taken,
   * this one says waiting will do — a lid closing and a Wi-Fi blink both land
   * here, and the room is handed over anyway once the window runs out.
   */
  'host_reconnecting',
  /**
   * A session opened one socket too many on its seat, and this was its
   * oldest. Fatal, so the tabs of one browser do not take the seat from each
   * other in turn, and it keeps the session: the newest screen holds the very
   * same seat.
   */
  'opened_elsewhere',
  'host_only_action',
  /**
   * A wall without the room's token. Fatal: the wall carries the clip, whose
   * URL names the track, so it is not something the room code alone opens —
   * the screen has to be paired by the host's device first.
   */
  'wall_not_paired',
  /**
   * The console let this wall go. Fatal, so it stops reconnecting on the token
   * it still holds; the screen goes back to offering a pairing code.
   */
  'wall_dismissed',
  /** A wall pairing code that expired, was collected, or never existed. */
  'pairing_not_found',
  /**
   * A frame from the floor while the room has no console. The host's browser is
   * the speaker and the judge, so their leaving freezes every timer — but a
   * frozen round the floor can still fill in is not frozen: everyone answering
   * satisfies `everyoneIsDone`, closes the round and arms the next clip for a
   * screen that is not there to play it. The player's screen already draws
   * the pause; this is the server saying the same thing, which is the half
   * that decides.
   */
  'host_away',
  /**
   * A frame from the floor while the host holds the room on pause. Its own
   * code rather than `host_away`, because the console is right there: the
   * table is waiting for somebody, not for the screen running it.
   */
  'room_paused',
  'wrong_phase',
  'stale_round',
  'already_buzzed',
  'player_locked_out',
  /**
   * A press that beat the screen it was reacting to, or landed inside the
   * hundred milliseconds after it that no human reaction fits into. Its own code
   * rather than `player_locked_out`, even though the lockout is exactly what it
   * causes: the player has to be told *too early* rather than *you already
   * missed*, or a player who jumped the gun reads it as the game being broken.
   */
  'false_start',
  /**
   * A rush take landing before the pot moves. Its own code rather than
   * `wrong_phase`, and it costs nothing: the pot is worth nothing yet, so the
   * seat keeps its take and is told to wait for the climb.
   */
  'pot_not_climbing',
  /**
   * A frame from a client that took its seat after the round was under way. It
   * keeps the seat and plays from the next round; the screen is what stops it
   * acting in this one, and this is the backstop behind that — a socket is
   * whatever its owner makes it.
   */
  'joined_mid_round',
  /**
   * A frame playing the round from the console's own seat while that round is
   * one the console judges. The seat and its score are kept; it plays again on
   * the next round nobody has to judge.
   */
  'judging_round',
  /**
   * An answer from a seat a duel did not draw. Its own code rather than
   * `joined_mid_round`: the seat was there all along, and the screen owes it a
   * wait for the duel to end rather than an apology for arriving late.
   */
  'not_your_turn',
  /**
   * A round was asked for in a room whose game nobody has picked yet. Its own
   * code rather than `wrong_phase`, because the phase is right — the lobby is
   * exactly where this happens — and what is missing is a decision the host can
   * make on the screen they are looking at.
   */
  'no_game_chosen',
  /**
   * A team frame the room's teams do not allow now: a draw or a switch once
   * the game is under way, a pick in a room the console deals out, a seat or a
   * team that is not there.
   */
  'teams_locked',
  /**
   * A team asking for a pawn colour another team already holds — the second
   * of two presses racing for it. Non-fatal: the picker redraws the colour as
   * taken and the seat picks another.
   */
  'colour_taken',
  /**
   * A phone asking for a seat in a room whose teams answer aloud. Non-fatal
   * like `room_full`: nothing is wrong with the screen, the table simply plays
   * without one, and the host can switch the room back in the lobby.
   */
  'room_plays_aloud',
  /**
   * A spoken black-square round asked of a room where fewer than two teams hold
   * a connected seat: one team guesses and a seat of another keeps the list,
   * so the round cannot open until the teams are filled.
   */
  'spoken_needs_two_teams',
  /**
   * A Petit Bac stop from a sheet with a line still blank. Its own code: the
   * seat can act on it — one more word and the stop is theirs.
   */
  'sheet_not_full',
  /**
   * A Petit Bac vote from a seat that said it was done with the category.
   * Done is final: the category settles the moment the last seat is done.
   */
  'vote_finished',
  /**
   * A colour sent while the one to rebuild is still on screen. Non-fatal: the
   * seat keeps its one shot, and rebuilding a colour while looking at it is
   * copying it.
   */
  'colour_still_shown',
  /**
   * A word game's line that is not one word once folded — a hyphen, an
   * apostrophe, a space or a digit. Non-fatal, like the four after it: a
   * refused line costs nothing, because it is a typo.
   */
  'not_one_word',
  /** A mystery-word try that is not the hidden word's length. */
  'wrong_length',
  /** A mystery-word try that does not start with the letter every screen shows. */
  'wrong_first_letter',
  /** A word game's line the round's dictionary does not know. */
  'not_in_dictionary',
  /** A longest-word line using a letter the draw lacks, or more often than it was drawn. */
  'letter_not_in_draw',
  /**
   * A make-the-number calculation the tiles cannot make: an operand out of
   * reach or used twice, a subtraction reaching zero, a division leaving a
   * remainder. Non-fatal and free: a tapping screen never sends one, so it
   * only meets a forged frame.
   */
  'invalid_calculation',
  /**
   * A puzzles move the seat's board does not allow — a slide through a
   * block, a press past the board, a move of the other puzzle — or sent for a
   * board the seat is not on. Non-fatal and free: the seat's screen applies
   * only legal moves, so it meets a frame that crossed another, and the
   * snapshot sent with the refusal puts the screen back on the server's
   * board.
   */
  'illegal_move',
  /** A chat message sent inside `CHAT_COOLDOWN_MS` of the seat's last one. */
  'chat_too_fast',
  'no_content_available',
  'music_source_unavailable',
  'rate_limited',
  'internal_error'
] as const

export const protocolErrorCodeSchema = z.enum(protocolErrorCodes)

export type ProtocolErrorCode = z.infer<typeof protocolErrorCodeSchema>
