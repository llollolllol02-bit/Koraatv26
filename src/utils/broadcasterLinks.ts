import type {Language} from '../types/football.ts';

export function isOfficialUrlAvailable(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function resolveOfficialBroadcasterUrl(url: string | undefined, language: Language): string | null {
  if (!isOfficialUrlAvailable(url)) return null;
  if (url === 'https://www.bein.com') {
    return language === 'ar'
      ? 'https://www.beinsports.com/ar-mena/'
      : 'https://www.beinsports.com/en-mena/';
  }
  return url;
}
