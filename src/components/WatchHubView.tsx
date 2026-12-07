import {ExternalLink, ShieldCheck, Tv} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useApp} from '../context/AppContext.tsx';
import {t} from '../i18n/translations.ts';
import type {
  ApiMeta,
  BroadcastRegion,
  League,
  LicensedChannel,
  Match,
  Team,
} from '../types/football.ts';
import {resolveOfficialBroadcasterUrl} from '../utils/broadcasterLinks.ts';
import {ClubCrest} from './MonochromeEmblems.tsx';

interface BroadcastsResponse {
  channels: LicensedChannel[];
  matches: Match[];
  teams: Record<string, Team>;
  leagues: League[];
  meta?: ApiMeta;
}

const BROADCAST_IMAGE = '/src/assets/images/watch_broadcast_studio_1796587196842.jpg';

export function WatchHubView() {
  const {
    language,
    region,
    setRegion,
    watchMatchId,
    setWatchMatchId,
    openMatchCenter,
  } = useApp();

  const [regionFilter, setRegionFilter] = useState<BroadcastRegion | 'ALL'>(region);
  const [data, setData] = useState<BroadcastsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const loadBroadcasts = () => {
    setLoading(true);
    setError(false);
    fetch(`/api/broadcasts?region=${regionFilter}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.json();
      })
      .then((json: BroadcastsResponse) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadBroadcasts();
  }, [regionFilter]);

  const matches = data?.matches ?? [];
  const teams = data?.teams ?? {};
  const leagues = data?.leagues ?? [];
  const channels = data?.channels ?? [];

  const activeMatch =
    matches.find((m) => m.id === watchMatchId) ??
    matches.find((m) => m.status === 'LIVE' || m.status === 'HT') ??
    matches[0];

  const activeHome = activeMatch ? teams[activeMatch.homeTeamId] : undefined;
  const activeAway = activeMatch ? teams[activeMatch.awayTeamId] : undefined;
  const activeLeague = activeMatch
    ? leagues.find((l) => l.id === activeMatch.leagueId)
    : undefined;

  const activeMatchBroadcasters = activeMatch
    ? regionFilter === 'ALL'
      ? activeMatch.broadcasters
      : activeMatch.broadcasters.filter((b) => b.region === regionFilter)
    : [];

  const regions: {id: BroadcastRegion | 'ALL'; label: string}[] = [
    {id: 'MENA', label: t(language, 'regionMENA')},
    {id: 'UK', label: t(language, 'regionUK')},
    {id: 'EUROPE', label: t(language, 'regionEUROPE')},
    {id: 'US', label: t(language, 'regionUS')},
    {id: 'ALL', label: t(language, 'allRegions')},
  ];

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
      {/* Header & Region Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <ShieldCheck className="w-4 h-4 text-neutral-950 dark:text-white" aria-hidden="true" />
            <span>{t(language, 'licensedBadge')}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
            {t(language, 'watchTitle')}
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-2xl">
            {t(language, 'watchSubtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {regions.map((r) => {
            const active = regionFilter === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRegionFilter(r.id);
                  if (r.id !== 'ALL') setRegion(r.id);
                }}
                className={`min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                    : 'bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Match Official Broadcast Showcase */}
      {loading ? (
        <div className="h-72 rounded-2xl bg-neutral-100 dark:bg-neutral-900 animate-pulse" />
      ) : error ? (
        <div className="p-10 text-center border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-3">
          <p className="text-sm text-neutral-500">{t(language, 'errorText')}</p>
          <button
            type="button"
            onClick={loadBroadcasts}
            className="px-4 py-2 min-h-[40px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold rounded-lg cursor-pointer"
          >
            {t(language, 'retryBtn')}
          </button>
        </div>
      ) : (
        <>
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

          {activeMatch && activeHome && activeAway && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Broadcast Editorial Stage */}
              <div className="lg:col-span-7 relative overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-950 text-white min-h-[280px] sm:min-h-[300px] flex flex-col justify-between p-5 sm:p-8">
                {!imgFailed ? (
                  <img
                    src={BROADCAST_IMAGE}
                    alt={language === 'ar' ? 'بث تلفزيوني مباشر من الملعب' : 'Broadcast camera overlooking football pitch'}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover opacity-45"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-neutral-900 to-black"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/35"
                />

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-300">
                  <span>
                    {activeLeague
                      ? language === 'ar'
                        ? activeLeague.nameAr
                        : activeLeague.nameEn
                      : ''}
                    {' · '}
                    {language === 'ar' ? activeMatch.venueAr : activeMatch.venueEn}
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-white">
                    {activeMatch.status === 'LIVE'
                      ? activeMatch.minute
                        ? `${t(language, 'statusLive')} · ${activeMatch.minute}'`
                        : t(language, 'statusLive')
                      : activeMatch.kickoffTime}
                  </span>
                </div>

                <div className="relative z-10 space-y-5 my-6">
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <div className="flex items-center gap-2">
                      <ClubCrest code={activeHome.code} size="md" inverted />
                      <span className="font-display text-lg sm:text-2xl font-bold">
                        {language === 'ar' ? activeHome.nameAr : activeHome.nameEn}
                      </span>
                    </div>

                    <span className="font-mono tabular-nums text-xl sm:text-3xl font-extrabold text-neutral-200">
                      {activeMatch.homeScore ?? '-'} : {activeMatch.awayScore ?? '-'}
                    </span>

                    <div className="flex items-center gap-2">
                      <ClubCrest code={activeAway.code} size="md" inverted />
                      <span className="font-display text-lg sm:text-2xl font-bold">
                        {language === 'ar' ? activeAway.nameAr : activeAway.nameEn}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-neutral-300">
                    {t(language, 'officialStreamPrompt')}
                  </p>
                </div>

                <div className="relative z-10 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  {(() => {
                    const primary = activeMatchBroadcasters[0];
                    const primaryUrl = resolveOfficialBroadcasterUrl(primary?.officialUrl, language);
                    if (!primary) return null;
                    if (!primaryUrl) {
                      return (
                        <span className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-white/10 text-neutral-300 text-xs sm:text-sm font-semibold rounded-lg">
                          <Tv className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{t(language, 'channelLinkUnavailable')}</span>
                        </span>
                      );
                    }
                    return (
                      <a
                        href={primaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 min-h-[44px] bg-white text-neutral-950 hover:bg-neutral-200 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                      >
                        <Tv className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {language === 'ar' ? primary.channelNameAr : primary.channelNameEn}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={() => openMatchCenter(activeMatch.id)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-white/30 bg-black/40 text-white hover:bg-white/15 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <span>{t(language, 'heroMatchCenter')}</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Official Broadcasters for this Match */}
              <div className="lg:col-span-5 border border-neutral-200 dark:border-neutral-800 rounded-2xl bg-white dark:bg-neutral-950 p-4 sm:p-6 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <h2 className="font-display text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
                    {t(language, 'broadcastersLabel')}
                  </h2>

                  <div className="divide-y divide-neutral-100 dark:divide-neutral-900">
                    {activeMatchBroadcasters.map((br) => {
                      const officialUrl = resolveOfficialBroadcasterUrl(br.officialUrl, language);
                      return (
                        <div
                          key={br.id}
                          className="py-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                              {language === 'ar' ? br.channelNameAr : br.channelNameEn}
                            </div>
                            <div className="text-xs text-neutral-500 dark:text-neutral-400">
                              {br.region} · {br.channelNumber} · {br.quality} ·{' '}
                              {language === 'ar' ? br.languageAr : br.languageEn}
                            </div>
                          </div>

                          {officialUrl ? (
                            <a
                              href={officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-semibold text-neutral-950 dark:text-white hover:bg-neutral-950 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 shrink-0 transition-colors whitespace-nowrap"
                            >
                              <span>{t(language, 'watchNowCta')}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="text-[11px] text-neutral-400 shrink-0">
                              {t(language, 'channelLinkUnavailable')}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Fixture Switcher for Broadcasts */}
          <div className="space-y-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
              {t(language, 'matchScheduleWatch')}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {matches.slice(0, 9).map((m) => {
                const home = teams[m.homeTeamId];
                const away = teams[m.awayTeamId];
                const lg = leagues.find((l) => l.id === m.leagueId);
                if (!home || !away) return null;

                const isSelected = activeMatch?.id === m.id;
                const regionalCh =
                  m.broadcasters.find((b) =>
                    regionFilter === 'ALL' ? b.isPrimary : b.region === regionFilter,
                  ) ?? m.broadcasters[0];

                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setWatchMatchId(m.id)}
                    className={`text-start p-4 rounded-xl border transition-colors cursor-pointer space-y-3 ${
                      isSelected
                        ? 'border-neutral-950 dark:border-white bg-neutral-50 dark:bg-neutral-900'
                        : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 hover:border-neutral-400'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                      <span className="truncate">
                        {lg ? (language === 'ar' ? lg.nameAr : lg.nameEn) : ''}
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-neutral-950 dark:text-white">
                        {m.status === 'LIVE'
                          ? `${t(language, 'statusLive')} ${m.minute}'`
                          : m.status === 'FINISHED'
                            ? t(language, 'statusFinished')
                            : m.kickoffTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-sm font-semibold text-neutral-950 dark:text-white">
                      <span className="truncate">
                        {language === 'ar' ? home.shortAr : home.shortEn}
                      </span>
                      <span className="font-mono tabular-nums text-neutral-500">
                        {m.homeScore ?? '-'} : {m.awayScore ?? '-'}
                      </span>
                      <span className="truncate text-end">
                        {language === 'ar' ? away.shortAr : away.shortEn}
                      </span>
                    </div>

                    {regionalCh && (
                      <div className="pt-2 border-t border-neutral-100 dark:border-neutral-900 flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <Tv className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {language === 'ar'
                              ? regionalCh.channelNameAr
                              : regionalCh.channelNameEn}
                          </span>
                        </span>
                        <span className="font-mono text-[11px]">{regionalCh.quality}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Official Licensed Channels Directory */}
          <div className="space-y-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
              {t(language, 'channelDirectoryTitle')}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {channels.map((ch) => {
                const officialUrl = resolveOfficialBroadcasterUrl(ch.officialUrl, language);
                return (
                  <div
                    key={ch.id}
                    className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-950 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                          {language === 'ar' ? ch.channelNameAr : ch.channelNameEn}
                        </h3>
                        <span className="font-mono text-xs text-neutral-500 shrink-0">{ch.quality}</span>
                      </div>

                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        {language === 'ar' ? ch.licenseTypeAr : ch.licenseTypeEn}
                      </p>

                      <div className="pt-2 text-xs text-neutral-700 dark:text-neutral-300">
                        <span className="text-neutral-400">{t(language, 'currentBroadcast')}: </span>
                        <span>
                          {language === 'ar' ? ch.currentProgramAr : ch.currentProgramEn}
                        </span>
                      </div>

                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {t(language, 'commentaryLabel')}:{' '}
                        {language === 'ar' ? ch.commentaryAr : ch.commentaryEn}
                      </div>
                    </div>

                    {officialUrl ? (
                      <a
                        href={officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 min-h-[44px] bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-xs font-semibold rounded-lg transition-colors"
                      >
                        <span>{t(language, 'launchOfficialProvider')}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <div className="py-2.5 px-4 min-h-[44px] flex items-center justify-center border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs text-neutral-400">
                        {t(language, 'channelLinkUnavailable')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
