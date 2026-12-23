import { QRCodeSVG } from 'qrcode.react'
import type React from 'react'

import type { RoomCode } from '@melee/protocol/identifiers'

import {
  playUrlFor,
  scannedUrlOf,
  useJoinHost
} from '@/infrastructure/router/navigation'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'

import { CopyButton } from './copy-button'
import { ShareButton } from './share-button'

import './room-invitation.sass'

type RoomInvitationProps = {
  /**
   * A screen nobody is at: a wall, a projector, a television across the room.
   * It carries the invitation and no control, because the code cannot be taken
   * anywhere from four metres away and a button there would be the only thing
   * on the screen that is not the invitation.
   *
   * The other four stages are all screens somebody is holding or standing at,
   * and on those the code is copied to be sent somewhere.
   */
  isUnattended?: boolean
  /**
   * Read from the address bar rather than from a view, which is what lets a
   * screen put the code up before the socket has answered — and what lets the
   * poster page carry the invitation with no socket at all.
   */
  roomCode: RoomCode
}

/**
 * What the room is reading, as opposed to what any one screen is deciding: the
 * code to say out loud, the square to scan, the address to type.
 *
 * It belongs to the shell rather than to the host, because the way into a room
 * cannot live only on the screen running it — that screen is allowed to be a
 * phone, and then the invitation is in one hand and nobody else's.
 *
 * **The size is the stage's, not the component's.** `--invitation-code-size`
 * and `--invitation-qr-max-width` are the two seams: a console reads its code
 * from four metres, a popover has 280px to spend, and a projector has a wall.
 * The default is the sentence the console's comment already made — as large as
 * its own column allows — because `container-type` is declared here, so a
 * container unit written by any stage resolves against this box wherever it is
 * rendered.
 */
export const RoomInvitation: React.FC<RoomInvitationProps> = ({
  isUnattended,
  roomCode
}) => {
  const translate = useTranslate()

  return (
    <CodeAndSquare
      caption={translate('invite.title')}
      code={roomCode}
      codeCaption={<TypeItCaption />}
      isUnattended={isUnattended}
      shareTitle={translate('invite.shareTitle', { code: roomCode })}
      url={playUrlFor(roomCode)}
    />
  )
}

/**
 * The address of the page, in one piece: a line too short for the sentence
 * breaks before it, and a card narrower than the address sizes it by its
 * length.
 */
const joinAddress = (host: string): React.ReactNode => (
  <span className='address' style={{ '--address-length': host.length }}>
    {host}
  </span>
)

/**
 * Where a room's code is typed: the host the page is served from, which opens
 * on the box that takes a code.
 */
export const TypeItCaption: React.FC = () => {
  const translate = useTranslate()
  const host = useJoinHost()

  return (
    <RichText
      parts={translate.rich('invite.typeIt', { address: joinAddress, host })}
    />
  )
}

type CodeAndSquareProps = {
  /** What to do with the square, under it. */
  caption: string
  /** Read aloud and typed — the short form of what the square encodes. */
  code: string
  /** What to do with the code, under it. Omitted where the code is not typed by anyone. */
  codeCaption?: React.ReactNode
  /** As on `RoomInvitation`: no copy control on a screen nobody is at. */
  isUnattended?: boolean
  /** What the share sheet sends with the link; without it there is no share. */
  shareTitle?: string
  /**
   * What the square encodes, in upper case, and printed under it as given for
   * whoever cannot scan — so its path must be one the router reads in any case.
   */
  url: string
}

/**
 * The composition every way into something takes on this product — a code to
 * say, a square to scan, an address to type — for the one case that is not a
 * room: a wall waiting to be told which room it shows.
 */
export const CodeAndSquare: React.FC<CodeAndSquareProps> = ({
  caption,
  code,
  codeCaption,
  isUnattended,
  shareTitle,
  url
}) => (
  <section className='room-invitation'>
    <div className='code'>
      <p className='room-code'>{code}</p>
      {codeCaption !== undefined && (
        <p className='code-caption'>{codeCaption}</p>
      )}
      {!isUnattended && <CopyButton label='invite.copyCode' value={code} />}
    </div>
    <div className='qr'>
      {/*
        Hidden rather than named. `qrcode.react` stamps `role="img"` on the
        square whether or not it was given a `title`, so an unnamed one is a
        graphic with no alternative — and the alternative is already on the
        screen twice: the line under it says what to do with the square, and
        the address below that is what the square encodes. A screen reader
        cannot point a camera at anything, so naming it would announce a
        shortcut its listener has no way to take, ahead of the address that
        is the way in.
      */}
      <div className='qr-card'>
        <QRCodeSVG
          aria-hidden='true'
          bgColor='transparent'
          fgColor='currentColor'
          marginSize={0}
          size={256}
          value={scannedUrlOf(url)}
        />
      </div>
      <div className='qr-words'>
        <p className='invite'>{caption}</p>
        <JoinUrl url={url} />
        {!isUnattended && (
          <div className='link-actions'>
            <CopyButton label='invite.copyLink' value={url} />
            {shareTitle !== undefined && (
              <ShareButton title={shareTitle} url={url} />
            )}
          </div>
        )}
      </div>
    </div>
  </section>
)

/**
 * Broken, when it must be, between the host and the path — never inside the
 * code at the end, which is the half somebody reads aloud.
 */
const JoinUrl: React.FC<{ url: string }> = ({ url }) => {
  const pathStart = url.indexOf('/', url.indexOf('//') + 2)

  return (
    <p className='join-url'>
      {url.slice(0, pathStart)}
      <wbr />
      {url.slice(pathStart)}
    </p>
  )
}
