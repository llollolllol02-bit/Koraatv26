import {ArrowLeft, ArrowRight, ExternalLink, Star, Tv} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useApp} from '../context/AppContext.tsx';
import {t} from '../i18n/translations.ts';
import type {League, Match, Team} from '../types/football.ts';
import {resolveOfficialBroadcasterUrl} from '../utils/broadcasterLinks.ts';
import {ClubCrest} from './MonochromeEmblems.tsx';

interface MatchCenterResponse {
  match: Match;
  homeTeam: Team;
  awayTeam: Team;
  league: League;
}

export function MatchCenterView({matchId}: {matchId: string}) {
  const {
    language,
    region,
    favoriteTeamIds,
    toggleFavoriteTeam,
    setSelectedMatchId,
    openLeagueStandings,
    openLeagueStats,
    openMatchInWatchHub,
  } = useApp();

  const [data, setData] = useState<MatchCenterResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<'timeline' | 'stats' | 'lineups' | 'broadcast'>('timeline');

  const fetchDetail = () => {
    setLoading(true);
    setError(false);
    fetch(`/api/matches/${encodeURIComponent(matchId)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((json: MatchCenterResponse) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDetail();
  }, [matchId]);

  const BackIcon = language === 'ar' ? ArrowRight : ArrowLeft;

  if (loading) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-10 w-36 bg-neutral-100 dark:bg-neutral-900 rounded-lg animate-pulse" />
        <div className="h-52 bg-neutral-100 dark:bg-neutral-900 rounded-2xl animate-pulse" />
        <div className="h-72 bg-neutral-100 dark:bg-neutral-900 rounded-2xl animate-pulse" />
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center space-y-4">
        <p className="text-base font-medium text-neutral-700 dark:text-neutral-300">
          {t(language, 'errorText')}
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={fetchDetail}
            className="px-4 py-2 min-h-[44px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-sm font-semibold rounded-lg cursor-pointer"
          >
            {t(language, 'retryBtn')}
          </button>
          <button
            type="button"
            onClick={() => setSelectedMatchId(null)}
            className="px-4 py-2 min-h-[44px] border border-neutral-300 dark:border-neutral-700 text-sm font-medium rounded-lg cursor-pointer"
          >
            {t(language, 'backToMatches')}
          </button>
        </div>
      </section>
    );
  }

  const {match, homeTeam, awayTeam, league} = data;
  const isLive = match.status === 'LIVE' || match.status === 'HT';
  const isUpcoming = match.status === 'UPCOMING';

  const statRows: {label: string; home: string | number; away: string | number; pctHome: number}[] = [
    {
      label: t(language, 'statPossession'),
      home: `${match.stats.possession[0]}%`,
      away: `${match.stats.possession[1]}%`,
      pctHome: match.stats.possession[0],
    },
    {
      label: t(language, 'statShots'),
      home: match.stats.shots[0],
      away: match.stats.shots[1],
      pctHome:
        match.stats.shots[0] + match.stats.shots[1] > 0
          ? (match.stats.shots[0] / (match.stats.shots[0] + match.stats.shots[1])) * 100
          : 50,
    },
    {
      label: t(language, 'statShotsOnTarget'),
      home: match.stats.shotsOnTarget[0],
      away: match.stats.shotsOnTarget[1],
      pctHome:
        match.stats.shotsOnTarget[0] + match.stats.shotsOnTarget[1] > 0
          ? (match.stats.shotsOnTarget[0] / (match.stats.shotsOnTarget[0] + match.stats.shotsOnTarget[1])) * 100
          : 50,
    },
    {
      label: t(language, 'statXg'),
      home: match.stats.xg[0].toFixed(2),
      away: match.stats.xg[1].toFixed(2),
      pctHome:
        match.stats.xg[0] + match.stats.xg[1] > 0
          ? (match.stats.xg[0] / (match.stats.xg[0] + match.stats.xg[1])) * 100
          : 50,
    },
    {
      label: t(language, 'statCorners'),
      home: match.stats.corners[0],
      away: match.stats.corners[1],
      pctHome:
        match.stats.corners[0] + match.stats.corners[1] > 0
          ? (match.stats.corners[0] / (match.stats.corners[0] + match.stats.corners[1])) * 100
          : 50,
    },
    {
      label: t(language, 'statPasses'),
      home: match.stats.passes[0],
      away: match.stats.passes[1],
      pctHome:
        match.stats.passes[0] + match.stats.passes[1] > 0
          ? (match.stats.passes[0] / (match.stats.passes[0] + match.stats.passes[1])) * 100
          : 50,
    },
    {
      label: t(language, 'statPassAcc'),
      home: `${match.stats.passAccuracy[0]}%`,
      away: `${match.stats.passAccuracy[1]}%`,
      pctHome:
        match.stats.passAccuracy[0] + match.stats.passAccuracy[1] > 0
          ? (match.stats.passAccuracy[0] / (match.stats.passAccuracy[0] + match.stats.passAccuracy[1])) * 100
          : 50,
    },
    {
      label: t(language, 'statFouls'),
      home: match.stats.fouls[0],
      away: match.stats.fouls[1],
      pctHome:
        match.stats.fouls[0] + match.stats.fouls[1] > 0
          ? (match.stats.fouls[0] / (match.stats.fouls[0] + match.stats.fouls[1])) * 100
          : 50,
    },
  ];

  const eventLabel = (type: Match['events'][number]['type']) => {
    switch (type) {
      case 'goal':
        return t(language, 'goal');
      case 'penalty':
        return t(language, 'penalty');
      case 'own_goal':
        return t(language, 'ownGoal');
      case 'yellow_card':
        return t(language, 'yellowCard');
      case 'red_card':
        return t(language, 'redCard');
      case 'substitution':
        return t(language, 'substitution');
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      {/* Top Breadcrumb & Cross-Links */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSelectedMatchId(null)}
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
        >
          <BackIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t(language, 'backToMatches')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => openLeagueStandings(league.id)}
            className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white underline-offset-4 hover:underline cursor-pointer min-h-[36px]"
          >
            {t(language, 'viewStandings')}
          </button>
          <span className="text-neutral-300 dark:text-neutral-700" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => openLeagueStats(league.id)}
            className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white underline-offset-4 hover:underline cursor-pointer min-h-[36px]"
          >
            {t(language, 'viewStats')}
          </button>
        </div>
      </div>

      {match.isDemo && (
        <div className="p-3.5 sm:px-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="font-medium text-neutral-800 dark:text-neutral-200">
            {t(language, 'demoNotice')}
          </p>
          <span className="font-mono font-semibold text-neutral-600 dark:text-neutral-400">
            {t(language, 'demoTag')}
          </span>
        </div>
      )}

      {/* Monochrome Scoreboard Hero */}
      <div className="bg-neutral-950 text-white dark:bg-neutral-900 border border-neutral-800 rounded-2xl p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400 pb-5 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-white">
              {language === 'ar' ? league.nameAr : league.nameEn}
            </span>
            <span aria-hidden="true">·</span>
            <span>{language === 'ar' ? match.roundAr : match.roundEn}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'ar' ? match.venueAr : match.venueEn}</span>
          </div>
          <span className="font-mono tabular-nums font-semibold text-white">
            {match.status === 'LIVE'
              ? match.minute
                ? `${t(language, 'statusLive')} · ${match.minute}'`
                : t(language, 'statusLive')
              : match.status === 'HT'
                ? t(language, 'statusHT')
                : match.status === 'FINISHED'
                  ? t(language, 'fullTime')
                  : `${match.dateIso} · ${match.kickoffTime}`}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-6 py-8">
          {/* Home Club */}
          <div className="flex flex-col items-center text-center gap-3">
            <ClubCrest code={homeTeam.code} size="lg" inverted />
            <div className="space-y-1">
              <h1 className="font-display text-lg sm:text-xl font-bold text-white">
                {language === 'ar' ? homeTeam.nameAr : homeTeam.nameEn}
              </h1>
              <button
                type="button"
                onClick={() => toggleFavoriteTeam(homeTeam.id)}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-300 hover:text-white cursor-pointer"
              >
                <Star
                  className="w-3.5 h-3.5"
                  fill={favoriteTeamIds.includes(homeTeam.id) ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>
                  {favoriteTeamIds.includes(homeTeam.id)
                    ? t(language, 'followingTeam')
                    : t(language, 'followTeam')}
                </span>
              </button>
            </div>
          </div>

          {/* Score */}
          <div className="flex flex-col items-center justify-center">
            {isUpcoming ? (
              <div className="font-mono tabular-nums text-4xl sm:text-5xl font-bold tracking-tight">
                {match.kickoffTime}
              </div>
            ) : (
              <div className="font-mono tabular-nums text-5xl sm:text-6xl font-extrabold tracking-tight">
                <span>{match.homeScore}</span>
                <span className="mx-3 text-neutral-500">:</span>
                <span>{match.awayScore}</span>
              </div>
            )}
            {match.halfTimeScore && (
              <span className="font-mono tabular-nums text-xs text-neutral-400 mt-2">
                {t(language, 'halfTime')}: {match.halfTimeScore}
              </span>
            )}
            {isLive && (
              <span className="mt-3 text-xs font-mono uppercase tracking-wider text-neutral-300">
                {t(language, 'statusLive')}
              </span>
            )}
          </div>

          {/* Away Club */}
          <div className="flex flex-col items-center text-center gap-3">
            <ClubCrest code={awayTeam.code} size="lg" inverted />
            <div className="space-y-1">
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {language === 'ar' ? awayTeam.nameAr : awayTeam.nameEn}
              </h2>
              <button
                type="button"
                onClick={() => toggleFavoriteTeam(awayTeam.id)}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-300 hover:text-white cursor-pointer"
              >
                <Star
                  className="w-3.5 h-3.5"
                  fill={favoriteTeamIds.includes(awayTeam.id) ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>
                  {favoriteTeamIds.includes(awayTeam.id)
                    ? t(language, 'followingTeam')
                    : t(language, 'followTeam')}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Watch Action Bar */}
        <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-neutral-300">
            <span>{t(language, 'broadcastersLabel')}: </span>
            <span className="font-semibold text-white">
              {match.broadcasters
                .filter((b) => b.region === region)
                .map((b) => (language === 'ar' ? b.channelNameAr : b.channelNameEn))
                .join(' · ') || 'beIN SPORTS'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => openMatchInWatchHub(match.id)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] bg-white text-neutral-950 hover:bg-neutral-200 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer transition-colors"
          >
            <Tv className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'openWatchHub')}</span>
          </button>
        </div>
      </div>

      {/* Match Detail Segmented Tabs */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-xl overflow-x-auto no-scrollbar">
        {(
          [
            {id: 'timeline', label: t(language, 'timelineTab')},
            {id: 'stats', label: t(language, 'statsTab')},
            {id: 'lineups', label: t(language, 'lineupsTab')},
            {id: 'broadcast', label: t(language, 'broadcastTab')},
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`flex-1 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === item.id
                ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl bg-white dark:bg-neutral-950 p-5 sm:p-6">
        {tab === 'timeline' && (
          <div>
            {match.events.length === 0 ? (
              <p className="py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
                {t(language, 'noEventsYet')}
              </p>
            ) : (
              <ul className="divide-y divide-neutral-100 dark:divide-neutral-900">
                {match.events.map((ev) => {
                  const isHome = ev.teamSide === 'home';
                  return (
                    <li
                      key={ev.id}
                      className="py-3.5 flex items-center justify-between gap-4 text-sm"
                    >
                      <div className={`flex-1 ${isHome ? 'text-start' : 'opacity-40 text-start'}`}>
                        {isHome && (
                          <div>
                            <span className="font-semibold text-neutral-950 dark:text-white">
                              {language === 'ar' ? ev.playerAr : ev.playerEn}
                            </span>
                            <span className="mx-2 text-xs text-neutral-500 dark:text-neutral-400">
                              {eventLabel(ev.type)}
                            </span>
                            {(ev.assistAr || ev.assistEn) && (
                              <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                                {t(language, 'assistBy')}{' '}
                                {language === 'ar' ? ev.assistAr : ev.assistEn}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <span className="font-mono tabular-nums text-xs font-bold px-2.5 py-1 border border-neutral-200 dark:border-neutral-800 rounded-md text-neutral-950 dark:text-white shrink-0">
                        {ev.minute}&apos;
                      </span>

                      <div className={`flex-1 ${!isHome ? 'text-end' : 'opacity-40 text-end'}`}>
                        {!isHome && (
                          <div>
                            <span className="mx-2 text-xs text-neutral-500 dark:text-neutral-400">
                              {eventLabel(ev.type)}
                            </span>
                            <span className="font-semibold text-neutral-950 dark:text-white">
                              {language === 'ar' ? ev.playerAr : ev.playerEn}
                            </span>
                            {(ev.assistAr || ev.assistEn) && (
                              <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                                {t(language, 'assistBy')}{' '}
                                {language === 'ar' ? ev.assistAr : ev.assistEn}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {tab === 'stats' && (
          <div className="space-y-5">
            {isUpcoming ? (
              <p className="py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
                {t(language, 'noEventsYet')}
              </p>
            ) : (
              statRows.map((row) => (
                <div key={row.label} className="space-y-2">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-mono tabular-nums font-bold text-neutral-950 dark:text-white">
                      {row.home}
                    </span>
                    <span className="font-medium text-neutral-500 dark:text-neutral-400">
                      {row.label}
                    </span>
                    <span className="font-mono tabular-nums font-bold text-neutral-950 dark:text-white">
                      {row.away}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-neutral-950 dark:bg-white transition-all duration-300"
                      style={{width: `${Math.round(row.pctHome)}%`}}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'lineups' && (
          <div>
            {!match.lineups ? (
              <p className="py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
                {t(language, 'lineupsUnavailable')}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {(
                  [
                    {team: homeTeam, lineup: match.lineups.home},
                    {team: awayTeam, lineup: match.lineups.away},
                  ] as const
                ).map(({team, lineup}) => (
                  <div key={team.id} className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
                      <div className="flex items-center gap-2.5">
                        <ClubCrest code={team.code} size="sm" />
                        <div>
                          <h3 className="font-semibold text-sm text-neutral-950 dark:text-white">
                            {language === 'ar' ? team.nameAr : team.nameEn}
                          </h3>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            {t(language, 'coach')}:{' '}
                            {language === 'ar' ? lineup.coachAr : lineup.coachEn}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                        {lineup.formation}
                      </span>
                    </div>

                    <ul className="divide-y divide-neutral-100 dark:divide-neutral-900">
                      {lineup.startingXI.map((player) => (
                        <li
                          key={player.number}
                          className="py-2.5 flex items-center justify-between gap-3 text-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono tabular-nums text-xs font-semibold w-6 text-neutral-400">
                              {player.number}
                            </span>
                            <span className="font-medium text-neutral-900 dark:text-neutral-100 truncate">
                              {language === 'ar' ? player.nameAr : player.nameEn}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0 text-xs">
                            <span className="font-mono text-neutral-400">{player.position}</span>
                            {player.rating && (
                              <span className="font-mono tabular-nums font-semibold text-neutral-950 dark:text-white">
                                {player.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'broadcast' && (
          <div className="divide-y divide-neutral-100 dark:divide-neutral-900">
            {match.broadcasters.map((br) => {
              const officialUrl = resolveOfficialBroadcasterUrl(br.officialUrl, language);
              return (
                <div
                  key={br.id}
                  className="py-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-neutral-950 dark:text-white">
                      <span>{language === 'ar' ? br.channelNameAr : br.channelNameEn}</span>
                      <span className="text-neutral-300 dark:text-neutral-700" aria-hidden="true">·</span>
                      <span className="font-mono text-xs text-neutral-500">{br.quality}</span>
                    </div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {br.region} · {br.channelNumber} ·{' '}
                      {language === 'ar' ? br.languageAr : br.languageEn}
                    </p>
                  </div>

                  {officialUrl ? (
                    <a
                      href={officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-semibold text-neutral-950 dark:text-white hover:bg-neutral-950 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 transition-colors whitespace-nowrap"
                    >
                      <span>{t(language, 'launchOfficialProvider')}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-xs text-neutral-400">
                      {t(language, 'channelLinkUnavailable')}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
