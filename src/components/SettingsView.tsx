import {Check, CheckCircle2, CircleOff, KeyRound, RotateCcw} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {useApp} from '../context/AppContext.tsx';
import {TEAMS} from '../data/footballData.ts';
import {t} from '../i18n/translations.ts';
import type {BroadcastRegion} from '../types/football.ts';
import {ClubCrest} from './MonochromeEmblems.tsx';
import {PWAInstallSection} from './PWAInstallCard.tsx';

interface HealthStatus {
  connected: boolean;
  dataSource: 'live' | 'demo';
  keySource: 'env' | 'session' | 'none';
}

export function SettingsView() {
  const {
    language,
    setLanguage,
    theme,
    setTheme,
    region,
    setRegion,
    spoilerFree,
    setSpoilerFree,
    favoriteTeamIds,
    toggleFavoriteTeam,
    resetPreferences,
  } = useApp();

  const [resetToast, setResetToast] = useState(false);

  const featuredClubs = [
    'ars',
    'liv',
    'mci',
    'che',
    'rma',
    'bar',
    'atm',
    'int',
    'acm',
    'juv',
    'nap',
    'bay',
    'lev',
    'bvb',
    'psg',
    'mar',
  ];

  const regions: {id: BroadcastRegion; label: string}[] = [
    {id: 'MENA', label: t(language, 'regionMENA')},
    {id: 'UK', label: t(language, 'regionUK')},
    {id: 'EUROPE', label: t(language, 'regionEUROPE')},
    {id: 'US', label: t(language, 'regionUS')},
  ];

  const [apiHealth, setApiHealth] = useState<HealthStatus>({
    connected: false,
    dataSource: 'demo',
    keySource: 'none',
  });
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [testingKey, setTestingKey] = useState(false);
  const [apiFeedback, setApiFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const loadHealth = () => {
    fetch('/api/health', {credentials: 'same-origin'})
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!json) return;
        setApiHealth({
          connected: Boolean(json.connected),
          dataSource: json.dataSource === 'live' ? 'live' : 'demo',
          keySource:
            json.keySource === 'env' || json.keySource === 'session'
              ? json.keySource
              : 'none',
        });
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const handleSaveAndTestKey = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      setApiFeedback({type: 'error', message: t(language, 'apiKeyErrFormat')});
      return;
    }

    setTestingKey(true);
    setApiFeedback(null);

    try {
      const res = await fetch('/api/settings/api-key', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({apiKey: trimmed}),
      });
      const json = (await res.json()) as {
        connected?: boolean;
        keySource?: 'env' | 'session' | 'none';
        errorCode?: string;
      };

      if (res.ok && json.connected) {
        // Clear key from client memory immediately once stored on server session
        setApiKeyInput('');
        setApiHealth({
          connected: true,
          dataSource: 'live',
          keySource: json.keySource ?? 'session',
        });
        setApiFeedback({type: 'success', message: t(language, 'apiKeySuccessMsg')});
      } else {
        const msg =
          json.errorCode === 'INVALID_FORMAT'
            ? t(language, 'apiKeyErrFormat')
            : json.errorCode === 'INVALID_KEY'
              ? t(language, 'apiKeyErrInvalid')
              : json.errorCode === 'RATE_LIMITED'
                ? t(language, 'apiKeyErrRateLimit')
                : t(language, 'apiKeyErrUpstream');
        setApiFeedback({type: 'error', message: msg});
      }
    } catch {
      setApiFeedback({type: 'error', message: t(language, 'apiKeyErrUpstream')});
    } finally {
      setTestingKey(false);
    }
  };

  const handleDisconnectKey = async () => {
    setTestingKey(true);
    setApiFeedback(null);
    try {
      const res = await fetch('/api/settings/api-key', {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      const json = (await res.json()) as {
        connected?: boolean;
        dataSource?: 'live' | 'demo';
        keySource?: 'env' | 'session' | 'none';
      };
      setApiHealth({
        connected: Boolean(json.connected),
        dataSource: json.dataSource === 'live' ? 'live' : 'demo',
        keySource: json.keySource ?? 'none',
      });
      setApiFeedback({type: 'success', message: t(language, 'apiKeyDisconnectedMsg')});
    } catch {
      setApiFeedback({type: 'error', message: t(language, 'apiKeyErrUpstream')});
    } finally {
      setTestingKey(false);
    }
  };

  const handleReset = () => {
    resetPreferences();
    setResetToast(true);
    setTimeout(() => setResetToast(false), 2500);
  };

  return (
    <section className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      <div className="space-y-1">
        <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          {t(language, 'guestModeActive')}
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
          {t(language, 'settingsTitle')}
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          {t(language, 'settingsSubtitle')}
        </p>
      </div>

      {/* Settings Stack */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl bg-white dark:bg-neutral-950 divide-y divide-neutral-200 dark:divide-neutral-800">
        {/* Language Switch (Arabic / English) */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              {t(language, 'languageSection')}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
              {t(language, 'languageDesc')}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-xl self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setLanguage('ar')}
              className={`min-h-[40px] px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer transition-colors whitespace-nowrap ${
                language === 'ar'
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`min-h-[40px] px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer transition-colors whitespace-nowrap ${
                language === 'en'
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Monochrome Theme Mode */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              {t(language, 'themeSection')}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
              {t(language, 'themeDesc')}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-xl self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`min-h-[40px] px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer transition-colors whitespace-nowrap ${
                theme === 'light'
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {t(language, 'themeLight')}
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`min-h-[40px] px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer transition-colors whitespace-nowrap ${
                theme === 'dark'
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {t(language, 'themeDark')}
            </button>
          </div>
        </div>

        {/* Broadcast Region */}
        <div className="p-4 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              {t(language, 'regionSection')}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
              {t(language, 'regionDesc')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {regions.map((r) => {
              const active = region === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegion(r.id)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-start flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                      : 'bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
                  }`}
                >
                  <span className="truncate">{r.label}</span>
                  {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Spoiler-Free Toggle (LTR track for Android RTL safety) */}
        <div className="p-4 sm:p-6 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              {t(language, 'spoilerSection')}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
              {t(language, 'spoilerDesc')}
            </p>
          </div>

          <button
            type="button"
            dir="ltr"
            role="switch"
            aria-checked={spoilerFree}
            onClick={() => setSpoilerFree(!spoilerFree)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
              spoilerFree
                ? 'bg-neutral-950 dark:bg-white'
                : 'bg-neutral-200 dark:bg-neutral-800'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full shadow-xs transition duration-200 ${
                spoilerFree
                  ? 'translate-x-5 bg-white dark:bg-neutral-950'
                  : 'translate-x-0 bg-white dark:bg-neutral-300'
              }`}
            />
          </button>
        </div>

        {/* Favorite Clubs (Local Guest Mode) */}
        <div className="p-4 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              {t(language, 'favoritesSection')}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
              {t(language, 'favoritesDesc')}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {featuredClubs.map((clubId) => {
              const club = TEAMS[clubId];
              if (!club) return null;
              const active = favoriteTeamIds.includes(clubId);
              return (
                <button
                  key={clubId}
                  type="button"
                  onClick={() => toggleFavoriteTeam(clubId)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border flex items-center gap-2 text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                      : 'bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
                  }`}
                >
                  <ClubCrest code={club.code} size="xs" inverted={active} />
                  <span className="truncate">
                    {language === 'ar' ? club.shortAr : club.shortEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Real Football API Source Configuration (Server-Side Isolated Session) */}
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                {t(language, 'apiStatusSection')}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                {apiHealth.connected
                  ? apiHealth.keySource === 'env'
                    ? t(language, 'apiStatusConnectedEnv')
                    : t(language, 'apiStatusConnected')
                  : t(language, 'apiStatusDemo')}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-neutral-950 dark:text-white shrink-0">
              {apiHealth.connected ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'apiStatusLabelConnected')}</span>
                </>
              ) : (
                <>
                  <CircleOff className="w-4 h-4 text-neutral-500 shrink-0" aria-hidden="true" />
                  <span className="text-neutral-600 dark:text-neutral-400">
                    {t(language, 'apiStatusLabelDisconnected')}
                  </span>
                </>
              )}
            </div>
          </div>

          <form onSubmit={handleSaveAndTestKey} className="space-y-3">
            <label
              htmlFor="football-api-key-input"
              className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 font-mono"
            >
              {t(language, 'apiKeyInputLabel')}
            </label>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <KeyRound
                  className="w-4 h-4 text-neutral-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="football-api-key-input"
                  type="password"
                  dir="ltr"
                  autoComplete="off"
                  spellCheck={false}
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder={t(language, 'apiKeyPlaceholder')}
                  className="w-full min-h-[44px] ps-9 pe-3 py-2 text-sm font-mono bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-950 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:border-neutral-950 dark:focus:border-white"
                />
              </div>

              <button
                type="submit"
                disabled={testingKey}
                className="min-h-[44px] px-4 py-2 bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-60"
              >
                {testingKey
                  ? t(language, 'apiKeyTestingBtn')
                  : t(language, 'apiKeySaveTestBtn')}
              </button>
            </div>

            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {t(language, 'apiKeyPrivacyNote')}
            </p>
          </form>

          {apiFeedback && (
            <p
              role="status"
              className={`text-xs sm:text-sm font-medium ${
                apiFeedback.type === 'success'
                  ? 'text-neutral-950 dark:text-white'
                  : 'text-red-700 dark:text-red-400'
              }`}
            >
              {apiFeedback.message}
            </p>
          )}

          {apiHealth.connected && apiHealth.keySource === 'session' && (
            <button
              type="button"
              disabled={testingKey}
              onClick={handleDisconnectKey}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-semibold text-neutral-950 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <span>{t(language, 'apiKeyDisconnectBtn')}</span>
            </button>
          )}
        </div>

        {/* Android PWA Installation */}
        <PWAInstallSection />

        {/* Reset Guest Preferences */}
        <div className="p-4 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-neutral-500 dark:text-neutral-400">
            {t(language, 'guestBannerDesc')}
          </div>

          <div className="flex items-center gap-3">
            {resetToast && (
              <span className="text-xs font-semibold text-neutral-950 dark:text-white">
                {t(language, 'resetDone')}
              </span>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-semibold text-neutral-950 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t(language, 'resetGuestData')}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
