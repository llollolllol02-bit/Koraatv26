import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';
import {
  clearScopeCache,
  fetchLiveMatchDetailFromProvider,
  fetchLiveMatchesFromProvider,
  fetchLiveScorersFromProvider,
  fetchLiveStandingsFromProvider,
  resolveActiveProviderAuth,
  testFootballApiKey,
} from './server/footballProvider.ts';
import {
  clearSessionApiKey,
  getSessionApiKey,
  sanitizeApiKeyInput,
  setSessionApiKey,
  verifySameOriginCsrf,
} from './server/sessionKeyStore.ts';
import {
  LEAGUES,
  LICENSED_CHANNELS,
  MATCHES,
  SCORERS,
  STANDINGS,
  TEAMS,
} from './src/data/footballData.ts';
import type {BroadcastRegion, DateTab, LeagueId, Match, MatchStatus} from './src/types/football.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getDemoMatches(): Match[] {
  return MATCHES.map((m) => ({
    ...m,
    isDemo: true,
  }));
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '16kb'}));

  app.get('/api/health', (req, res) => {
    const auth = resolveActiveProviderAuth(getSessionApiKey(req));
    res.json({
      status: 'ok',
      connected: Boolean(auth),
      dataSource: auth ? 'live' : 'demo',
      provider: auth ? 'football-data.org' : 'demo',
      keySource: auth ? auth.source : 'none',
      season: '2026/27',
      updatedAt: new Date().toISOString(),
    });
  });

  app.post('/api/settings/api-key', async (req, res) => {
    if (!verifySameOriginCsrf(req)) {
      res.status(403).json({connected: false, errorCode: 'CSRF_REJECTED'});
      return;
    }

    const sanitizedKey = sanitizeApiKeyInput(req.body?.apiKey);
    if (!sanitizedKey) {
      res.status(400).json({connected: false, errorCode: 'INVALID_FORMAT'});
      return;
    }

    const testResult = await testFootballApiKey(sanitizedKey);
    if (!testResult.ok) {
      res.status(400).json({
        connected: false,
        errorCode: testResult.reason ?? 'UPSTREAM_ERROR',
      });
      return;
    }

    const sid = setSessionApiKey(req, res, sanitizedKey);
    clearScopeCache(`sid:${sid}`);

    res.json({
      connected: true,
      dataSource: 'live',
      provider: 'football-data.org',
      keySource: 'session',
      availableLeaguesCount: testResult.availableLeagues?.length ?? 0,
    });
  });

  app.delete('/api/settings/api-key', (req, res) => {
    if (!verifySameOriginCsrf(req)) {
      res.status(403).json({errorCode: 'CSRF_REJECTED'});
      return;
    }

    const clearedSid = clearSessionApiKey(req, res);
    if (clearedSid) {
      clearScopeCache(`sid:${clearedSid}`);
    }

    const envAuth = resolveActiveProviderAuth(null);
    res.json({
      connected: Boolean(envAuth),
      dataSource: envAuth ? 'live' : 'demo',
      provider: envAuth ? 'football-data.org' : 'demo',
      keySource: envAuth ? 'env' : 'none',
    });
  });

  app.get('/api/leagues', (req, res) => {
    const auth = resolveActiveProviderAuth(getSessionApiKey(req));
    res.json({
      leagues: LEAGUES,
      meta: {
        dataSource: auth ? 'live' : 'demo',
        provider: auth ? 'football-data.org' : 'demo',
        season: '2026/27',
        updatedAt: new Date().toISOString(),
      },
    });
  });

  app.get('/api/teams', (req, res) => {
    const leagueId = req.query.league as LeagueId | undefined;
    const allTeams = Object.values(TEAMS);
    const filtered = leagueId ? allTeams.filter((t) => t.leagueId === leagueId) : allTeams;
    res.json({teams: filtered});
  });

  app.get('/api/matches', async (req, res) => {
    const dateParam = (req.query.date as DateTab | 'all' | undefined) ?? 'all';
    const leagueParam = req.query.league as LeagueId | 'all' | undefined;
    const statusParam = req.query.status as MatchStatus | 'all' | undefined;
    const teamParam = req.query.team as string | undefined;
    const searchParam = (req.query.q as string | undefined)?.trim().toLowerCase();

    const auth = resolveActiveProviderAuth(getSessionApiKey(req));
    const liveResult = await fetchLiveMatchesFromProvider(dateParam, auth);
    const isLiveSource = Boolean(liveResult);

    let matches: Match[] = liveResult ? liveResult.matches : getDemoMatches();
    const teamsMap = liveResult ? liveResult.teams : TEAMS;

    if (!isLiveSource && dateParam !== 'all') {
      matches = matches.filter((m) => m.dateTab === dateParam);
    }
    if (leagueParam && leagueParam !== 'all') {
      matches = matches.filter((m) => m.leagueId === leagueParam);
    }
    if (statusParam && statusParam !== 'all') {
      if (statusParam === 'LIVE') {
        matches = matches.filter((m) => m.status === 'LIVE' || m.status === 'HT');
      } else {
        matches = matches.filter((m) => m.status === statusParam);
      }
    }
    if (teamParam) {
      matches = matches.filter((m) => m.homeTeamId === teamParam || m.awayTeamId === teamParam);
    }
    if (searchParam) {
      matches = matches.filter((m) => {
        const home = teamsMap[m.homeTeamId];
        const away = teamsMap[m.awayTeamId];
        const league = LEAGUES.find((l) => l.id === m.leagueId);
        const hay = [
          home?.nameAr,
          home?.nameEn,
          away?.nameAr,
          away?.nameEn,
          league?.nameAr,
          league?.nameEn,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(searchParam);
      });
    }

    const priority: Record<MatchStatus, number> = {LIVE: 0, HT: 1, UPCOMING: 2, FINISHED: 3};
    matches.sort((a, b) => {
      const pDiff = priority[a.status] - priority[b.status];
      if (pDiff !== 0) return pDiff;
      return a.kickoffTime.localeCompare(b.kickoffTime);
    });

    res.json({
      matches,
      teams: teamsMap,
      leagues: LEAGUES,
      meta: {
        dataSource: isLiveSource ? 'live' : 'demo',
        provider: isLiveSource ? 'football-data.org' : 'demo',
        season: '2026/27',
        updatedAt: new Date().toISOString(),
      },
    });
  });

  app.get('/api/matches/:id', async (req, res) => {
    const auth = resolveActiveProviderAuth(getSessionApiKey(req));
    const liveDetail = await fetchLiveMatchDetailFromProvider(req.params.id, auth);
    if (liveDetail) {
      const league = LEAGUES.find((l) => l.id === liveDetail.match.leagueId);
      res.json({
        match: liveDetail.match,
        homeTeam: liveDetail.homeTeam,
        awayTeam: liveDetail.awayTeam,
        league,
        meta: {
          dataSource: 'live',
          provider: 'football-data.org',
          season: '2026/27',
          updatedAt: new Date().toISOString(),
        },
      });
      return;
    }

    const match = getDemoMatches().find((m) => m.id === req.params.id);
    if (!match) {
      res.status(404).json({error: 'Match not found'});
      return;
    }

    const homeTeam = TEAMS[match.homeTeamId];
    const awayTeam = TEAMS[match.awayTeamId];
    const league = LEAGUES.find((l) => l.id === match.leagueId);

    res.json({
      match,
      homeTeam,
      awayTeam,
      league,
      meta: {
        dataSource: 'demo',
        provider: 'demo',
        season: '2026/27',
        updatedAt: new Date().toISOString(),
      },
    });
  });

  app.get('/api/standings/:leagueId', async (req, res) => {
    const leagueId = req.params.leagueId as LeagueId;
    const league = LEAGUES.find((l) => l.id === leagueId);
    if (!league) {
      res.status(404).json({error: 'League not found'});
      return;
    }

    const auth = resolveActiveProviderAuth(getSessionApiKey(req));
    const liveStandings = await fetchLiveStandingsFromProvider(leagueId, auth);

    res.json({
      league,
      standings: liveStandings ? liveStandings.standings : (STANDINGS[leagueId] ?? []),
      teams: liveStandings ? liveStandings.teams : TEAMS,
      meta: {
        dataSource: liveStandings ? 'live' : 'demo',
        provider: liveStandings ? 'football-data.org' : 'demo',
        season: league.season,
        updatedAt: new Date().toISOString(),
      },
    });
  });

  app.get('/api/scorers/:leagueId', async (req, res) => {
    const leagueId = req.params.leagueId as LeagueId;
    const league = LEAGUES.find((l) => l.id === leagueId);
    if (!league) {
      res.status(404).json({error: 'League not found'});
      return;
    }

    const auth = resolveActiveProviderAuth(getSessionApiKey(req));
    const liveScorers = await fetchLiveScorersFromProvider(leagueId, auth);
    const liveStandings = await fetchLiveStandingsFromProvider(leagueId, auth);

    res.json({
      league,
      scorers: liveScorers ? liveScorers.scorers : (SCORERS[leagueId] ?? []),
      standings: liveStandings ? liveStandings.standings : (STANDINGS[leagueId] ?? []),
      teams: liveScorers
        ? {...TEAMS, ...liveScorers.teams, ...(liveStandings?.teams ?? {})}
        : TEAMS,
      meta: {
        dataSource: liveScorers ? 'live' : 'demo',
        provider: liveScorers ? 'football-data.org' : 'demo',
        season: league.season,
        updatedAt: new Date().toISOString(),
      },
    });
  });

  app.get('/api/broadcasts', async (req, res) => {
    const region = req.query.region as BroadcastRegion | 'ALL' | undefined;
    const league = req.query.league as LeagueId | 'all' | undefined;

    let channels = LICENSED_CHANNELS;
    if (region && region !== 'ALL') {
      channels = channels.filter((c) => c.region === region);
    }
    if (league && league !== 'all') {
      channels = channels.filter((c) => c.leagues.includes(league));
    }

    const auth = resolveActiveProviderAuth(getSessionApiKey(req));
    const liveResult = await fetchLiveMatchesFromProvider('all', auth);
    const sourceMatches = liveResult ? liveResult.matches : getDemoMatches();
    const teamsMap = liveResult ? liveResult.teams : TEAMS;

    const matchesWithBroadcasts = sourceMatches.filter((m) =>
      league && league !== 'all' ? m.leagueId === league : true,
    );

    res.json({
      channels,
      matches: matchesWithBroadcasts,
      teams: teamsMap,
      leagues: LEAGUES,
      meta: {
        dataSource: liveResult ? 'live' : 'demo',
        provider: liveResult ? 'football-data.org' : 'demo',
        season: '2026/27',
        updatedAt: new Date().toISOString(),
      },
    });
  });

  app.get(['/api/download/android-zip', '/kora-android-project.zip'], (_req, res) => {
    const zipPath = path.resolve(__dirname, 'kora-android-project.zip');
    if (!fs.existsSync(zipPath)) {
      res.status(404).json({error: 'Android project archive not found'});
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.download(zipPath, 'kora-android-project.zip');
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: {middlewareMode: true, hmr: false, ws: false},
      appType: 'spa',
    });
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const patched = result.code.replace(
          'await wsTransport.connect(handlers);',
          'return;',
        );
        res.type('application/javascript').setHeader('Cache-Control', 'no-cache').send(patched);
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      }),
    );
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KORA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
