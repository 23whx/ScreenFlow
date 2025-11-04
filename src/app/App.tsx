import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { ThemeToggle } from '../components/ThemeToggle';
import { Controls } from '../components/Controls';
import { TimerInput } from '../components/TimerInput';
import { Notice } from '../components/Notice';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { useRecorderStore } from '../features/recorder/createRecorderStore';
import { useCountdown } from '../hooks/useCountdown';
import { formatDurationMs } from '../utils/format';

export function App() {
  const { t } = useTranslation();
  const {
    status,
    withMic,
    withSystemAudio,
    timeLimitMs,
    scheduledStopAt,
    setWithMic,
    setWithSystemAudio,
    setTimeLimitMs,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
  } = useRecorderStore();

  const remaining = useCountdown(scheduledStopAt ?? null);
  const [fps, setFps] = useState<number>(30);
  const [bitrate, setBitrate] = useState<number>(5_000_000);

  useEffect(() => {
    document.title = t('app_title');
  }, [t]);

  return (
    <>
      <SEO />
      <div className="flex min-h-screen flex-col">
        <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
        {/* Header */}
        <header className="mb-8 flex items-center justify-between border-b border-gray-200 pb-4 dark:border-gray-700">
          <h1 className="text-2xl font-bold">{t('app_title')}</h1>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>

        {/* Main content */}
        <div className="space-y-6">
          {/* Controls section */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-6">
              <Controls
                status={status}
                onStart={() => startRecording({ fps, videoBitsPerSecond: bitrate })}
                onPause={pauseRecording}
                onResume={resumeRecording}
                onStop={stopRecording}
              />
            </div>

            {/* Status indicator */}
            {status !== 'idle' && (
              <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 dark:bg-red-900/20">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500"></span>
                </span>
                <span className="text-sm font-medium text-red-900 dark:text-red-200">
                  {status === 'recording' ? t('recording') : t('paused')}
                </span>
                {scheduledStopAt && (
                  <span className="ml-auto text-sm text-red-700 dark:text-red-300">
                    {formatDurationMs(Math.max(0, remaining))}
                  </span>
                )}
              </div>
            )}

            {/* Settings */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 px-4 py-2 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700">
                  <input
                    type="checkbox"
                    checked={withMic}
                    onChange={(e) => setWithMic(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span className="text-sm font-medium">{t('mic')}</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 px-4 py-2 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700">
                  <input
                    type="checkbox"
                    checked={withSystemAudio}
                    onChange={(e) => setWithSystemAudio(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span className="text-sm font-medium">{t('system_audio')}</span>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400">FPS</label>
                  <input
                    type="number"
                    className="rounded-lg border border-gray-200 bg-transparent px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600"
                    min={5}
                    max={60}
                    value={fps}
                    onChange={(e) => setFps(Number(e.target.value) || 30)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Bitrate</label>
                  <input
                    type="number"
                    className="rounded-lg border border-gray-200 bg-transparent px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600"
                    min={500_000}
                    step={100_000}
                    value={bitrate}
                    onChange={(e) => setBitrate(Number(e.target.value) || 5_000_000)}
                  />
                </div>
              </div>

              <TimerInput valueMs={timeLimitMs} onChange={setTimeLimitMs} />
            </div>
          </section>

          {/* Notice */}
          <Notice />
        </div>
      </div>

        {/* Footer */}
        <Footer />
      </div>
    </>
  );
}


