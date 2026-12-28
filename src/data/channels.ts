/**
 * Creator channels for the community streaming side of Ciel.
 * Everything here is demo data: invented creators, streams and numbers.
 */

export type ChannelSport =
  | 'Cricket'
  | 'Football'
  | 'Kabaddi'
  | 'Hockey'
  | 'Badminton'
  | 'Motorsport'
  | 'Athletics'
  | 'Tennis'
  | 'Basketball'
  | 'Combat';

/** Live score a creator keeps up to date from the studio. */
export type Scoreboard =
  | {
      kind: 'cricket';
      batting: string;
      bowling: string;
      runs: number;
      wickets: number;
      /** legal balls bowled */
      balls: number;
      maxOvers: number;
      target?: number;
    }
  | {
      kind: 'points';
      home: string;
      away: string;
      homeScore: number;
      awayScore: number;
      period: string;
    };

export interface LiveSession {
  title: string;
  scoreboard?: Scoreboard;
  viewers: number;
  /** epoch ms */
  startedAt: number;
  tags: string[];
  image?: string;
  /** The creator is on a break: viewers see a "Be right back" screen. */
  paused?: boolean;
}

export interface PastBroadcast {
  id: string;
  title: string;
  duration: string;
  views: number;
  ago: string;
  image?: string;
}

export interface Channel {
  id: string; // handle, used in URLs
  name: string;
  sport: ChannelSport;
  color: string;
  verified?: boolean;
  bio: string;
  followers: number;
  language: string;
  location: string;
  image?: string;
  /** Optional looping clip at /videos/<file>; the photo is used until it loads. */
  video?: string;
  /** Players under 18 appear: chat is followers-only, links are off, location is hidden. */
  youth?: boolean;
  live: LiveSession | null;
  nextStream?: string;
  vods: PastBroadcast[];
  /** The signed-in viewer's own channel. */
  isYou?: boolean;
}

export interface SportCategory {
  id: ChannelSport;
  label: string;
  image?: string;
  /** Fallback art when there is no photo. */
  tint: [string, string];
}

const img = (name: string) => `/images/${name}.webp`;

export const CATEGORIES: SportCategory[] = [
  { id: 'Cricket', label: 'Cricket', image: img('ipl_wankhede_night_1798268189064'), tint: ['#0EA5E9', '#1E3A8A'] },
  { id: 'Football', label: 'Football', image: img('epl_london_night_match_1798269312841'), tint: ['#22C55E', '#14532D'] },
  { id: 'Kabaddi', label: 'Kabaddi', image: img('kabaddi_match_action_1798264024174'), tint: ['#F97316', '#7C2D12'] },
  { id: 'Hockey', label: 'Hockey', image: img('hockey_pro_league_1798264025332'), tint: ['#06B6D4', '#164E63'] },
  { id: 'Badminton', label: 'Badminton', image: img('badminton_indoor_rally_1798269313250'), tint: ['#EAB308', '#713F12'] },
  { id: 'Motorsport', label: 'Motorsport', image: img('formula1_singapore_night_1798269311857'), tint: ['#EF4444', '#450A0A'] },
  { id: 'Athletics', label: 'Athletics', image: img('olympics_athletics_stadium_1798267078259'), tint: ['#A78BFA', '#312E81'] },
  { id: 'Tennis', label: 'Tennis', tint: ['#BEF264', '#365314'] },
  { id: 'Basketball', label: 'Basketball', tint: ['#FB923C', '#431407'] },
  { id: 'Combat', label: 'Combat sports', tint: ['#F43F5E', '#4C0519'] },
];

export function categoryStats(channels: Channel[], sport: ChannelSport) {
  const live = channels.filter((c) => c.sport === sport && c.live);
  return { liveCount: live.length, viewers: live.reduce((sum, c) => sum + (c.live?.viewers ?? 0), 0) };
}

export const categoryOf = (sport: ChannelSport) => CATEGORIES.find((c) => c.id === sport)!;

const mins = (m: number) => Date.now() - m * 60_000;

const BASE_CHANNELS: Channel[] = [
  {
    id: 'boundaryrope',
    name: 'Boundary Rope',
    sport: 'Cricket',
    color: '#38BDF8',
    verified: true,
    bio: 'Women’s domestic cricket, ball by ball. Three cameras, two commentators, zero ads in the death overs.',
    followers: 182_400,
    language: 'English',
    location: 'Bengaluru',
    image: img('womens_cricket_chinnaswamy_1798269314792'),
    live: {
      title: 'State Women’s T20 Final · last 5 overs, 38 needed',
      viewers: 5_340,
      startedAt: mins(134),
      scoreboard: { kind: 'cricket', batting: 'KAR', bowling: 'MUM', runs: 133, wickets: 5, balls: 90, maxOvers: 20, target: 171 },
      tags: ['T20', 'Women’s cricket', 'Multi-cam'],
    },
    vods: [
      { id: 'br-1', title: 'Semi-final 2: super over finish', duration: '3:12:40', views: 41_200, ago: '2 days ago' },
      { id: 'br-2', title: 'Captains’ press conference, live', duration: '38:05', views: 9_800, ago: '3 days ago' },
      { id: 'br-3', title: 'Group stage round-up show', duration: '1:04:22', views: 12_100, ago: '1 week ago' },
    ],
  },
  {
    id: 'gullycricketlive',
    name: 'Gully Cricket Live',
    sport: 'Cricket',
    color: '#F59E0B',
    verified: true,
    bio: 'Tennis-ball tournaments from Mumbai’s maidans, streamed from a phone on a tripod and a lot of heart.',
    followers: 96_700,
    language: 'Hindi',
    location: 'Mumbai',
    image: img('t10_cricket_abu_dhabi_1798267078718'),
    live: {
      title: 'Sunday tennis-ball final: Dharavi XI vs Sion Strikers',
      viewers: 3_210,
      startedAt: mins(52),
      scoreboard: { kind: 'cricket', batting: 'SIO', bowling: 'DHA', runs: 87, wickets: 3, balls: 68, maxOvers: 12, target: 131 },
      tags: ['Tennis-ball', 'Hindi', 'Local'],
    },
    vods: [
      { id: 'gc-1', title: 'Quarter-finals, full day', duration: '6:48:10', views: 22_900, ago: '6 days ago' },
      { id: 'gc-2', title: '36 off the last over (yes, really)', duration: '12:41', views: 88_300, ago: '2 weeks ago' },
    ],
  },
  {
    id: 'raidroom',
    name: 'Raid Room',
    sport: 'Kabaddi',
    color: '#FB923C',
    verified: true,
    bio: 'Inter-college and district kabaddi from Maharashtra. Raid stats on screen, commentary in Marathi and Hindi.',
    followers: 74_150,
    language: 'Marathi',
    location: 'Pune',
    image: img('kabaddi_match_action_1798264024174'),
    live: {
      title: 'Inter-college kabaddi, day 2 · Fergusson vs COEP',
      viewers: 4_620,
      startedAt: mins(88),
      scoreboard: { kind: 'points', home: 'FER', away: 'COE', homeScore: 28, awayScore: 31, period: '2nd half' },
      tags: ['Kabaddi', 'College', 'Marathi'],
    },
    vods: [
      { id: 'rr-1', title: 'Day 1: every super raid', duration: '18:30', views: 31_400, ago: 'Yesterday' },
      { id: 'rr-2', title: 'How to defend an ankle hold', duration: '24:12', views: 15_700, ago: '1 week ago' },
    ],
  },
  {
    id: 'thirdman',
    name: 'Third Man Analysis',
    sport: 'Cricket',
    color: '#818CF8',
    bio: 'Field maps, pitch maps and arguments about fine leg. Live tactics shows on match nights.',
    followers: 131_900,
    language: 'English',
    location: 'Chennai',
    image: img('sa20_newlands_twilight_1798268190128'),
    live: {
      title: 'Tactics board: how to bowl to left-handers at the death',
      viewers: 2_880,
      startedAt: mins(41),
      tags: ['Analysis', 'Talk show'],
    },
    vods: [
      { id: 'tm-1', title: 'Spin in the powerplay: does it work?', duration: '1:22:09', views: 47_600, ago: '4 days ago' },
      { id: 'tm-2', title: 'Viewer Q&A: field settings', duration: '58:44', views: 18_300, ago: '1 week ago' },
    ],
  },
  {
    id: 'sundayleaguefc',
    name: 'Sunday League FC',
    sport: 'Football',
    color: '#4ADE80',
    bio: 'Amateur football with pro production values. Mumbai’s Division 2, every weekend.',
    followers: 58_300,
    language: 'English',
    location: 'Mumbai',
    image: img('isl_football_derby_1798264023832'),
    live: {
      title: 'Division 2 play-off: Bandra Blues vs Khar United',
      viewers: 1_420,
      startedAt: mins(63),
      scoreboard: { kind: 'points', home: 'BAN', away: 'KHR', homeScore: 2, awayScore: 1, period: '2nd half' },
      tags: ['Amateur', '7-a-side'],
    },
    vods: [
      { id: 'sl-1', title: 'Matchday 14: the 5-4 thriller', duration: '1:48:30', views: 12_600, ago: '1 week ago' },
    ],
  },
  {
    id: 'pitchside',
    name: 'Pitchside Tactics',
    sport: 'Football',
    color: '#22D3EE',
    verified: true,
    bio: 'A high tactical camera at youth football, so you can see every shape and press.',
    followers: 112_000,
    language: 'English',
    location: 'Kolkata',
    image: img('laliga_madrid_clasico_1798269312272'),
    youth: true,
    live: {
      title: 'Tactical cam: U-19 State Cup semi-final',
      viewers: 2_090,
      startedAt: mins(27),
      scoreboard: { kind: 'points', home: 'WB', away: 'ODI', homeScore: 1, awayScore: 1, period: '62′' },
      tags: ['Youth', 'Tactical cam', 'U-19'],
    },
    vods: [
      { id: 'pt-1', title: 'Breaking down a 4-3-3 press', duration: '42:18', views: 36_900, ago: '3 days ago' },
      { id: 'pt-2', title: 'U-17 final, tactical cam', duration: '1:55:02', views: 21_800, ago: '2 weeks ago' },
    ],
  },
  {
    id: 'shuttlesisters',
    name: 'Shuttle Sisters',
    sport: 'Badminton',
    color: '#FACC15',
    bio: 'Two national-level doubles players training live. Ask questions in chat, we answer between sets.',
    followers: 49_800,
    language: 'English',
    location: 'Hyderabad',
    image: img('badminton_indoor_rally_1798269313250'),
    live: {
      title: 'Doubles training: net kills and flat drives, ask us anything',
      viewers: 1_730,
      startedAt: mins(19),
      tags: ['Training', 'Q&A'],
    },
    vods: [
      { id: 'ss-1', title: 'Footwork drills for beginners', duration: '33:50', views: 27_400, ago: '5 days ago' },
    ],
  },
  {
    id: 'apexkarting',
    name: 'Apex Karting',
    sport: 'Motorsport',
    color: '#F87171',
    bio: 'Club karting with onboard cameras and live timing. Grassroots racing, done properly.',
    followers: 38_600,
    language: 'English',
    location: 'Coimbatore',
    image: img('formula1_singapore_night_1798269311857'),
    live: {
      title: 'Club championship, round 4 · onboard with P1',
      viewers: 2_560,
      startedAt: mins(74),
      tags: ['Karting', 'Onboard', 'Live timing'],
    },
    vods: [
      { id: 'ak-1', title: 'Round 3 race, full onboard', duration: '24:31', views: 14_200, ago: '2 weeks ago' },
    ],
  },
  {
    id: 'stickandball',
    name: 'Stick & Ball',
    sport: 'Hockey',
    color: '#2DD4BF',
    bio: 'Junior and women’s hockey from Odisha and Punjab. Drag-flick slow-motion replays on request.',
    followers: 27_300,
    language: 'Hindi',
    location: 'Bhubaneswar',
    image: img('hockey_pro_league_1798264025332'),
    youth: true,
    live: {
      title: 'Junior Nationals quarter-final: Odisha vs Punjab',
      viewers: 980,
      startedAt: mins(36),
      scoreboard: { kind: 'points', home: 'ODI', away: 'PUN', homeScore: 2, awayScore: 2, period: 'Q3' },
      tags: ['Junior', 'Nationals'],
    },
    vods: [
      { id: 'sb-1', title: 'Every drag-flick goal of the pool stage', duration: '15:06', views: 19_900, ago: '4 days ago' },
    ],
  },
  {
    id: 'hoopshyd',
    name: 'Hoops Hyderabad',
    sport: 'Basketball',
    color: '#FDBA74',
    bio: 'Street 3x3 basketball, DJ on court, commentary from the bleachers.',
    followers: 21_400,
    language: 'English',
    location: 'Hyderabad',
    live: {
      title: '3x3 street tournament, knockout rounds',
      viewers: 1_120,
      startedAt: mins(58),
      scoreboard: { kind: 'points', home: 'BNJ', away: 'OLD', homeScore: 14, awayScore: 12, period: 'Game 2' },
      tags: ['3x3', 'Street'],
    },
    vods: [{ id: 'hh-1', title: 'Dunk contest, full stream', duration: '1:12:44', views: 9_100, ago: '1 week ago' }],
  },
  {
    id: 'courtside',
    name: 'Courtside Tennis',
    sport: 'Tennis',
    color: '#BEF264',
    bio: 'Club and ITF juniors tennis around Pune, with live point-by-point scoring.',
    followers: 16_900,
    language: 'English',
    location: 'Pune',
    live: {
      title: 'Club Open men’s final · third set',
      viewers: 750,
      startedAt: mins(112),
      scoreboard: { kind: 'points', home: 'RAO', away: 'SHAH', homeScore: 4, awayScore: 3, period: 'Set 3' },
      tags: ['Club', 'Singles'],
    },
    vods: [{ id: 'ct-1', title: 'Women’s final, full match', duration: '2:01:17', views: 6_400, ago: '2 days ago' }],
  },
  {
    id: 'nightnets',
    name: 'Night Nets',
    sport: 'Cricket',
    color: '#C084FC',
    bio: 'A fast bowler’s channel: run-ups, wrists and recovery, live from the nets.',
    followers: 33_700,
    language: 'Tamil',
    location: 'Madurai',
    image: img('bbl_cricket_night_1798267078087'),
    live: {
      title: 'Fast-bowling clinic: send your action videos for review',
      viewers: 640,
      startedAt: mins(23),
      tags: ['Coaching', 'Tamil'],
    },
    vods: [{ id: 'nn-1', title: 'Fixing a mixed action', duration: '47:20', views: 11_800, ago: '6 days ago' }],
  },
  {
    id: 'tracktalk',
    name: 'Track Talk',
    sport: 'Athletics',
    color: '#A78BFA',
    verified: true,
    bio: 'State and university athletics meets, plus training vlogs from the track.',
    followers: 64_200,
    language: 'English',
    location: 'Patiala',
    image: img('olympics_athletics_stadium_1798267078259'),
    live: null,
    nextStream: 'Saturday, 7:00 AM',
    vods: [
      { id: 'tt-1', title: 'University meet: 400m finals', duration: '2:33:15', views: 28_800, ago: '3 days ago' },
      { id: 'tt-2', title: 'Sprint starts explained', duration: '19:42', views: 41_000, ago: '2 weeks ago' },
    ],
  },
  {
    id: 'boxtobox',
    name: 'Box to Box',
    sport: 'Football',
    color: '#34D399',
    bio: 'A weekly football talk show with fans from across India.',
    followers: 88_100,
    language: 'Hindi',
    location: 'Delhi',
    image: img('ucl_football_night_1798267077292'),
    live: null,
    nextStream: 'Tonight, 9:30 PM',
    vods: [{ id: 'bb-1', title: 'Fan panel: the derby, rated', duration: '1:30:00', views: 52_300, ago: '5 days ago' }],
  },
  {
    id: 'cornermen',
    name: 'Corner Men',
    sport: 'Combat',
    color: '#FB7185',
    bio: 'Amateur boxing and wrestling cards, from district halls to state finals.',
    followers: 19_500,
    language: 'English',
    location: 'Rohtak',
    live: null,
    nextStream: 'Friday, 6:00 PM',
    vods: [{ id: 'cm-1', title: 'District boxing finals, full card', duration: '3:40:10', views: 13_600, ago: '1 week ago' }],
  },
  {
    id: 'coastalcricket',
    name: 'Coastal Cricket',
    sport: 'Cricket',
    color: '#60A5FA',
    bio: 'Beach and club cricket from Goa and Mangaluru.',
    followers: 12_800,
    language: 'Kannada',
    location: 'Mangaluru',
    image: img('cpl_caribbean_cricket_night_1798269314831'),
    live: null,
    nextStream: 'Sunday, 4:00 PM',
    vods: [{ id: 'cc-1', title: 'Beach six-a-side final', duration: '1:41:55', views: 7_300, ago: '1 week ago' }],
  },
];

/**
 * Each channel looks for public/videos/<id>.mp4. Drop a short muted loop
 * there and it plays in the player, the hero and on card hover; until then
 * the photo is shown.
 */
export const CHANNELS: Channel[] = BASE_CHANNELS.map((c) => ({ ...c, video: c.video ?? `${c.id}.mp4` }));

export const DEFAULT_FOLLOWS = ['raidroom', 'thirdman', 'shuttlesisters', 'tracktalk'];

/** Chat handles used by the simulated audience. */
export const CHAT_USERS = [
  'cover_drive_99', 'netsession', 'raidking', 'ultras_kol', 'yorker.queen', 'pitchmap', 'tikitaka_ind',
  'smashmaster', 'deepmidwicket', 'kartdad', 'falsenine', 'dragflick7', 'ankleholdpls', 'sillypoint',
  'chennai_tactics', 'bleacher_bob', 'onboardcam', 'mumbaimaidan', 'longon_lata', 'press_high',
];

export const CHAT_COLORS = ['#7DD3FC', '#A78BFA', '#F9A8D4', '#FCD34D', '#86EFAC', '#FDBA74', '#C4B5FD', '#67E8F9'];

const GENERIC_LINES = [
  'what a stream 🔥', 'audio is perfect today', 'first time here, this is great', 'GG', 'LETS GOOO',
  'who else is watching from Kerala?', 'camera angle is 👌', 'followed!', 'replay that please',
  'unreal atmosphere', 'chat is wild today', 'this is better than TV honestly', 'hello from Dubai 👋',
  'can we get a score update?', 'the commentary 😂', '🔥🔥🔥',
];

const SPORT_LINES: Partial<Record<ChannelSport, string[]>> = {
  Cricket: ['that was plumb!', 'field is way too deep', 'bring the spinner on', 'SIX!!', 'keep it tight, yorkers only', 'DRS?'],
  Football: ['press higher!', 'what a through ball', 'offside surely', 'GOOOAL', 'keeper had no chance', 'sub the 9'],
  Kabaddi: ['SUPER RAID', 'what an ankle hold!', 'do-or-die raid now', 'all out incoming', 'tackle of the day'],
  Hockey: ['drag flick 🔥', 'PC!!', 'what a save from the keeper', 'reverse stick goal'],
  Badminton: ['that smash 😮', 'how is that net shot legal', 'footwork is insane', 'show the drill again pls'],
  Motorsport: ['send it into turn 1', 'P1 pulling away', 'that overtake!', 'tyres are gone'],
  Tennis: ['ACE', 'what a passing shot', 'deuce again 😅', 'break point!'],
  Basketball: ['and ONE', 'ankles broken', 'from downtown!', 'dunk of the night'],
  Athletics: ['PB incoming', 'what a start', 'lean at the line!'],
  Combat: ['what a jab', 'ref stop it', 'round 3 is decisive'],
};

export function chatLineFor(sport: ChannelSport) {
  const pool = [...GENERIC_LINES, ...(SPORT_LINES[sport] ?? []), ...(SPORT_LINES[sport] ?? [])];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 10_000) return `${Math.round(n / 1000)}K`;
  if (n >= 1_000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
}

export function formatUptime(startedAt: number, now = Date.now()): string {
  const s = Math.max(0, Math.floor((now - startedAt) / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (v: number) => String(v).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}

/** Nudge live viewer counts so the numbers feel alive. */
export function driftViewers(v: number): number {
  const change = Math.round(v * (Math.random() * 0.04 - 0.017));
  return Math.max(1, v + change);
}

export function handleFromName(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 20) || 'mychannel'
  );
}

/** Offline channels that come online during a visit, so follow alerts can be seen working. */
export const SCHEDULED_GO_LIVE: { channelId: string; afterSeconds: number; title: string; tags: string[] }[] = [
  { channelId: 'tracktalk', afterSeconds: 40, title: 'University meet, day 2: 100m heats live', tags: ['Athletics', 'University'] },
  { channelId: 'boxtobox', afterSeconds: 95, title: 'Fan panel, live: who wins the title?', tags: ['Talk show', 'Hindi'] },
];

export function formatOvers(balls: number) {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

/** One-line score for cards and search, e.g. "SIO 87/3 (11.2)" or "BAN 2–1 KHR". */
export function scoreLine(sb: Scoreboard): string {
  if (sb.kind === 'cricket') return `${sb.batting} ${sb.runs}/${sb.wickets} (${formatOvers(sb.balls)})`;
  return `${sb.home} ${sb.homeScore}–${sb.awayScore} ${sb.away}`;
}

export function cricketDone(sb: Extract<Scoreboard, { kind: 'cricket' }>) {
  return sb.wickets >= 10 || sb.balls >= sb.maxOvers * 6 || (sb.target !== undefined && sb.runs >= sb.target);
}

/** Simulated scoring for demo channels, called every few seconds. */
export function advanceScoreboard(sb: Scoreboard, sport: ChannelSport): Scoreboard {
  if (sb.kind === 'cricket') {
    if (cricketDone(sb) || Math.random() < 0.35) return sb;
    const r = Math.random();
    if (r < 0.05) return { ...sb, wickets: sb.wickets + 1, balls: sb.balls + 1 };
    if (r < 0.09) return { ...sb, runs: sb.runs + 1 }; // wide
    const runs = r < 0.4 ? 0 : r < 0.7 ? 1 : r < 0.8 ? 2 : r < 0.93 ? 4 : 6;
    return { ...sb, runs: sb.runs + runs, balls: sb.balls + 1 };
  }
  const chance = sport === 'Kabaddi' || sport === 'Basketball' ? 0.45 : sport === 'Tennis' ? 0.12 : 0.025;
  if (Math.random() > chance) return sb;
  const pts = sport === 'Basketball' ? (Math.random() < 0.3 ? 2 : 1) : sport === 'Kabaddi' ? (Math.random() < 0.25 ? 2 : 1) : 1;
  return Math.random() < 0.5 ? { ...sb, homeScore: sb.homeScore + pts } : { ...sb, awayScore: sb.awayScore + pts };
}
