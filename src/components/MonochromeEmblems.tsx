import type {LeagueId} from '../types/football.ts';

export function ClubCrest({
  code,
  size = 'md',
  inverted = false,
}: {
  code: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  inverted?: boolean;
}) {
  const dims =
    size === 'xs'
      ? 'w-5 h-5 text-[8px]'
      : size === 'sm'
        ? 'w-7 h-7 text-[9px]'
        : size === 'lg'
          ? 'w-12 h-12 text-xs'
          : 'w-9 h-9 text-[10px]';

  // Deterministic geometric pattern seed from club code
  const hash = code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const variant = hash % 4;

  const boxClass = inverted
    ? 'bg-white text-neutral-950 border-white/20'
    : 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border-neutral-200 dark:border-neutral-800';

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 rounded-lg border font-mono font-semibold tracking-tight select-none overflow-hidden ${dims} ${boxClass}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
        fill="none"
      >
        {variant === 0 && (
          <>
            <line x1="0" y1="18" x2="36" y2="18" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="18" cy="18" r="11" stroke="currentColor" strokeWidth="1.5" />
          </>
        )}
        {variant === 1 && (
          <>
            <line x1="18" y1="0" x2="18" y2="36" stroke="currentColor" strokeWidth="1.5" />
            <rect x="6" y="6" width="24" height="24" stroke="currentColor" strokeWidth="1.2" />
          </>
        )}
        {variant === 2 && (
          <>
            <line x1="0" y1="36" x2="36" y2="0" stroke="currentColor" strokeWidth="1.5" />
            <line x1="0" y1="0" x2="36" y2="36" stroke="currentColor" strokeWidth="1.5" />
          </>
        )}
        {variant === 3 && (
          <>
            <polygon points="18,4 32,28 4,28" stroke="currentColor" strokeWidth="1.5" />
          </>
        )}
      </svg>
      <span className="relative z-10 leading-none">{code}</span>
    </span>
  );
}

export function LeagueEmblem({leagueId, className = 'w-4 h-4'}: {leagueId: LeagueId; className?: string}) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      {leagueId === 'ucl' && (
        <>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 6l1.7 3.8L18 10.3l-3.2 2.8.9 4.1L12 15l-3.7 2.2.9-4.1L6 10.3l4.3-.5L12 6z" stroke="currentColor" strokeWidth="1.3" />
        </>
      )}
      {leagueId === 'uel' && (
        <>
          <path d="M6 5h12v6a6 6 0 0 1-12 0V5z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9 20h6M12 17v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {leagueId === 'epl' && (
        <>
          <path d="M4 18h16l-1.5-9-4 3-2.5-5-2.5 5-4-3L4 18z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </>
      )}
      {leagueId === 'laliga' && (
        <>
          <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9 8v8h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {leagueId === 'seriea' && (
        <>
          <polygon points="12,3 20,8 17,20 7,20 4,8" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {leagueId === 'bundesliga' && (
        <>
          <rect x="4" y="4" width="16" height="16" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.6" />
        </>
      )}
      {leagueId === 'ligue1' && (
        <>
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 7v10M8.5 10.5L12 7l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
