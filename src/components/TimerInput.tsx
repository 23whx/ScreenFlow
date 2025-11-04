import { useTranslation } from 'react-i18next';

type Props = {
  valueMs: number | null;
  onChange: (ms: number | null) => void;
};

export function TimerInput({ valueMs, onChange }: Props) {
  const { t } = useTranslation();
  const minutes = valueMs ? Math.round(valueMs / 60000) : 0;

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
        {t('duration_limit')}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="number"
          className="flex-1 rounded-lg border border-gray-200 bg-transparent px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600"
          min={0}
          value={minutes}
          onChange={(e) => {
            const m = Number(e.target.value) || 0;
            onChange(m > 0 ? m * 60000 : null);
          }}
          placeholder="0"
        />
        <span className="text-sm text-gray-600 dark:text-gray-300">{t('minutes')}</span>
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400">
        {t('timer_hint')}
      </span>
    </div>
  );
}


