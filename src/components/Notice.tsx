import { useTranslation } from 'react-i18next';

export function Notice() {
  const { t } = useTranslation();
  return (
    <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-900 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200">
      <div className="flex gap-3">
        <svg className="mt-0.5 h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div className="space-y-2">
          <p className="text-sm font-medium">
            {t('pick_source_hint')}
          </p>
          <p className="text-xs opacity-90">
            {t('privacy_note', {
              defaultValue:
                'All processing happens locally in your browser. Nothing is uploaded.',
            })}
          </p>
        </div>
      </div>
    </div>
  );
}


