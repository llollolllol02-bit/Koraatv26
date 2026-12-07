import crypto from 'crypto';
import type {Request, Response} from 'express';

const COOKIE_NAME = 'kora_api_sid';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_SESSIONS = 500;

interface SessionKeyEntry {
  apiKey: string;
  updatedAt: number;
  expiresAt: number;
}

const sessionStore = new Map<string, SessionKeyEntry>();

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [sid, entry] of sessionStore.entries()) {
    if (entry.expiresAt <= now) {
      sessionStore.delete(sid);
    }
  }
  while (sessionStore.size > MAX_SESSIONS) {
    const oldestKey = sessionStore.keys().next().value;
    if (!oldestKey) break;
    sessionStore.delete(oldestKey);
  }
}

export function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

export function getSessionIdFromRequest(req: Request): string | null {
  const cookies = parseCookies(req);
  const sid = cookies[COOKIE_NAME];
  if (!sid || !/^[a-f0-9]{64}$/.test(sid)) return null;
  return sid;
}

export function getSessionApiKey(req: Request): {apiKey: string; sessionId: string} | null {
  pruneExpiredSessions();
  const sid = getSessionIdFromRequest(req);
  if (!sid) return null;
  const entry = sessionStore.get(sid);
  if (!entry || entry.expiresAt <= Date.now()) {
    if (entry) sessionStore.delete(sid);
    return null;
  }
  return {apiKey: entry.apiKey, sessionId: sid};
}

function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') {
    return true;
  }
  return false;
}

export function setSessionApiKey(req: Request, res: Response, apiKey: string): string {
  pruneExpiredSessions();
  const existingSid = getSessionIdFromRequest(req);
  const sid = existingSid ?? crypto.randomBytes(32).toString('hex');

  sessionStore.set(sid, {
    apiKey,
    updatedAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS,
  });

  const secureFlags = isHttpsRequest(req)
    ? 'HttpOnly; Secure; SameSite=None; Partitioned'
    : 'HttpOnly; SameSite=Lax';

  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(sid)}; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}; ${secureFlags}`,
  );
  return sid;
}

export function clearSessionApiKey(req: Request, res: Response): string | null {
  const sid = getSessionIdFromRequest(req);
  if (sid) {
    sessionStore.delete(sid);
  }
  const secureFlags = isHttpsRequest(req)
    ? 'HttpOnly; Secure; SameSite=None; Partitioned'
    : 'HttpOnly; SameSite=Lax';

  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; Max-Age=0; ${secureFlags}`,
  );
  return sid;
}

export function verifySameOriginCsrf(req: Request): boolean {
  const customHeader = req.headers['x-requested-with'];
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return customHeader === 'XMLHttpRequest' || Boolean(origin && host);
}

export function sanitizeApiKeyInput(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.length < 8 || trimmed.length > 256) return null;
  // Reject control characters, whitespace, or CR/LF header injection
  if (!/^[A-Za-z0-9_\-.]+$/.test(trimmed)) return null;
  return trimmed;
}
