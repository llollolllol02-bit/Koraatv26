import {Check, CheckCircle2, Copy, Download, FolderArchive, Smartphone} from 'lucide-react';
import {useState} from 'react';
import {useApp} from '../context/AppContext.tsx';
import {usePWAInstall} from '../hooks/usePWAInstall.ts';
import {t} from '../i18n/translations.ts';

export function PWAInstallSection() {
  const {language} = useApp();
  const {canPromptInstall, isInstalled, triggerInstall} = usePWAInstall();
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [zipStatus, setZipStatus] = useState<'idle' | 'ready' | 'failed'>('idle');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const directDownloadUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/download/android-zip`
      : '/api/download/android-zip';

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    setZipStatus('idle');
    try {
      const response = await fetch('/api/download/android-zip', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error('Download failed');
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = 'kora-android-project.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      setZipStatus('ready');
    } catch {
      setZipStatus('failed');
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleCopyDownloadUrl = async () => {
    try {
      await navigator.clipboard.writeText(directDownloadUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      setZipStatus('failed');
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-neutral-950 dark:text-white shrink-0" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              {t(language, 'installAppTitle')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
            {t(language, 'installAppDesc')}
          </p>
          {!canPromptInstall && !isInstalled && (
            <p className="text-xs text-neutral-500 dark:text-neutral-400 pt-1">
              {t(language, 'installAppManualHint')}
            </p>
          )}
        </div>

        {isInstalled ? (
          <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-neutral-950 dark:text-white shrink-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(language, 'installAppInstalled')}</span>
          </div>
        ) : canPromptInstall ? (
          <button
            type="button"
            onClick={triggerInstall}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(language, 'installAppBtn')}</span>
          </button>
        ) : null}
      </div>

      <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {t(language, 'downloadAndroidZipDesc')}
          </p>
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloadingZip}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-semibold text-neutral-950 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-60"
          >
            <FolderArchive className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {downloadingZip
                ? t(language, 'downloadAndroidZipLoading')
                : t(language, 'downloadAndroidZipBtn')}
            </span>
          </button>
        </div>

        {zipStatus !== 'idle' && (
          <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-2">
            <p className="text-xs text-neutral-700 dark:text-neutral-300">
              {zipStatus === 'ready'
                ? t(language, 'downloadAndroidZipReady')
                : t(language, 'downloadAndroidZipFailed')}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <code
                dir="ltr"
                className="flex-1 min-w-0 truncate text-[11px] font-mono px-2.5 py-1.5 rounded bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200"
              >
                {directDownloadUrl}
              </code>
              <button
                type="button"
                onClick={handleCopyDownloadUrl}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(language, 'downloadAndroidZipCopied')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(language, 'downloadAndroidZipCopyUrl')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
