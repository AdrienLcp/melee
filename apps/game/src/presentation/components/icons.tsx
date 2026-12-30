import {
  ArrowRight,
  ArrowRightLeft,
  ArrowUpDown,
  BellRing,
  Bookmark,
  BookOpen,
  Brain,
  Bug,
  BuildingComplex,
  Calculator,
  CaseSensitive,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleQuestionMark,
  Copy,
  CornerUpLeft,
  CornerUpRight,
  createLucideIcon,
  Crown,
  Delete,
  Dice5,
  Divide,
  Download,
  Earth,
  EighthNotes,
  Ellipsis,
  Flag,
  Flame,
  Focus,
  Grid3x3,
  GripVertical,
  Hourglass,
  House,
  Image as ImageGlyph,
  Layers,
  Lightbulb,
  Link as LinkGlyph,
  Lock,
  type LucideIcon,
  Map as MapGlyph,
  Maximize,
  Megaphone,
  Merge,
  MessageSquareExclamationPoint,
  Minimize,
  Minus,
  MonitorPlay,
  Palette,
  PanelRightClose,
  PanelRightOpen,
  PanelsTopLeft,
  Pause,
  Pencil,
  PencilLine,
  PenLine,
  PiggyBank,
  Play,
  Plus,
  Puzzle,
  QrCode,
  RotateCcw,
  RotateCcwClock,
  RotateCw,
  Ruler,
  Scroll,
  Scaling,
  Search,
  Share,
  Shuffle,
  SlidersHorizontal,
  SpellCheck,
  Square,
  SquarePlus,
  SquareStack,
  Star,
  Telescope,
  TriangleExclamationPoint,
  Trophy,
  Tv,
  Undo2,
  Upload,
  Users,
  Volume2,
  WholeWord,
  WifiOff,
  X,
  Zap
} from 'lucide-react'
import type React from 'react'

import type { GameKind } from '@melee/protocol/game'

import { FAMILY, inFamily } from './shell-icons'

export const AnnounceIcon = inFamily(Megaphone)
export const ArrowIcon = inFamily(ArrowRight)
export const CheckIcon = inFamily(Check)
export const BugIcon = inFamily(Bug)
export const ChevronIcon = inFamily(ChevronDown)
export const ChevronLeftIcon = inFamily(ChevronLeft)
export const ChevronRightIcon = inFamily(ChevronRight)
export const ChevronUpIcon = inFamily(ChevronUp)
export const ControlsIcon = inFamily(SlidersHorizontal)
export const CopyIcon = inFamily(Copy)
/** The link a press copies, where the copy glyph would read as a duplicate. */
export const CopyLinkIcon = inFamily(LinkGlyph)
export const CrossIcon = inFamily(X)
export const FaultIcon = inFamily(TriangleExclamationPoint)
export const CrownIcon = inFamily(Crown, { fill: 'currentColor' })
export const LockIcon = inFamily(Lock)
export const CitiesIcon = inFamily(BuildingComplex)
export const FlagIcon = inFamily(Flag)
export const OutlineIcon = inFamily(MapGlyph)
export const PictureIcon = inFamily(ImageGlyph)
// Its pips are near-zero-length strokes, which a butt cap draws as nothing.
export const ExportIcon = inFamily(Download)
export const ImportIcon = inFamily(Upload)
export const ResizeIcon = inFamily(ArrowUpDown)
export const DivideIcon = inFamily(Divide)
export const DiceIcon = inFamily(Dice5, { strokeLinecap: 'square' })
export const EraseIcon = inFamily(Delete)
export const ShuffleIcon = inFamily(Shuffle)
export const TrophyIcon = inFamily(Trophy)
export const TurnLeftIcon = inFamily(CornerUpLeft)
export const TurnRightIcon = inFamily(CornerUpRight)
export const UndoIcon = inFamily(Undo2)
export const FinishIcon = inFamily(Flag)
export const GripIcon = inFamily(GripVertical)
export const InstallIcon = inFamily(SquarePlus)
export const FullscreenEnterIcon = inFamily(Maximize)
export const FullscreenExitIcon = inFamily(Minimize)
export const MergeIcon = inFamily(Merge)
export const MinusIcon = inFamily(Minus)
export const MoreIcon = inFamily(Ellipsis)
export const MoveIcon = inFamily(ArrowRightLeft)
export const RulesIcon = inFamily(BookOpen)
export const ReloadIcon = inFamily(RotateCw)
export const ReviewIcon = inFamily(MessageSquareExclamationPoint)
export const SearchIcon = inFamily(Search)
export const StatsIcon = inFamily(ChartColumn)
export const OfflineIcon = inFamily(WifiOff)
export const PanelFoldIcon = inFamily(PanelRightClose)
export const PanelOpenIcon = inFamily(PanelRightOpen)
export const PaletteIcon = inFamily(Palette)
export const PauseIcon = inFamily(Pause)
export const PlayIcon = inFamily(Play)
export const PlayersIcon = inFamily(Users)
export const ReplayIcon = inFamily(RotateCcw)
export const RenameIcon = inFamily(Pencil)
export const SavedIcon = inFamily(Bookmark)
export const PenIcon = inFamily(PenLine)
export const PilesIcon = inFamily(Layers)
export const PlusIcon = inFamily(Plus)
/** Another of this game: a second card fanned behind the first, a plus on the front one. */
export const VariantIcon = inFamily(
  createLucideIcon('variant', [
    [
      'rect',
      {
        height: '14',
        key: 'back',
        rx: '2',
        transform: 'rotate(14 15 9.5)',
        width: '11',
        x: '9.5',
        y: '2.5'
      }
    ],
    [
      'rect',
      { height: '14', key: 'front', rx: '2', width: '11', x: '3.5', y: '7.5' }
    ],
    ['path', { d: 'M9 11.5v6M6 14.5h6', key: 'plus' }]
  ]),
  { strokeWidth: 2.5 }
)
export const QrCodeIcon = inFamily(QrCode)
export const IdentifyIcon = inFamily(Focus)
export const ScreenIcon = inFamily(Tv)
export const SoundIcon = inFamily(Volume2)
export const StageIcon = inFamily(MonitorPlay)
export const StarIcon = inFamily(Star)
export const StopIcon = inFamily(Square)
export const StartIcon = inFamily(House)
export const TableIcon = inFamily(PanelsTopLeft)
/** The console's rules tab: a scroll, the open book being one game's own rules. */
export const TableRulesIcon = inFamily(Scroll)
export const ShareIcon = inFamily(Share)
export const WorldIcon = inFamily(Earth)

const GAME_GLYPHS = {
  atlas: Earth,
  blacksquare: Grid3x3,
  blindtest: EighthNotes,
  buzzer: BellRing,
  challenge: Trophy,
  estimate: Ruler,
  fiveclues: Telescope,
  higherlower: ArrowUpDown,
  innerclock: Hourglass,
  lights: Lightbulb,
  longestword: SpellCheck,
  makenumber: Calculator,
  matchsticks: Flame,
  mostlikely: Users,
  mysteryword: WholeWord,
  pairsbrawl: SquareStack,
  petitbac: CaseSensitive,
  puzzles: Puzzle,
  quiz: CircleQuestionMark,
  reflex: Zap,
  rush: PiggyBank,
  scale: Scaling,
  slate: PencilLine,
  swatch: Palette,
  thinkalike: Brain,
  timeline: RotateCcwClock
} as const satisfies Record<GameKind, LucideIcon>

type GameIconProps = {
  game: GameKind
}

/**
 * What a game is, in one glyph: the same one on its spine and on its box. It
 * stands beside display lettering at 0.8em, where the family's 3.5 units close
 * up the question mark's counter.
 */
export const GameIcon: React.FC<GameIconProps> = ({ game }) => {
  const Glyph = GAME_GLYPHS[game]

  return <Glyph {...FAMILY} className='game-icon' strokeWidth={2.75} />
}
