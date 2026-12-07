import {Trophy} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useApp} from '../context/AppContext.tsx';
import {LEAGUES} from '../data/footballData.ts';
import {t} from '../i18n/translations.ts';
import type {ApiMeta, League, ScorerRow, StandingRow, Team} from '../types/football.ts';
import {ClubCrest, LeagueEmblem} from './MonochromeEmblems.tsx';
import {MobileStatsShortcutBar} from './Navbar.tsx';

interface ScorersResponse {
  league: League;
  scorers: ScorerRow[];
  standings: StandingRow[];
  teams: Record<string, Team>;
  meta?: ApiMeta;
}

export function StatsView() {
  const {language, standingsLeague, setStandingsLeague, openLeagueStandings} = useApp();
  const [data, setData] = useState<ScorersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadScorers = () => {
    setLoading(true);
    setError(false);
    fetch(`/api/scorers/${standingsLeague}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.json();
      })
      .then((json: ScorersResponse) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadScorers();
  }, [standingsLeague]);

  const attackLeaders = data
    ? [...data.standings].sort((a, b) => b.gf - a.gf).slice(0, 4)
    : [];
  const defenseLeaders = data
    ? [...data.standings].sort((a, b) => a.ga - b.ga).slice(0, 4)
    : [];
  const maxGf = attackLeaders[0]?.gf || 1;
  const maxGa = Math.max(...defenseLeaders.map((d) => d.ga), 1);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      <MobileStatsShortcutBar />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
            {t(language, 'statsTitle')}
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {t(language, 'statsSubtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openLeagueStandings(standingsLeague)}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 rounded-lg text-xs sm:text-sm font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 self-start md:self-auto cursor-pointer whitespace-nowrap"
        >
          <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t(language, 'viewStandings')}</span>
        </button>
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

      {loading ? (
        <div className="space-y-4">
          <div className="h-64 rounded-2xl bg-neutral-100 dark:bg-neutral-900 animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-48 rounded-2xl bg-neutral-100 dark:bg-neutral-900 animate-pulse" />
            <div className="h-48 rounded-2xl bg-neutral-100 dark:bg-neutral-900 animate-pulse" />
          </div>
        </div>
      ) : error || !data ? (
        <div className="p-12 text-center border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-3">
          <p className="text-sm text-neutral-500">{t(language, 'errorText')}</p>
          <button
            type="button"
            onClick={loadScorers}
            className="px-4 py-2 min-h-[40px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold rounded-lg cursor-pointer"
          >
            {t(language, 'retryBtn')}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Scorers Table */}
          <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl bg-white dark:bg-neutral-950 overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2">
              <h2 className="font-display text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
                {t(language, 'topScorersTitle')} ·{' '}
                {language === 'ar' ? data.league.nameAr : data.league.nameEn}
              </h2>
              <span className="text-xs text-neutral-500 font-mono">{data.league.season}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-800 text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                    <th className="py-3 ps-5 pe-2 text-start w-10">{t(language, 'posCol')}</th>
                    <th className="py-3 px-2 text-start">{t(language, 'playerCol')}</th>
                    <th className="py-3 px-2 text-start">{t(language, 'clubCol')}</th>
                    <th className="py-3 px-2 text-center tabular-nums">{t(language, 'matchesCol')}</th>
                    <th className="py-3 px-2 text-center tabular-nums">{t(language, 'goalsCol')}</th>
                    <th className="py-3 px-2 text-center tabular-nums">{t(language, 'assistsCol')}</th>
                    <th className="hidden sm:table-cell py-3 px-2 text-center tabular-nums">
                      {t(language, 'xgCol')}
                    </th>
                    <th className="hidden md:table-cell py-3 px-2 text-center tabular-nums">
                      {t(language, 'shotsCol')}
                    </th>
                    <th className="hidden md:table-cell py-3 ps-2 pe-5 text-end tabular-nums">
                      {t(language, 'minutesCol')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900 text-sm">
                  {data.scorers.map((sc) => {
                    const team = data.teams[sc.teamId];
                    return (
                      <tr
                        key={`${sc.rank}-${sc.playerEn}`}
                        className="hover:bg-neutral-50 dark:hover:bg-neutral-900/60 transition-colors"
                      >
                        <td className="py-3.5 ps-5 pe-2 font-mono tabular-nums text-xs font-bold text-neutral-950 dark:text-white">
                          {sc.rank}
                        </td>
                        <td className="py-3.5 px-2">
                          <div>
                            <div className="font-semibold text-neutral-950 dark:text-white">
                              {language === 'ar' ? sc.playerAr : sc.playerEn}
                            </div>
                            <div className="text-xs text-neutral-500 dark:text-neutral-400">
                              {language === 'ar' ? sc.nationalityAr : sc.nationalityEn}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-2">
                          {team && (
                            <div className="flex items-center gap-2">
                              <ClubCrest code={team.code} size="xs" />
                              <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                                {language === 'ar' ? team.shortAr : team.shortEn}
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-2 text-center font-mono tabular-nums text-neutral-600 dark:text-neutral-300">
                          {sc.matches}
                        </td>
                        <td className="py-3.5 px-2 text-center font-mono tabular-nums font-bold text-neutral-950 dark:text-white">
                          {sc.goals}
                        </td>
                        <td className="py-3.5 px-2 text-center font-mono tabular-nums text-neutral-700 dark:text-neutral-200">
                          {sc.assists}
                        </td>
                        <td className="hidden sm:table-cell py-3.5 px-2 text-center font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                          {sc.xg.toFixed(1)}
                        </td>
                        <td className="hidden md:table-cell py-3.5 px-2 text-center font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                          {sc.shotsOnTarget}
                        </td>
                        <td className="hidden md:table-cell py-3.5 ps-2 pe-5 text-end font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                          {sc.minutes}&apos;
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Attack & Defense Club Benchmarks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl bg-white dark:bg-neutral-950 p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                  {t(language, 'teamAttackLeaders')}
                </h3>
                <span className="text-xs text-neutral-500">{t(language, 'goalsForLabel')}</span>
              </div>
              <div className="space-y-4">
                {attackLeaders.map((row) => {
                  const team = data.teams[row.teamId];
                  if (!team) return null;
                  return (
                    <div key={row.teamId} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <ClubCrest code={team.code} size="xs" />
                          <span className="font-medium text-neutral-900 dark:text-neutral-100">
                            {language === 'ar' ? team.nameAr : team.nameEn}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums font-bold text-neutral-950 dark:text-white">
                          {row.gf}
                        </span>
                      </div>
                      <div className="h-1.5 bg-neutral-100 dark:bg-neutral-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-neutral-950 dark:bg-white rounded-full"
                          style={{width: `${Math.round((row.gf / maxGf) * 100)}%`}}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl bg-white dark:bg-neutral-950 p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                  {t(language, 'teamDefenseLeaders')}
                </h3>
                <span className="text-xs text-neutral-500">{t(language, 'goalsAgainstLabel')}</span>
              </div>
              <div className="space-y-4">
                {defenseLeaders.map((row) => {
                  const team = data.teams[row.teamId];
                  if (!team) return null;
                  return (
                    <div key={row.teamId} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <ClubCrest code={team.code} size="xs" />
                          <span className="font-medium text-neutral-900 dark:text-neutral-100">
                            {language === 'ar' ? team.nameAr : team.nameEn}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums font-bold text-neutral-950 dark:text-white">
                          {row.ga}
                        </span>
                      </div>
                      <div className="h-1.5 bg-neutral-100 dark:bg-neutral-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-neutral-500 dark:bg-neutral-400 rounded-full"
                          style={{width: `${Math.round((row.ga / maxGa) * 100)}%`}}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
