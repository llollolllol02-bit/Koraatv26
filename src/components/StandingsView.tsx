import {BarChart3, CalendarDays} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useApp} from '../context/AppContext.tsx';
import {LEAGUES} from '../data/footballData.ts';
import {t} from '../i18n/translations.ts';
import type {ApiMeta, League, StandingRow, Team} from '../types/football.ts';
import {ClubCrest, LeagueEmblem} from './MonochromeEmblems.tsx';
import {MobileStatsShortcutBar} from './Navbar.tsx';

interface StandingsResponse {
  league: League;
  standings: StandingRow[];
  teams: Record<string, Team>;
  meta?: ApiMeta;
}

export function StandingsView() {
  const {
    language,
    standingsLeague,
    setStandingsLeague,
    setSelectedLeague,
    setRoute,
    openLeagueStats,
  } = useApp();

  const [data, setData] = useState<StandingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadStandings = () => {
    setLoading(true);
    setError(false);
    fetch(`/api/standings/${standingsLeague}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.json();
      })
      .then((json: StandingsResponse) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadStandings();
  }, [standingsLeague]);

  const formLabel = (f: 'W' | 'D' | 'L') => {
    if (f === 'W') return t(language, 'winChar');
    if (f === 'D') return t(language, 'drawChar');
    return t(language, 'lossChar');
  };

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      <MobileStatsShortcutBar />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
            {t(language, 'standingsTitle')}
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {t(language, 'standingsSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => openLeagueStats(standingsLeague)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 hover:border-neutral-950 dark:hover:border-white cursor-pointer whitespace-nowrap"
          >
            <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(language, 'viewStats')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedLeague(standingsLeague);
              setRoute('home');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 rounded-lg text-xs sm:text-sm font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer whitespace-nowrap"
          >
            <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(language, 'navMatches')}</span>
          </button>
        </div>
      </div>

      {data?.meta?.dataSource !== 'live' && (
        <div className="p-3.5 sm:px-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="font-medium text-neutral-800 dark:text-neutral-200">
            {t(language, 'demoNotice')}
          </p>
          <span className="font-mono font-semibold text-neutral-600 dark:text-neutral-400">
            {t(language, 'demoTag')}
          </span>
        </div>
      )}

      {/* 7 Leagues Selector */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {LEAGUES.map((lg) => {
          const active = standingsLeague === lg.id;
          return (
            <button
              key={lg.id}
              type="button"
              onClick={() => setStandingsLeague(lg.id)}
              className={`inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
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

      {/* Standings Table */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl bg-white dark:bg-neutral-950 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-10 bg-neutral-100 dark:bg-neutral-900 rounded-md animate-pulse" />
            ))}
          </div>
        ) : error || !data ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-neutral-500">{t(language, 'errorText')}</p>
            <button
              type="button"
              onClick={loadStandings}
              className="px-4 py-2 min-h-[40px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold rounded-lg cursor-pointer"
            >
              {t(language, 'retryBtn')}
            </button>
          </div>
        ) : (
          <>
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-neutral-950 dark:text-white text-sm">
                  {language === 'ar' ? data.league.nameAr : data.league.nameEn}
                </span>
                <span aria-hidden="true">·</span>
                <span>{data.league.season}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {language === 'ar' ? data.league.matchdayLabelAr : data.league.matchdayLabelEn}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-800 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                    <th className="py-3 ps-5 pe-2 text-start w-10">{t(language, 'posCol')}</th>
                    <th className="py-3 px-2 text-start">{t(language, 'teamCol')}</th>
                    <th className="py-3 px-2 text-center tabular-nums">{t(language, 'playedCol')}</th>
                    <th className="py-3 px-2 text-center tabular-nums">{t(language, 'wonCol')}</th>
                    <th className="py-3 px-2 text-center tabular-nums">{t(language, 'drawnCol')}</th>
                    <th className="py-3 px-2 text-center tabular-nums">{t(language, 'lostCol')}</th>
                    <th className="hidden sm:table-cell py-3 px-2 text-center tabular-nums">
                      {t(language, 'gfGaCol')}
                    </th>
                    <th className="py-3 px-2 text-center tabular-nums">{t(language, 'gdCol')}</th>
                    <th className="hidden md:table-cell py-3 px-3 text-center">
                      {t(language, 'formCol')}
                    </th>
                    <th className="py-3 ps-2 pe-5 text-end tabular-nums">{t(language, 'ptsCol')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900 text-sm">
                  {data.standings.map((row) => {
                    const team = data.teams[row.teamId];
                    if (!team) return null;

                    return (
                      <tr
                        key={row.teamId}
                        className="hover:bg-neutral-50 dark:hover:bg-neutral-900/60 transition-colors"
                      >
                        <td className="py-3 ps-5 pe-2 font-mono tabular-nums text-xs font-bold text-neutral-950 dark:text-white">
                          <span className="inline-flex items-center gap-1.5">
                            <span>{row.position}</span>
                            {row.zone && (
                              <span
                                className="text-[10px] font-mono text-neutral-400"
                                title={
                                  row.zone === 'ucl'
                                    ? t(language, 'zoneUcl')
                                    : row.zone === 'uel'
                                      ? t(language, 'zoneUel')
                                      : t(language, 'zoneUecl')
                                }
                              >
                                {row.zone === 'ucl' ? '★' : '·'}
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2.5 min-w-[140px]">
                            <ClubCrest code={team.code} size="xs" />
                            <span className="font-semibold text-neutral-950 dark:text-white truncate">
                              {language === 'ar' ? team.nameAr : team.nameEn}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-center font-mono tabular-nums text-neutral-600 dark:text-neutral-300">
                          {row.played}
                        </td>
                        <td className="py-3 px-2 text-center font-mono tabular-nums text-neutral-600 dark:text-neutral-300">
                          {row.won}
                        </td>
                        <td className="py-3 px-2 text-center font-mono tabular-nums text-neutral-600 dark:text-neutral-300">
                          {row.drawn}
                        </td>
                        <td className="py-3 px-2 text-center font-mono tabular-nums text-neutral-600 dark:text-neutral-300">
                          {row.lost}
                        </td>
                        <td className="hidden sm:table-cell py-3 px-2 text-center font-mono tabular-nums text-neutral-500 dark:text-neutral-400 text-xs">
                          {row.gf}/{row.ga}
                        </td>
                        <td className="py-3 px-2 text-center font-mono tabular-nums text-neutral-700 dark:text-neutral-200">
                          {row.gd > 0 ? `+${row.gd}` : row.gd}
                        </td>
                        <td className="hidden md:table-cell py-3 px-3">
                          <div className="flex items-center justify-center gap-1 font-mono text-[11px]">
                            {row.form.map((f, idx) => (
                              <span
                                key={`${row.teamId}-f-${idx}`}
                                className={`w-5 h-5 inline-flex items-center justify-center rounded ${
                                  f === 'W'
                                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 font-bold'
                                    : f === 'D'
                                      ? 'bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200'
                                      : 'border border-neutral-300 dark:border-neutral-700 text-neutral-400'
                                }`}
                              >
                                {formLabel(f)}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 ps-2 pe-5 text-end font-mono tabular-nums font-bold text-neutral-950 dark:text-white">
                          {row.points}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3.5 border-t border-neutral-100 dark:border-neutral-900 flex flex-wrap items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
              <span>★ {t(language, 'zoneUcl')}</span>
              <span aria-hidden="true">·</span>
              <span>{t(language, 'zoneUel')}</span>
              <span aria-hidden="true">·</span>
              <span>{t(language, 'zoneUecl')}</span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
