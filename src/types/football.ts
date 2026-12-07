export type Language = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';
export type BroadcastRegion = 'MENA' | 'UK' | 'EUROPE' | 'US';

export type LeagueId =
  | 'epl'
  | 'laliga'
  | 'seriea'
  | 'bundesliga'
  | 'ligue1'
  | 'ucl'
  | 'uel';

export type MatchStatus = 'LIVE' | 'HT' | 'FINISHED' | 'UPCOMING';
export type DateTab = 'yesterday' | 'today' | 'tomorrow';

export type PageRoute =
  | 'home'
  | 'live'
  | 'standings'
  | 'stats'
  | 'watch'
  | 'settings';

export interface League {
  id: LeagueId;
  code: string;
  nameAr: string;
  nameEn: string;
  countryAr: string;
  countryEn: string;
  season: string;
  matchdayLabelAr: string;
  matchdayLabelEn: string;
  type: 'domestic' | 'continental';
}

export interface Team {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  shortAr: string;
  shortEn: string;
  leagueId: LeagueId;
  stadiumAr: string;
  stadiumEn: string;
  coachAr: string;
  coachEn: string;
}

export interface MatchEvent {
  id: string;
  minute: number;
  addedTime?: number;
  teamSide: 'home' | 'away';
  type: 'goal' | 'penalty' | 'own_goal' | 'yellow_card' | 'red_card' | 'substitution';
  playerAr: string;
  playerEn: string;
  assistAr?: string;
  assistEn?: string;
}

export interface MatchStats {
  possession: [number, number];
  shots: [number, number];
  shotsOnTarget: [number, number];
  xg: [number, number];
  corners: [number, number];
  fouls: [number, number];
  passes: [number, number];
  passAccuracy: [number, number];
  saves: [number, number];
}

export interface LineupPlayer {
  number: number;
  nameAr: string;
  nameEn: string;
  position: 'GK' | 'DEF' | 'MID' | 'FWD';
  rating?: number;
}

export interface MatchLineup {
  formation: string;
  coachAr: string;
  coachEn: string;
  startingXI: LineupPlayer[];
}

export interface MatchBroadcaster {
  id: string;
  region: BroadcastRegion;
  networkName: string;
  channelNameAr: string;
  channelNameEn: string;
  channelNumber: string;
  languageAr: string;
  languageEn: string;
  quality: '4K UHD' | '1080p HD';
  officialUrl: string;
  isPrimary?: boolean;
}

export interface Match {
  id: string;
  leagueId: LeagueId;
  dateTab: DateTab;
  dateIso: string;
  kickoffTime: string;
  status: MatchStatus;
  minute?: number;
  roundAr: string;
  roundEn: string;
  venueAr: string;
  venueEn: string;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number | null;
  awayScore: number | null;
  halfTimeScore?: string;
  featured?: boolean;
  isDemo?: boolean;
  events: MatchEvent[];
  stats: MatchStats;
  lineups?: {
    home: MatchLineup;
    away: MatchLineup;
  };
  broadcasters: MatchBroadcaster[];
}

export interface StandingRow {
  position: number;
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  form: ('W' | 'D' | 'L')[];
  zone: 'ucl' | 'uel' | 'uecl' | 'relegation' | null;
}

export interface ScorerRow {
  rank: number;
  playerAr: string;
  playerEn: string;
  teamId: string;
  nationalityAr: string;
  nationalityEn: string;
  matches: number;
  goals: number;
  assists: number;
  xg: number;
  shotsOnTarget: number;
  minutes: number;
}

export interface LicensedChannel {
  id: string;
  network: string;
  channelNameAr: string;
  channelNameEn: string;
  region: BroadcastRegion;
  leagues: LeagueId[];
  quality: '4K UHD' | '1080p HD';
  commentaryAr: string;
  commentaryEn: string;
  officialUrl: string;
  licenseTypeAr: string;
  licenseTypeEn: string;
  currentProgramAr: string;
  currentProgramEn: string;
}

export interface ApiMeta {
  dataSource: 'demo' | 'live';
  provider: 'demo' | 'football-data.org';
  season: string;
  updatedAt: string;
}
