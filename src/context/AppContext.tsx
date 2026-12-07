import React, {createContext, useContext, useEffect, useState} from 'react';
import type {
  BroadcastRegion,
  DateTab,
  Language,
  LeagueId,
  PageRoute,
  ThemeMode,
} from '../types/football.ts';

interface GuestPreferences {
  language: Language;
  theme: ThemeMode;
  region: BroadcastRegion;
  favoriteTeamIds: string[];
  spoilerFree: boolean;
}

const DEFAULT_PREFERENCES: GuestPreferences = {
  language: 'ar',
  theme: 'light',
  region: 'MENA',
  favoriteTeamIds: ['rma', 'liv', 'ars'],
  spoilerFree: false,
};

const STORAGE_KEY = 'kora_guest_prefs_v1';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  region: BroadcastRegion;
  setRegion: (region: BroadcastRegion) => void;
  favoriteTeamIds: string[];
  toggleFavoriteTeam: (teamId: string) => void;
  spoilerFree: boolean;
  setSpoilerFree: (val: boolean) => void;
  resetPreferences: () => void;

  route: PageRoute;
  setRoute: (route: PageRoute) => void;
  selectedLeague: LeagueId | 'all';
  setSelectedLeague: (league: LeagueId | 'all') => void;
  standingsLeague: LeagueId;
  setStandingsLeague: (league: LeagueId) => void;
  dateTab: DateTab;
  setDateTab: (tab: DateTab) => void;
  selectedMatchId: string | null;
  setSelectedMatchId: (id: string | null) => void;
  watchMatchId: string | null;
  setWatchMatchId: (id: string | null) => void;

  openMatchCenter: (matchId: string) => void;
  openLeagueStandings: (leagueId: LeagueId) => void;
  openLeagueStats: (leagueId: LeagueId) => void;
  openMatchInWatchHub: (matchId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadStoredPreferences(): GuestPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<GuestPreferences>;
    return {
      language: parsed.language === 'en' ? 'en' : 'ar',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      region:
        parsed.region === 'UK' || parsed.region === 'EUROPE' || parsed.region === 'US'
          ? parsed.region
          : 'MENA',
      favoriteTeamIds: Array.isArray(parsed.favoriteTeamIds)
        ? parsed.favoriteTeamIds
        : DEFAULT_PREFERENCES.favoriteTeamIds,
      spoilerFree: Boolean(parsed.spoilerFree),
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function AppProvider({children}: {children: React.ReactNode}) {
  const [prefs, setPrefs] = useState<GuestPreferences>(loadStoredPreferences);
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedLeague, setSelectedLeague] = useState<LeagueId | 'all'>('all');
  const [standingsLeague, setStandingsLeague] = useState<LeagueId>('epl');
  const [dateTab, setDateTab] = useState<DateTab>('today');
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [watchMatchId, setWatchMatchId] = useState<string | null>('m-ars-liv');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }

    const html = document.documentElement;
    html.lang = prefs.language;
    html.dir = prefs.language === 'ar' ? 'rtl' : 'ltr';
    if (prefs.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [prefs]);

  const setLanguage = (language: Language) => setPrefs((p) => ({...p, language}));
  const setTheme = (theme: ThemeMode) => setPrefs((p) => ({...p, theme}));
  const setRegion = (region: BroadcastRegion) => setPrefs((p) => ({...p, region}));
  const setSpoilerFree = (spoilerFree: boolean) => setPrefs((p) => ({...p, spoilerFree}));

  const toggleFavoriteTeam = (teamId: string) => {
    setPrefs((p) => {
      const exists = p.favoriteTeamIds.includes(teamId);
      return {
        ...p,
        favoriteTeamIds: exists
          ? p.favoriteTeamIds.filter((id) => id !== teamId)
          : [...p.favoriteTeamIds, teamId],
      };
    });
  };

  const resetPreferences = () => {
    setPrefs(DEFAULT_PREFERENCES);
  };

  const openMatchCenter = (matchId: string) => {
    setSelectedMatchId(matchId);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const openLeagueStandings = (leagueId: LeagueId) => {
    setSelectedMatchId(null);
    setStandingsLeague(leagueId);
    setRoute('standings');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const openLeagueStats = (leagueId: LeagueId) => {
    setSelectedMatchId(null);
    setStandingsLeague(leagueId);
    setRoute('stats');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const openMatchInWatchHub = (matchId: string) => {
    setSelectedMatchId(null);
    setWatchMatchId(matchId);
    setRoute('watch');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <AppContext.Provider
      value={{
        language: prefs.language,
        setLanguage,
        theme: prefs.theme,
        setTheme,
        region: prefs.region,
        setRegion,
        favoriteTeamIds: prefs.favoriteTeamIds,
        toggleFavoriteTeam,
        spoilerFree: prefs.spoilerFree,
        setSpoilerFree,
        resetPreferences,
        route,
        setRoute: (r) => {
          setSelectedMatchId(null);
          setRoute(r);
          window.scrollTo({top: 0, behavior: 'smooth'});
        },
        selectedLeague,
        setSelectedLeague,
        standingsLeague,
        setStandingsLeague,
        dateTab,
        setDateTab,
        selectedMatchId,
        setSelectedMatchId,
        watchMatchId,
        setWatchMatchId,
        openMatchCenter,
        openLeagueStandings,
        openLeagueStats,
        openMatchInWatchHub,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
