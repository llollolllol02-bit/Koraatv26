import {LiveMatchesView} from './components/LiveMatchesView.tsx';
import {MatchCenterView} from './components/MatchCenterView.tsx';
import {MatchdayHomeView} from './components/MatchdayHomeView.tsx';
import {Navbar} from './components/Navbar.tsx';
import {SettingsView} from './components/SettingsView.tsx';
import {StandingsView} from './components/StandingsView.tsx';
import {StatsView} from './components/StatsView.tsx';
import {WatchHubView} from './components/WatchHubView.tsx';
import {AppProvider, useApp} from './context/AppContext.tsx';
import {t} from './i18n/translations.ts';

function KoraShell() {
  const {language, route, setRoute, selectedMatchId} = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50 pb-24 md:pb-0">
      <Navbar />

      <main className="flex-1">
        {selectedMatchId ? (
          <MatchCenterView matchId={selectedMatchId} />
        ) : route === 'home' ? (
          <MatchdayHomeView mode="home" />
        ) : route === 'live' ? (
          <LiveMatchesView />
        ) : route === 'standings' ? (
          <StandingsView />
        ) : route === 'stats' ? (
          <StatsView />
        ) : route === 'watch' ? (
          <WatchHubView />
        ) : (
          <SettingsView />
        )}
      </main>

      <footer className="border-t border-neutral-200 dark:border-neutral-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400">
          <div className="space-y-1">
            <div className="font-display font-bold text-sm text-neutral-950 dark:text-white">
              KORA
            </div>
            <p>{t(language, 'guestBannerTitle')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setRoute('home')}
              className="hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              {t(language, 'navMatches')}
            </button>
            <button
              type="button"
              onClick={() => setRoute('standings')}
              className="hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              {t(language, 'navStandings')}
            </button>
            <button
              type="button"
              onClick={() => setRoute('stats')}
              className="hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              {t(language, 'navStats')}
            </button>
            <button
              type="button"
              onClick={() => setRoute('watch')}
              className="hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              {t(language, 'navWatch')}
            </button>
            <button
              type="button"
              onClick={() => setRoute('settings')}
              className="hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              {t(language, 'navSettings')}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <KoraShell />
    </AppProvider>
  );
}
