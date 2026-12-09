import {Search, Star, Tv, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useApp} from '../context/AppContext.tsx';
import {t} from '../i18n/translations.ts';
import type {ApiMeta, DateTab, League, Match, Team} from '../types/football.ts';
import {MatchCard} from './MatchCard.tsx';
import {ClubCrest, LeagueEmblem} from './MonochromeEmblems.tsx';

interface MatchesResponse {
  matches: Match[];
  teams: Record<string, Team>;
  leagues: League[];
  meta: ApiMeta;
}

const HERO_STADIUM_IMAGE = '/src/assets/images/hero_stadium_monochrome_1796587196940.jpg';

export function MatchdayHomeView({mode}: {mode: 'home' | 'live'}) {
  const {
    language,
    selectedLeague,
    setSelectedLeague,
    dateTab,
    setDateTab,
    favoriteTeamIds,
    openMatchCenter,
    openMatchInWatchHub,
    openLeagueStandings,
    openLeagueStats,
  } = useApp();

  const [payload, setPayload] = useState<MatchesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const loadMatches = (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(false);
    }

    const params = new URLSearchParams();
    if (mode === 'live') {
      params.set('date', 'all');
    } else {
      params.set('date', dateTab);
    }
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
        setLoading(false);
      })
      .catch(() => {
        if (!silent) {
          setError(true);
          setLoading(false);
        }
      });
  };

  useEffect(() => {
    loadMatches();
    const refreshId = window.setInterval(() => loadMatches(true), 60_000);
    return () => window.clearInterval(refreshId);
  }, [mode, dateTab, selectedLeague, searchQuery]);

  const matches = payload?.matches ?? [];
  const teams = payload?.teams ?? {};
  const leagues = payload?.leagues ?? [];

  const filteredMatches = favoritesOnly
    ? matches.filter(
        (m) => favoriteTeamIds.includes(m.homeTeamId) || favoriteTeamIds.includes(m.awayTeamId),
      )
    : matches;

  const liveNowMatches = filteredMatches.filter(
    (m) => m.status === 'LIVE' || m.status === 'HT',
  );
  const upcomingMatches = filteredMatches.filter((m) => m.status === 'UPCOMING');
  const finishedMatches = filteredMatches.filter((m) => m.status === 'FINISHED');

  const featuredMatch =
    matches.find((m) => m.featured) ??
    matches.find((m) => m.status === 'LIVE') ??
    matches[0];

  const featuredHome = featuredMatch ? teams[featuredMatch.homeTeamId] : undefined;
  const featuredAway = featuredMatch ? teams[featuredMatch.awayTeamId] : undefined;
  const featuredLeague = featuredMatch
    ? leagues.find((l) => l.id === featuredMatch.leagueId)
    : undefined;

  const activeLeagueObj =
    selectedLeague !== 'all' ? leagues.find((l) => l.id === selectedLeague) : undefined;

  const dateTabs: {id: DateTab; label: string}[] = [
    {id: 'yesterday', label: t(language, 'yesterday')},
    {id: 'today', label: t(language, 'today')},
    {id: 'tomorrow', label: t(language, 'tomorrow')},
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
      {/* Editorial Hero Banner on Home */}
      {mode === 'home' && featuredMatch && featuredHome && featuredAway && (
        <section className="relative overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-950 text-white min-h-[260px] sm:min-h-[340px] flex items-end">
          {!heroImgFailed ? (
            <img
              src={HERO_STADIUM_IMAGE}
              alt={language === 'ar' ? 'ملعب كرة قدم أوروبي ليلاً' : 'European football stadium under floodlights'}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-neutral-950 to-black"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/30"
          />

          <div className="relative z-10 w-full p-5 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-3 sm:space-y-4 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300">
                <span className="font-semibold text-white">{t(language, 'heroKicker')}</span>
                {featuredLeague && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {language === 'ar' ? featuredLeague.nameAr : featuredLeague.nameEn}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {featuredMatch.status === 'LIVE'
                    ? featuredMatch.minute
                      ? `${t(language, 'statusLive')} ${featuredMatch.minute}'`
                      : t(language, 'statusLive')
                    : featuredMatch.kickoffTime}
                </span>
                {featuredMatch.isDemo && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-neutral-200 font-medium">{t(language, 'demoTag')}</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
                {language === 'ar' ? featuredHome.nameAr : featuredHome.nameEn}{' '}
                <span className="font-mono tabular-nums mx-1.5 sm:mx-2 text-neutral-300">
                  {featuredMatch.homeScore ?? '-'} : {featuredMatch.awayScore ?? '-'}
                </span>{' '}
                {language === 'ar' ? featuredAway.nameAr : featuredAway.nameEn}
              </h1>

              <p className="text-xs sm:text-sm text-neutral-300 max-w-xl">
                {language === 'ar' ? featuredMatch.venueAr : featuredMatch.venueEn} ·{' '}
                {t(language, 'guestBannerTitle')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openMatchCenter(featuredMatch.id)}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 min-h-[44px] bg-white text-neutral-950 hover:bg-neutral-200 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors"
              >
                <ClubCrest code={featuredHome.code} size="xs" />
                <span>{t(language, 'heroMatchCenter')}</span>
              </button>
              <button
                type="button"
                onClick={() => openMatchInWatchHub(featuredMatch.id)}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 min-h-[44px] border border-white/30 bg-black/40 text-white hover:bg-white/15 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors"
              >
                <Tv className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t(language, 'heroWatchChannel')}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Explicit Demo vs Live Data Source Strip */}
      <div className="p-3.5 sm:px-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-medium text-neutral-800 dark:text-neutral-200">
          {payload?.meta.dataSource === 'live'
            ? t(language, 'liveNotice')
            : t(language, 'demoNotice')}
        </p>
        <p className="font-semibold text-neutral-600 dark:text-neutral-400">
          {t(language, 'guestBadge')} · {t(language, 'totalEuropeanLeagues')}
        </p>
      </div>

      {/* Filter & Navigation Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Date Selector (Home) or Live Heading */}
          {mode === 'home' ? (
            <div className="inline-flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-xl self-start">
              {dateTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDateTab(tab.id)}
                  className={`min-h-[40px] px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    dateTab === tab.id
                      ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : (
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
                {t(language, 'liveTickerTitle')} & {t(language, 'previousResultsTitle')}
              </h1>
            </div>
          )}

          {/* Search & Favorites Toggle */}
          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-neutral-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(language, 'searchPlaceholder')}
                className="w-full min-h-[42px] ps-9 pe-8 py-2 text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-950 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:border-neutral-950 dark:focus:border-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t(language, 'clearFilters')}
                  className="absolute top-1/2 -translate-y-1/2 end-2 p-1 text-neutral-400 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFavoritesOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                favoritesOnly
                  ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                  : 'bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600'
              }`}
            >
              <Star
                className="w-3.5 h-3.5"
                fill={favoritesOnly ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{t(language, 'favoritesOnly')}</span>
            </button>
          </div>
        </div>

        {/* 7 Major European Competitions Filter Bar */}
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

          {leagues.map((lg) => {
            const active = selectedLeague === lg.id;
            return (
              <button
                key={lg.id}
                type="button"
                onClick={() => setSelectedLeague(lg.id)}
                className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                    : 'bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
                }`}
              >
                <LeagueEmblem leagueId={lg.id} className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? lg.nameAr : lg.nameEn}</span>
              </button>
            );
          })}
        </div>

        {/* Direct cross-links when a specific competition is selected */}
        {activeLeagueObj && (
          <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-4 bg-neutral-50 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs sm:text-sm">
            <div className="font-semibold text-neutral-950 dark:text-white">
              {language === 'ar' ? activeLeagueObj.nameAr : activeLeagueObj.nameEn} ·{' '}
              <span className="font-normal text-neutral-500 dark:text-neutral-400">
                {language === 'ar' ? activeLeagueObj.matchdayLabelAr : activeLeagueObj.matchdayLabelEn}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => openLeagueStandings(activeLeagueObj.id)}
                className="font-semibold text-neutral-950 dark:text-white hover:underline cursor-pointer"
              >
                {t(language, 'viewStandings')}
              </button>
              <span className="text-neutral-300 dark:text-neutral-700" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => openLeagueStats(activeLeagueObj.id)}
                className="font-semibold text-neutral-950 dark:text-white hover:underline cursor-pointer"
              >
                {t(language, 'viewStats')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Matches Grid State */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-44 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="py-12 text-center border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-3">
          <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
            {t(language, 'errorText')}
          </p>
          <button
            type="button"
            onClick={loadMatches}
            className="px-4 py-2 min-h-[42px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold rounded-lg cursor-pointer"
          >
            {t(language, 'retryBtn')}
          </button>
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="py-14 px-4 text-center border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-3">
          <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
            {t(language, 'noMatchesTitle')}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
            {t(language, 'noMatchesDesc')}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedLeague('all');
              setSearchQuery('');
              setFavoritesOnly(false);
              setDateTab('today');
            }}
            className="mt-2 px-4 py-2 min-h-[42px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold rounded-lg cursor-pointer"
          >
            {t(language, 'clearFilters')}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Live Section */}
          {liveNowMatches.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
                  {t(language, 'liveTickerTitle')}
                </h2>
                <span className="font-mono tabular-nums text-xs text-neutral-500 dark:text-neutral-400">
                  {liveNowMatches.length} {t(language, 'statusLive')}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {liveNowMatches.map((match) => {
                  const home = teams[match.homeTeamId];
                  const away = teams[match.awayTeamId];
                  if (!home || !away) return null;
                  return (
                    <MatchCard
                      key={match.id}
                      match={match}
                      homeTeam={home}
                      awayTeam={away}
                      league={leagues.find((l) => l.id === match.leagueId)}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {/* Upcoming Section */}
          {upcomingMatches.length > 0 && mode === 'home' && (
            <section className="space-y-4">
              <h2 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
                {t(language, 'upcomingFixturesTitle')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcomingMatches.map((match) => {
                  const home = teams[match.homeTeamId];
                  const away = teams[match.awayTeamId];
                  if (!home || !away) return null;
                  return (
                    <MatchCard
                      key={match.id}
                      match={match}
                      homeTeam={home}
                      awayTeam={away}
                      league={leagues.find((l) => l.id === match.leagueId)}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {/* Finished / Previous Results Section */}
          {finishedMatches.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
                {t(language, 'previousResultsTitle')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {finishedMatches.map((match) => {
                  const home = teams[match.homeTeamId];
                  const away = teams[match.awayTeamId];
                  if (!home || !away) return null;
                  return (
                    <MatchCard
                      key={match.id}
                      match={match}
                      homeTeam={home}
                      awayTeam={away}
                      league={leagues.find((l) => l.id === match.leagueId)}
                    />
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
