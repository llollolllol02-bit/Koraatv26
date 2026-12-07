import {BarChart3, CalendarDays, Radio, Settings, Trophy, Tv} from 'lucide-react';
import {useApp} from '../context/AppContext.tsx';
import {t} from '../i18n/translations.ts';
import type {PageRoute} from '../types/football.ts';

export function Navbar() {
  const {language, route, setRoute} = useApp();

  const desktopLinks: {id: PageRoute; label: string}[] = [
    {id: 'home', label: t(language, 'navMatches')},
    {id: 'live', label: t(language, 'navLive')},
    {id: 'standings', label: t(language, 'navStandings')},
    {id: 'stats', label: t(language, 'navStats')},
    {id: 'settings', label: t(language, 'navSettings')},
  ];

  const mobileTabs: {id: PageRoute; label: string; icon: typeof CalendarDays}[] = [
    {id: 'home', label: t(language, 'mobileNavMatches'), icon: CalendarDays},
    {id: 'live', label: t(language, 'mobileNavLive'), icon: Radio},
    {id: 'standings', label: t(language, 'mobileNavStandings'), icon: Trophy},
    {id: 'watch', label: t(language, 'mobileNavWatch'), icon: Tv},
    {id: 'settings', label: t(language, 'mobileNavSettings'), icon: Settings},
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3 md:gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => setRoute('home')}
            className="font-display text-xl md:text-2xl font-extrabold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 dark:focus-visible:outline-white"
          >
            {t(language, 'brand')}
          </button>

          {/* Zone 2: Concise single-line desktop nav links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium"
          >
            {desktopLinks.map((link) => {
              const active = route === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => setRoute(link.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 ${
                    active
                      ? 'text-neutral-950 dark:text-white font-semibold'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-neutral-950 dark:bg-white"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setRoute('watch')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                route === 'watch'
                  ? 'bg-neutral-800 text-white dark:bg-neutral-200 dark:text-neutral-950'
                  : 'bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200'
              }`}
            >
              <Tv className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t(language, 'watchNowCta')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Thumb-Zone Navigation (Android-safe spacing & non-clipped labels) */}
      <nav
        aria-label="Mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 min-h-[60px]">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = route === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoute(tab.id)}
                className={`min-h-[48px] px-1 py-1.5 flex flex-col items-center justify-center gap-1 text-[10px] leading-none font-medium cursor-pointer transition-colors ${
                  active
                    ? 'text-neutral-950 dark:text-white font-semibold'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

export function MobileStatsShortcutBar() {
  const {language, route, setRoute} = useApp();
  if (route !== 'standings' && route !== 'stats') return null;

  return (
    <div className="md:hidden flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-xl mb-4">
      <button
        type="button"
        onClick={() => setRoute('standings')}
        className={`flex-1 min-h-[42px] px-2 flex items-center justify-center gap-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
          route === 'standings'
            ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-xs'
            : 'text-neutral-600 dark:text-neutral-400'
        }`}
      >
        <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{t(language, 'navStandings')}</span>
      </button>
      <button
        type="button"
        onClick={() => setRoute('stats')}
        className={`flex-1 min-h-[42px] px-2 flex items-center justify-center gap-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
          route === 'stats'
            ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-xs'
            : 'text-neutral-600 dark:text-neutral-400'
        }`}
      >
        <BarChart3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{t(language, 'navStats')}</span>
      </button>
    </div>
  );
}
