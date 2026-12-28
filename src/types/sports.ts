export type SportType =
  | 'All'
  | 'Cricket'
  | 'Kabaddi'
  | 'Football'
  | 'Hockey'
  | 'Badminton'
  | 'Motorsport';

export type MatchStatus = 'live' | 'upcoming' | 'completed';

export type NavTab =
  | 'home'
  | 'browse'
  | 'following'
  | 'channel'
  | 'studio'
  | 'live'
  | 'scores'
  | 'tournaments'
  | 'watchlist'
  | 'shared';

export type AudioLanguage =
  | 'English'
  | 'Hindi'
  | 'Tamil'
  | 'Telugu'
  | 'Kannada'
  | 'Bengali';

export type VideoQuality = '4K UHD' | '1080p HD' | '720p' | 'Auto';

export type CameraAngle = 'Main Feed' | 'Tactical Cam' | 'Dugout Cam' | 'Hero Cam';

export type VisualKey =
  | 'cricket-t20'
  | 'cricket-ipl'
  | 'cricket-women'
  | 'badminton'
  | 'f1'
  | 'kabaddi'
  | 'football'
  | 'hockey';

export interface TeamScore {
  code: string;
  name: string;
  color: string;
  score: string;
  subScore?: string;
}

export interface BattingRow {
  name: string;
  status: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  sr: number;
  isStriker?: boolean;
}

export interface BowlingRow {
  name: string;
  overs: string;
  maidens: number;
  runs: number;
  wickets: number;
  econ: number;
}

export interface MatchStatRow {
  label: string;
  home: string;
  away: string;
  homePct: number;
}

export interface CommentaryItem {
  id: string;
  marker: string; // e.g. "18.2", "67'", "RAID"
  tag?: '4' | '6' | 'W' | 'GOAL' | 'PT' | 'INFO';
  text: string;
  timestamp: string;
}

export interface MatchItem {
  id: string;
  sport: Exclude<SportType, 'All'>;
  tournament: string;
  title: string;
  matchFormat: string;
  venue: string;
  city: string;
  status: MatchStatus;
  startTimeIST: string;
  statusLine: string;
  viewers: string;
  languages: AudioLanguage[];
  resolution: '4K Dolby' | '1080p HD' | 'HD';
  imageUrl?: string;
  visualKey: VisualKey;
  home: TeamScore;
  away: TeamScore;
  recentBalls?: string[];
  winProbHome: number; // 0-100
  clockLabel?: string; // Live minute, over, or set
  crr?: string;
  rrr?: string;
  commentary: CommentaryItem[];
  stats: MatchStatRow[];
  batting?: BattingRow[];
  bowling?: BowlingRow[];
  lineups: {
    home: string[];
    away: string[];
  };
  isFeatured?: boolean;
  // Internal numeric counters for smooth live simulation
  simState?: {
    cricketRuns?: number;
    cricketWickets?: number;
    cricketOvers?: number;
    cricketBalls?: number;
    cricketTarget?: number;
    footballHomeGoals?: number;
    footballAwayGoals?: number;
    footballMinute?: number;
    kabaddiHomePts?: number;
    kabaddiAwayPts?: number;
    kabaddiMinute?: number;
    hockeyHomeGoals?: number;
    hockeyAwayGoals?: number;
    hockeyMinute?: number;
    badmintonHomePts?: number;
    badmintonAwayPts?: number;
    badmintonSet?: number;
  };
}

export interface HighlightItem {
  id: string;
  sport: Exclude<SportType, 'All'>;
  tournament: string;
  title: string;
  duration: string;
  views: string;
  dateLabel: string;
  imageUrl?: string;
  visualKey: VisualKey;
  summary: string;
}

export interface StandingRow {
  pos: number;
  team: string;
  code: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  metricLabel: string; // e.g. "+1.24" (NRR), "+42" (PD), "+9" (GD)
  points: number;
  form: ('W' | 'L' | 'D')[];
}

export interface TournamentTable {
  id: string;
  name: string;
  shortName: string;
  sport: Exclude<SportType, 'All'>;
  season: string;
  metricHeader: string;
  rows: StandingRow[];
}

export interface SubscriptionPlan {
  id: 'mobile' | 'super' | 'premium';
  name: string;
  tagline: string;
  quarterlyPrice: number;
  annualPrice: number;
  resolution: string;
  devices: string;
  ads: string;
  features: string[];
  highlighted?: boolean;
}
