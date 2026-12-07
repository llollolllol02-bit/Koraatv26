import {ChevronLeft, ChevronRight, ExternalLink, Eye, Star, Tv} from 'lucide-react';
import {useState} from 'react';
import {useApp} from '../context/AppContext.tsx';
import {t} from '../i18n/translations.ts';
import type {League, Match, Team} from '../types/football.ts';
import {resolveOfficialBroadcasterUrl} from '../utils/broadcasterLinks.ts';
import {ClubCrest} from './MonochromeEmblems.tsx';

interface MatchCardProps {
  match: Match;
  homeTeam: Team;
  awayTeam: Team;
  league?: League;
}

export function MatchCard({match, homeTeam, awayTeam, league}: MatchCardProps) {
  const {
    language,
    region,
    favoriteTeamIds,
    toggleFavoriteTeam,
    spoilerFree,
    openMatchCenter,
    openLeagueStandings,
    openMatchInWatchHub,
  } = useApp();

  const [revealed, setRevealed] = useState(false);

  const isLive = match.status === 'LIVE' || match.status === 'HT';
  const isFinished = match.status === 'FINISHED';
  const isUpcoming = match.status === 'UPCOMING';

  const regionalBroadcaster =
    match.broadcasters.find((b) => b.region === region) ?? match.broadcasters[0];
  const officialUrl = resolveOfficialBroadcasterUrl(regionalBroadcaster?.officialUrl, language);

  const isHomeFav = favoriteTeamIds.includes(homeTeam.id);
  const isAwayFav = favoriteTeamIds.includes(awayTeam.id);
  const hasFavorite = isHomeFav || isAwayFav;

  const showScore = !isUpcoming && (!spoilerFree || revealed);

  const statusText =
    match.status === 'LIVE'
      ? match.minute
        ? `${t(language, 'statusLive')} · ${match.minute}'`
        : t(language, 'statusLive')
      : match.status === 'HT'
        ? t(language, 'statusHT')
        : isFinished
          ? t(language, 'statusFinished')
          : match.kickoffTime;

  const ChevronIcon = language === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <article className="group border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 rounded-xl transition-colors duration-150 hover:border-neutral-400 dark:hover:border-neutral-600 overflow-hidden">
      {/* Top unboxed metadata row */}
      <div className="px-3.5 sm:px-5 pt-3.5 pb-2.5 border-b border-neutral-100 dark:border-neutral-900 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 min-w-0">
          {league && (
            <button
              type="button"
              onClick={() => openLeagueStandings(league.id)}
              className="font-semibold text-neutral-800 dark:text-neutral-200 hover:underline truncate cursor-pointer min-h-[32px]"
            >
              {language === 'ar' ? league.nameAr : league.nameEn}
            </button>
          )}
          <span aria-hidden="true" className="shrink-0">·</span>
          <span className="truncate">{language === 'ar' ? match.roundAr : match.roundEn}</span>
          {match.isDemo && (
            <>
              <span aria-hidden="true" className="shrink-0">·</span>
              <span className="shrink-0 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                {t(language, 'demoTag')}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`font-mono tabular-nums text-xs font-semibold whitespace-nowrap ${
              isLive
                ? 'text-neutral-950 dark:text-white'
                : 'text-neutral-500 dark:text-neutral-400'
            }`}
          >
            {isLive && (
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-neutral-950 dark:bg-white me-1.5 align-middle" aria-hidden="true" />
            )}
            {statusText}
          </span>
        </div>
      </div>

      {/* Main clickable match score body — Android-safe team names */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => openMatchCenter(match.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openMatchCenter(match.id);
          }
        }}
        className="px-3.5 sm:px-5 py-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-neutral-950 dark:focus-visible:outline-white"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4">
          {/* Home Team */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 min-w-0 text-end">
            <span className="sm:hidden text-xs font-semibold text-neutral-950 dark:text-white truncate">
              {language === 'ar' ? homeTeam.shortAr : homeTeam.shortEn}
            </span>
            <span className="hidden sm:inline text-sm md:text-base font-semibold text-neutral-950 dark:text-white truncate">
              {language === 'ar' ? homeTeam.nameAr : homeTeam.nameEn}
            </span>
            <ClubCrest code={homeTeam.code} size="sm" />
          </div>

          {/* Score or Kickoff Center */}
          <div className="flex flex-col items-center justify-center min-w-[62px] sm:min-w-[84px] shrink-0">
            {isUpcoming ? (
              <span className="font-mono tabular-nums text-sm sm:text-lg font-bold text-neutral-950 dark:text-white">
                {match.kickoffTime}
              </span>
            ) : showScore ? (
              <div className="font-mono tabular-nums text-lg sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap">
                <span>{match.homeScore}</span>
                <span className="mx-1 sm:mx-1.5 text-neutral-400">:</span>
                <span>{match.awayScore}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setRevealed(true);
                }}
                className="inline-flex items-center gap-1 px-2 py-1.5 min-h-[36px] text-[11px] font-medium bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 rounded-md hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t(language, 'revealScore')}</span>
              </button>
            )}
            {match.halfTimeScore && showScore && (
              <span className="font-mono tabular-nums text-[10px] sm:text-[11px] text-neutral-400 mt-0.5 whitespace-nowrap">
                {t(language, 'halfTime')} {match.halfTimeScore}
              </span>
            )}
          </div>

          {/* Away Team */}
          <div className="flex items-center justify-start gap-1.5 sm:gap-2.5 min-w-0 text-start">
            <ClubCrest code={awayTeam.code} size="sm" />
            <span className="sm:hidden text-xs font-semibold text-neutral-950 dark:text-white truncate">
              {language === 'ar' ? awayTeam.shortAr : awayTeam.shortEn}
            </span>
            <span className="hidden sm:inline text-sm md:text-base font-semibold text-neutral-950 dark:text-white truncate">
              {language === 'ar' ? awayTeam.nameAr : awayTeam.nameEn}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom utility & official broadcaster strip */}
      <div className="px-3.5 sm:px-5 py-2.5 border-t border-neutral-100 dark:border-neutral-900 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => toggleFavoriteTeam(isHomeFav ? homeTeam.id : isAwayFav ? awayTeam.id : homeTeam.id)}
            aria-label={hasFavorite ? t(language, 'followingTeam') : t(language, 'followTeam')}
            className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-md transition-colors cursor-pointer shrink-0 ${
              hasFavorite
                ? 'text-neutral-950 dark:text-white'
                : 'text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <Star
              className="w-4 h-4"
              fill={hasFavorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>

          {regionalBroadcaster && (
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => openMatchInWatchHub(match.id)}
                className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white truncate cursor-pointer min-h-[40px]"
              >
                <Tv className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {language === 'ar'
                    ? regionalBroadcaster.channelNameAr
                    : regionalBroadcaster.channelNameEn}
                </span>
              </button>

              {officialUrl && (
                <a
                  href={officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t(language, 'watchOnChannel')}
                  aria-label={`${t(language, 'watchOnChannel')} - ${
                    language === 'ar'
                      ? regionalBroadcaster.channelNameAr
                      : regionalBroadcaster.channelNameEn
                  }`}
                  className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] text-neutral-500 hover:text-neutral-950 dark:hover:text-white shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => openMatchCenter(match.id)}
          className="inline-flex items-center gap-1 text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          <span>{t(language, 'heroMatchCenter')}</span>
          <ChevronIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
