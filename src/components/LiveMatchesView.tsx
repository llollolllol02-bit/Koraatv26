import {ExternalLink, RefreshCw, Search, Tv, X} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {useApp} from '../context/AppContext.tsx';
import {t} from '../i18n/translations.ts';
import type {ApiMeta, League, Match, Team} from '../types/football.ts';
import {resolveOfficialBroadcasterUrl} from '../utils/broadcasterLinks.ts';
import {MatchCard} from './MatchCard.tsx';
import {ClubCrest, LeagueEmblem} from './MonochromeEmblems.tsx';

interface MatchesResponse {
  matches: Match[];
  teams: Record<string, Team>;
  leagues: League[];
  meta: ApiMeta;
}

export function LiveMatchesView() {
  const {
    language,
    region,
    selectedLeague,
    setSelectedLeague,
    openMatchCenter,
    openMatchInWatchHub,
  } = useApp();

  const [payload, setPayload] = useState<MatchesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastFetched, setLastFetched] = useState<string>('');

  const fetchLive = useCallback(
    (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(false);

      const params = new URLSearchParams({date: 'all'});
      if (selectedLeague !== 'all') {
        params.set('league', selectedLeague);
      }
      if (searchQuery.trim()) {
        params.set('q', searchQuery.trim());
      }

      fetch(`/api/matches?${params.toString()}`)
        .then((res) => {
          if (!res.ok) throw new Error('Fetch failed');
          return res.json();
        })
        .then((json: MatchesResponse) => {
          setPayload(json);
          setLastFetched(
            new Date().toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-GB', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          );
          setLoading(false);
          setRefreshing(false);
        })
        .catch(() => {
          setError(true);
          setLoading(false);
          setRefreshing(false);
        });
    },
    [selectedLeague, searchQuery, language],
  );

  useEffect(() => {
    fetchLive(false);
  }, [fetchLive]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => {
      fetchLive(true);
    }, 60_000);
    return () => clearInterval(timer);
  }, [autoRefresh, fetchLive]);

  const matches = payload?.matches ?? [];
  const teams = payload?.teams ?? {};
  const leagues = payload?.leagues ?? [];
  const isDemoSource = payload?.meta.dataSource !== 'live';

  const liveNow = matches.filter((m) => m.status === 'LIVE' || m.status === 'HT');
  const finishedMatches = matches.filter((m) => m.status === 'FINISHED');
  const upcomingToday = matches.filter(
    (m) => m.status === 'UPCOMING' && m.dateTab === 'today',
  );

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      {/* Live Center Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-mono tabular-nums font-semibold text-neutral-950 dark:text-white">
              {liveNow.length} {t(language, 'statusLive')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t(language, 'totalEuropeanLeagues')}</span>
            {lastFetched && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {t(language, 'lastUpdatedLabel')}: {lastFetched}
                </span>
              </>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
            {t(language, 'livePageTitle')}
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-2xl">
            {t(language, 'livePageSubtitle')}
          </p>
        </div>

        {/* Manual Refresh & Auto-Refresh Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={`min-h-[42px] px-3.5 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap cursor-pointer transition-colors ${
              autoRefresh
                ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                : 'bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
            }`}
          >
            {t(language, 'autoRefreshLabel')}
          </button>

          <button
            type="button"
            onClick={() => fetchLive(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{t(language, 'refreshNow')}</span>
          </button>
        </div>
      </div>

      {/* Explicit Demo vs Real API Banner */}
      <div className="p-3.5 sm:px-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <p className="font-medium text-neutral-800 dark:text-neutral-200">
          {isDemoSource ? t(language, 'demoNotice') : t(language, 'liveNotice')}
        </p>
        <span className="font-mono text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          {isDemoSource ? t(language, 'demoTag') : t(language, 'liveTag')}
        </span>
      </div>

      {/* Search & 7 Leagues Filter */}
      <div className="space-y-3">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="w-4 h-4 text-neutral-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(language, 'searchPlaceholder')}
            className="w-full min-h-[44px] ps-9 pe-8 py-2 text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-950 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:border-neutral-950 dark:focus:border-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t(language, 'clearFilters')}
              className="absolute top-1/2 -translate-y-1/2 end-2 p-1.5 text-neutral-400 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedLeague('all')}
            className={`min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedLeague === 'all'
                ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                : 'bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
            }`}
          >
            {t(language, 'allLeagues')}
          </button>

          {leagues.map((lg) => (
            <button
              key={lg.id}
              type="button"
              onClick={() => setSelectedLeague(lg.id)}
              className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedLeague === lg.id
                  ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                  : 'bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
              }`}
            >
              <LeagueEmblem leagueId={lg.id} className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? lg.nameAr : lg.nameEn}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-48 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="p-10 text-center border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-3">
          <p className="text-sm text-neutral-500">{t(language, 'errorText')}</p>
          <button
            type="button"
            onClick={() => fetchLive(false)}
            className="px-4 py-2 min-h-[42px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold rounded-lg cursor-pointer"
          >
            {t(language, 'retryBtn')}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Ongoing Live Spotlight */}
          <div className="space-y-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
              {t(language, 'liveTickerTitle')}
            </h2>

            {liveNow.length === 0 ? (
              <div className="p-8 text-center border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-1.5">
                <p className="font-semibold text-sm text-neutral-950 dark:text-white">
                  {t(language, 'noLiveNowTitle')}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {t(language, 'noLiveNowDesc')}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {liveNow.map((m) => {
                  const home = teams[m.homeTeamId];
                  const away = teams[m.awayTeamId];
                  const lg = leagues.find((l) => l.id === m.leagueId);
                  if (!home || !away) return null;

                  const goalEvents = m.events.filter(
                    (ev) => ev.type === 'goal' || ev.type === 'penalty' || ev.type === 'own_goal',
                  );
                  const primaryBroadcaster =
                    m.broadcasters.find((b) => b.region === region) ?? m.broadcasters[0];
                  const officialUrl = resolveOfficialBroadcasterUrl(
                    primaryBroadcaster?.officialUrl,
                    language,
                  );

                  return (
                    <article
                      key={m.id}
                      className="border border-neutral-950 dark:border-neutral-700 bg-white dark:bg-neutral-950 rounded-2xl overflow-hidden flex flex-col justify-between"
                    >
                      <div className="px-4 sm:px-5 py-3 border-b border-neutral-100 dark:border-neutral-900 flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400 min-w-0">
                          {lg && (
                            <span className="font-semibold text-neutral-950 dark:text-white truncate">
                              {language === 'ar' ? lg.nameAr : lg.nameEn}
                            </span>
                          )}
                          {m.isDemo && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="shrink-0">{t(language, 'demoTag')}</span>
                            </>
                          )}
                        </div>
                        <span className="font-mono tabular-nums font-bold text-neutral-950 dark:text-white whitespace-nowrap shrink-0">
                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-neutral-950 dark:bg-white me-1.5 align-middle" aria-hidden="true" />
                          {m.status === 'HT'
                            ? t(language, 'statusHT')
                            : m.minute
                              ? `${t(language, 'statusLive')} · ${m.minute}'`
                              : t(language, 'statusLive')}
                        </span>
                      </div>

                      <div className="px-4 sm:px-5 py-5 space-y-4">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4">
                          <div className="flex items-center justify-end gap-2 min-w-0 text-end">
                            <span className="sm:hidden text-xs font-bold text-neutral-950 dark:text-white truncate">
                              {language === 'ar' ? home.shortAr : home.shortEn}
                            </span>
                            <span className="hidden sm:inline text-base font-bold text-neutral-950 dark:text-white truncate">
                              {language === 'ar' ? home.nameAr : home.nameEn}
                            </span>
                            <ClubCrest code={home.code} size="sm" />
                          </div>

                          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-neutral-950 dark:text-white px-2 whitespace-nowrap">
                            {m.homeScore} : {m.awayScore}
                          </div>

                          <div className="flex items-center justify-start gap-2 min-w-0 text-start">
                            <ClubCrest code={away.code} size="sm" />
                            <span className="sm:hidden text-xs font-bold text-neutral-950 dark:text-white truncate">
                              {language === 'ar' ? away.shortAr : away.shortEn}
                            </span>
                            <span className="hidden sm:inline text-base font-bold text-neutral-950 dark:text-white truncate">
                              {language === 'ar' ? away.nameAr : away.nameEn}
                            </span>
                          </div>
                        </div>

                        {/* Inline Key Goal Events */}
                        {goalEvents.length > 0 && (
                          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-900 space-y-1 text-xs text-neutral-600 dark:text-neutral-400">
                            <div className="text-[11px] font-semibold text-neutral-400">
                              {t(language, 'keyEventsLabel')}
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1">
                              {goalEvents.map((ev) => (
                                <span key={ev.id} className="font-mono tabular-nums">
                                  {ev.minute}&apos;{' '}
                                  <span className="font-sans font-medium text-neutral-900 dark:text-neutral-200">
                                    {language === 'ar' ? ev.playerAr : ev.playerEn}
                                  </span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="px-4 sm:px-5 py-3 border-t border-neutral-100 dark:border-neutral-900 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openMatchInWatchHub(m.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:border-neutral-950 dark:hover:border-white cursor-pointer"
                          >
                            <Tv className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {primaryBroadcaster
                                ? language === 'ar'
                                  ? primaryBroadcaster.channelNameAr
                                  : primaryBroadcaster.channelNameEn
                                : t(language, 'openWatchHub')}
                            </span>
                          </button>

                          {officialUrl && (
                            <a
                              href={officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 rounded-lg text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200"
                            >
                              <span>{t(language, 'watchOnChannel')}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => openMatchCenter(m.id)}
                          className="px-3 py-2 min-h-[38px] text-xs font-semibold text-neutral-950 dark:text-white hover:underline cursor-pointer"
                        >
                          {t(language, 'heroMatchCenter')}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Today */}
          {upcomingToday.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
                {t(language, 'liveUpcomingToday')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcomingToday.map((m) => {
                  const home = teams[m.homeTeamId];
                  const away = teams[m.awayTeamId];
                  if (!home || !away) return null;
                  return (
                    <MatchCard
                      key={m.id}
                      match={m}
                      homeTeam={home}
                      awayTeam={away}
                      league={leagues.find((l) => l.id === m.leagueId)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Previous Final Results */}
          {finishedMatches.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
                {t(language, 'previousResultsTitle')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {finishedMatches.map((m) => {
                  const home = teams[m.homeTeamId];
                  const away = teams[m.awayTeamId];
                  if (!home || !away) return null;
                  return (
                    <MatchCard
                      key={m.id}
                      match={m}
                      homeTeam={home}
                      awayTeam={away}
                      league={leagues.find((l) => l.id === m.leagueId)}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
