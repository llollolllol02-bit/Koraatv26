import {buildBroadcastersForLeague} from '../src/data/footballData.ts';
import type {
  DateTab,
  LeagueId,
  Match,
  MatchEvent,
  MatchStatus,
  ScorerRow,
  StandingRow,
  Team,
} from '../src/types/football.ts';

const COMPETITION_CODES: Record<LeagueId, string> = {
  epl: 'PL',
  laliga: 'PD',
  seriea: 'SA',
  bundesliga: 'BL1',
  ligue1: 'FL1',
  ucl: 'CL',
  uel: 'EL',
};

const REVERSE_COMP_MAP: Record<string, LeagueId> = {
  PL: 'epl',
  PD: 'laliga',
  SA: 'seriea',
  BL1: 'bundesliga',
  FL1: 'ligue1',
  CL: 'ucl',
  EL: 'uel',
};

interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

const apiCache = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL_MS = 60_000;
const BASE_URL = 'https://api.football-data.org/v4';

export interface ActiveProviderAuth {
  apiKey: string;
  scope: string;
  source: 'env' | 'session';
}

export function getEnvApiKey(): string {
  return process.env.FOOTBALL_DATA_API_KEY?.trim() || '';
}

export function resolveActiveProviderAuth(sessionAuth?: {
  apiKey: string;
  sessionId: string;
} | null): ActiveProviderAuth | null {
  if (sessionAuth?.apiKey) {
    return {
      apiKey: sessionAuth.apiKey,
      scope: `sid:${sessionAuth.sessionId}`,
      source: 'session',
    };
  }
  const envKey = getEnvApiKey();
  if (envKey) {
    return {
      apiKey: envKey,
      scope: 'env',
      source: 'env',
    };
  }
  return null;
}

export function clearScopeCache(scope: string) {
  const prefix = `${scope}::`;
  for (const key of apiCache.keys()) {
    if (key.startsWith(prefix)) {
      apiCache.delete(key);
    }
  }
}

export async function testFootballApiKey(apiKey: string): Promise<{
  ok: boolean;
  reason?: 'INVALID_KEY' | 'RATE_LIMITED' | 'UPSTREAM_ERROR';
  availableLeagues?: LeagueId[];
}> {
  try {
    const res = await fetch(`${BASE_URL}/competitions`, {
      headers: {
        'X-Auth-Token': apiKey,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(8000),
    });

    if (res.status === 401 || res.status === 403) {
      return {ok: false, reason: 'INVALID_KEY'};
    }
    if (res.status === 429) {
      return {ok: false, reason: 'RATE_LIMITED'};
    }
    if (!res.ok) {
      return {ok: false, reason: 'UPSTREAM_ERROR'};
    }

    const json = (await res.json()) as {competitions?: {code?: string}[]};
    const availableLeagues = (json.competitions ?? [])
      .map((c) => (c.code ? REVERSE_COMP_MAP[c.code] : undefined))
      .filter((id): id is LeagueId => Boolean(id));

    return {ok: true, availableLeagues};
  } catch {
    return {ok: false, reason: 'UPSTREAM_ERROR'};
  }
}

async function fetchFootballDataJson<T>(
  endpointPath: string,
  auth: ActiveProviderAuth | null,
): Promise<T | null> {
  if (!auth) return null;

  const cacheKey = `${auth.scope}::${endpointPath}`;
  const cached = apiCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value as T;
  }

  try {
    const res = await fetch(`${BASE_URL}${endpointPath}`, {
      headers: {
        'X-Auth-Token': auth.apiKey,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as T;
    apiCache.set(cacheKey, {expiresAt: Date.now() + CACHE_TTL_MS, value: data});
    return data;
  } catch {
    return null;
  }
}

function mapFootballDataStatus(status: string): MatchStatus {
  switch (status) {
    case 'IN_PLAY':
    case 'LIVE':
      return 'LIVE';
    case 'PAUSED':
      return 'HT';
    case 'FINISHED':
      return 'FINISHED';
    default:
      return 'UPCOMING';
  }
}

function getBaghdadIsoDateOffset(daysOffset: number): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Baghdad',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === 'year')?.value);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const day = Number(parts.find((part) => part.type === 'day')?.value);
  return new Date(Date.UTC(year, month - 1, day + daysOffset)).toISOString().slice(0, 10);
}

function getBaghdadKickoffTime(utcDate: string): string | null {
  const date = new Date(utcDate);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Baghdad',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

function getBaghdadDate(utcDate: string): string | null {
  const date = new Date(utcDate);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Baghdad',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((part) => part.type === 'year')?.value ?? '0000';
  const month = parts.find((part) => part.type === 'month')?.value ?? '00';
  const day = parts.find((part) => part.type === 'day')?.value ?? '00';
  return `${year}-${month}-${day}`;
}

function getBaghdadDateTab(dateIso: string): DateTab | null {
  const today = getBaghdadIsoDateOffset(0);
  if (dateIso === today) return 'today';
  if (dateIso === getBaghdadIsoDateOffset(-1)) return 'yesterday';
  if (dateIso === getBaghdadIsoDateOffset(1)) return 'tomorrow';
  return null;
}

interface FdTeam {
  id: number;
  name: string;
  shortName?: string;
  tla?: string;
}

interface FdGoal {
  minute?: number;
  injuryTime?: number | null;
  type?: string;
  team?: {id?: number};
  scorer?: {name?: string};
  assist?: {name?: string} | null;
}

interface FdBooking {
  minute?: number;
  team?: {id?: number};
  player?: {name?: string};
  card?: string;
}

interface FdMatch {
  id: number;
  utcDate: string;
  status: string;
  minute?: number | null;
  matchday?: number | null;
  venue?: string | null;
  competition?: {code?: string};
  homeTeam: FdTeam;
  awayTeam: FdTeam;
  score?: {
    fullTime?: {home: number | null; away: number | null};
    halfTime?: {home: number | null; away: number | null};
  };
  goals?: FdGoal[];
  bookings?: FdBooking[];
}

function toTeamModel(fdTeam: FdTeam, leagueId: LeagueId): Team {
  const code = (fdTeam.tla || fdTeam.shortName || fdTeam.name)
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 3)
    .toUpperCase() || 'FC';
  const displayName = fdTeam.shortName || fdTeam.name;
  return {
    id: `fd-${fdTeam.id}`,
    code,
    nameAr: displayName,
    nameEn: fdTeam.name,
    shortAr: displayName,
    shortEn: displayName,
    leagueId,
    stadiumAr: 'ملعب النادي',
    stadiumEn: 'Club Stadium',
    coachAr: '-',
    coachEn: '-',
  };
}

function toMatchModel(fdMatch: FdMatch, dateTab: DateTab, index: number): Match | null {
  const compCode = fdMatch.competition?.code || '';
  const leagueId = REVERSE_COMP_MAP[compCode];
  if (!leagueId) return null;

  const status = mapFootballDataStatus(fdMatch.status);
  const kickoffTime = getBaghdadKickoffTime(fdMatch.utcDate);
  const dateIso = getBaghdadDate(fdMatch.utcDate);
  // Never invent a kickoff time or fall back to the UTC calendar date.
  if (!kickoffTime || !dateIso) return null;

  const htHome = fdMatch.score?.halfTime?.home;
  const htAway = fdMatch.score?.halfTime?.away;

  const events: MatchEvent[] = [];
  (fdMatch.goals ?? []).forEach((g, idx) => {
    if (!g.scorer?.name || typeof g.minute !== 'number') return;
    const isHome = g.team?.id === fdMatch.homeTeam.id;
    events.push({
      id: `fd-g-${fdMatch.id}-${idx}`,
      minute: g.minute,
      addedTime: g.injuryTime ?? undefined,
      teamSide: isHome ? 'home' : 'away',
      type:
        g.type === 'PENALTY'
          ? 'penalty'
          : g.type === 'OWN'
            ? 'own_goal'
            : 'goal',
      playerAr: g.scorer.name,
      playerEn: g.scorer.name,
      assistAr: g.assist?.name ?? undefined,
      assistEn: g.assist?.name ?? undefined,
    });
  });

  (fdMatch.bookings ?? []).forEach((b, idx) => {
    if (!b.player?.name || typeof b.minute !== 'number') return;
    const isHome = b.team?.id === fdMatch.homeTeam.id;
    events.push({
      id: `fd-b-${fdMatch.id}-${idx}`,
      minute: b.minute,
      teamSide: isHome ? 'home' : 'away',
      type: b.card === 'RED_CARD' ? 'red_card' : 'yellow_card',
      playerAr: b.player.name,
      playerEn: b.player.name,
    });
  });

  events.sort((a, b) => a.minute - b.minute);

  return {
    id: `fd-${fdMatch.id}`,
    leagueId,
    dateTab,
    dateIso,
    kickoffTime,
    status,
    minute: typeof fdMatch.minute === 'number' ? fdMatch.minute : undefined,
    roundAr: fdMatch.matchday ? `الجولة ${fdMatch.matchday}` : 'مباراة رسمية',
    roundEn: fdMatch.matchday ? `Matchday ${fdMatch.matchday}` : 'Official Match',
    venueAr: fdMatch.venue || 'الملعب الرسمي',
    venueEn: fdMatch.venue || 'Official Venue',
    homeTeamId: `fd-${fdMatch.homeTeam.id}`,
    awayTeamId: `fd-${fdMatch.awayTeam.id}`,
    homeScore: fdMatch.score?.fullTime?.home ?? null,
    awayScore: fdMatch.score?.fullTime?.away ?? null,
    halfTimeScore:
      typeof htHome === 'number' && typeof htAway === 'number'
        ? `${htHome} - ${htAway}`
        : undefined,
    featured: index === 0,
    isDemo: false,
    events,
    stats: {
      possession: [50, 50],
      shots: [0, 0],
      shotsOnTarget: [0, 0],
      xg: [0, 0],
      corners: [0, 0],
      fouls: [0, 0],
      passes: [0, 0],
      passAccuracy: [0, 0],
      saves: [0, 0],
    },
    broadcasters: buildBroadcastersForLeague(leagueId, index + 1),
  };
}

export async function fetchLiveMatchesFromProvider(
  dateParam: DateTab | 'all',
  auth: ActiveProviderAuth | null,
) {
  if (!auth) return null;

  // football-data.org filters fixtures by UTC date, while KORA displays Baghdad dates.
  // Baghdad is UTC+3, so each Baghdad calendar day overlaps two UTC dates.
  // Fetch the adjacent UTC date too, then filter strictly using the Baghdad date.
  const dateFrom =
    dateParam === 'yesterday'
      ? getBaghdadIsoDateOffset(-2)
      : dateParam === 'tomorrow'
        ? getBaghdadIsoDateOffset(0)
        : dateParam === 'today'
          ? getBaghdadIsoDateOffset(-1)
          : getBaghdadIsoDateOffset(-2);

  const dateTo =
    dateParam === 'yesterday'
      ? getBaghdadIsoDateOffset(-1)
      : dateParam === 'tomorrow'
        ? getBaghdadIsoDateOffset(1)
        : dateParam === 'today'
          ? getBaghdadIsoDateOffset(0)
          : getBaghdadIsoDateOffset(1);

  // Fetch all permitted competitions for the date range and filter to KORA's 7 European leagues.
  const raw = await fetchFootballDataJson<{matches?: FdMatch[]}>(
    `/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`,
    auth,
  );
  if (!raw || !Array.isArray(raw.matches)) return null;

  const teamsMap: Record<string, Team> = {};
  const matches: Match[] = [];

  raw.matches.forEach((fdm, idx) => {
    const compCode = fdm.competition?.code || '';
    const leagueId = REVERSE_COMP_MAP[compCode];
    if (!leagueId) return;

    const baghdadDate = getBaghdadDate(fdm.utcDate);
    if (!baghdadDate) return;
    const inferredTab = getBaghdadDateTab(baghdadDate);
    if (!inferredTab) return;
    if (dateParam !== 'all' && inferredTab !== dateParam) return;

    const converted = toMatchModel(fdm, inferredTab, idx);
    if (!converted) return;

    const homeTeam = toTeamModel(fdm.homeTeam, leagueId);
    const awayTeam = toTeamModel(fdm.awayTeam, leagueId);
    teamsMap[homeTeam.id] = homeTeam;
    teamsMap[awayTeam.id] = awayTeam;
    matches.push(converted);
  });

  return {matches, teams: teamsMap};
}

export async function fetchLiveMatchDetailFromProvider(
  matchId: string,
  auth: ActiveProviderAuth | null,
) {
  if (!auth || !matchId.startsWith('fd-')) return null;
  const numericId = matchId.replace('fd-', '');
  if (!/^\d+$/.test(numericId)) return null;

  const fdm = await fetchFootballDataJson<FdMatch>(`/matches/${numericId}`, auth);
  if (!fdm) return null;

  const compCode = fdm.competition?.code || '';
  const leagueId = REVERSE_COMP_MAP[compCode];
  if (!leagueId) return null;

  const baghdadDate = getBaghdadDate(fdm.utcDate);
  if (!baghdadDate) return null;
  const dateTab = getBaghdadDateTab(baghdadDate) ?? 'today';
  const match = toMatchModel(fdm, dateTab, 0);
  if (!match) return null;

  return {
    match,
    homeTeam: toTeamModel(fdm.homeTeam, leagueId),
    awayTeam: toTeamModel(fdm.awayTeam, leagueId),
  };
}

interface FdStandingTable {
  type: string;
  table: {
    position: number;
    team: FdTeam;
    playedGames: number;
    won: number;
    draw: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    points: number;
    form?: string;
  }[];
}

export async function fetchLiveStandingsFromProvider(
  leagueId: LeagueId,
  auth: ActiveProviderAuth | null,
) {
  if (!auth) return null;
  const code = COMPETITION_CODES[leagueId];
  if (!code) return null;

  const raw = await fetchFootballDataJson<{standings?: FdStandingTable[]}>(
    `/competitions/${code}/standings`,
    auth,
  );
  if (!raw?.standings) return null;

  const totalTable =
    raw.standings.find((s) => s.type === 'TOTAL') ?? raw.standings[0];
  if (!totalTable?.table) return null;

  const teamsMap: Record<string, Team> = {};
  const standings: StandingRow[] = totalTable.table.map((row) => {
    const team = toTeamModel(row.team, leagueId);
    teamsMap[team.id] = team;

    const formTokens = (row.form || '')
      .split(',')
      .filter((t): t is 'W' | 'D' | 'L' => t === 'W' || t === 'D' || t === 'L')
      .slice(-5);

    const zone: StandingRow['zone'] =
      row.position <= 4 ? 'ucl' : row.position === 5 ? 'uel' : row.position === 6 ? 'uecl' : null;

    return {
      position: row.position,
      teamId: team.id,
      played: row.playedGames,
      won: row.won,
      drawn: row.draw,
      lost: row.lost,
      gf: row.goalsFor,
      ga: row.goalsAgainst,
      gd: row.goalDifference,
      points: row.points,
      form: formTokens,
      zone,
    };
  });

  return {standings, teams: teamsMap};
}

interface FdScorer {
  player: {name: string; nationality?: string};
  team: FdTeam;
  playedMatches?: number;
  goals?: number;
  assists?: number | null;
}

export async function fetchLiveScorersFromProvider(
  leagueId: LeagueId,
  auth: ActiveProviderAuth | null,
) {
  if (!auth) return null;
  const code = COMPETITION_CODES[leagueId];
  if (!code) return null;

  const raw = await fetchFootballDataJson<{scorers?: FdScorer[]}>(
    `/competitions/${code}/scorers?limit=15`,
    auth,
  );
  if (!raw?.scorers) return null;

  const teamsMap: Record<string, Team> = {};
  const scorers: ScorerRow[] = raw.scorers.map((sc, idx) => {
    const team = toTeamModel(sc.team, leagueId);
    teamsMap[team.id] = team;
    return {
      rank: idx + 1,
      playerAr: sc.player.name,
      playerEn: sc.player.name,
      teamId: team.id,
      nationalityAr: sc.player.nationality || '-',
      nationalityEn: sc.player.nationality || '-',
      matches: sc.playedMatches ?? 0,
      goals: sc.goals ?? 0,
      assists: sc.assists ?? 0,
      xg: 0,
      shotsOnTarget: 0,
      minutes: (sc.playedMatches ?? 0) * 80,
    };
  });

  return {scorers, teams: teamsMap};
}
