import { useTranslation } from 'react-i18next';

type Props = {
  status: 'idle' | 'recording' | 'paused';
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
};

export function Controls({ status, onStart, onPause, onResume, onStop }: Props) {
  const { t } = useTranslation();
  
  return (
    <div className="flex flex-wrap items-center gap-3">
      {status === 'idle' && (
        <button 
          className="rounded-full bg-blue-500 px-8 py-3 font-semibold text-white transition-colors hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700" 
          onClick={onStart}
        >
          {t('start')}
        </button>
      )}
      {status === 'recording' && (
        <>
          <button 
            className="rounded-full border border-gray-300 bg-white px-6 py-2 font-medium text-gray-900 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700" 
            onClick={onPause}
          >
            {t('pause')}
          </button>
          <button 
            className="rounded-full bg-red-500 px-6 py-2 font-medium text-white transition-colors hover:bg-red-600" 
            onClick={onStop}
          >
            {t('stop')}
          </button>
        </>
      )}
      {status === 'paused' && (
        <>
          <button 
            className="rounded-full bg-blue-500 px-6 py-2 font-medium text-white transition-colors hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700" 
            onClick={onResume}
          >
            {t('resume')}
          </button>
          <button 
            className="rounded-full bg-red-500 px-6 py-2 font-medium text-white transition-colors hover:bg-red-600" 
            onClick={onStop}
          >
            {t('stop')}
          </button>
        </>
      )}
    </div>
  );
}


