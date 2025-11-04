import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const supported = ['en', 'zh', 'ja', 'ko'] as const;
type Lang = typeof supported[number];

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const [lang, setLang] = useState<Lang>((i18n.language as Lang) || 'en');

  useEffect(() => {
    setLang((i18n.language as Lang) || 'en');
  }, [i18n.language]);

  return (
    <select
      className="cursor-pointer rounded-full border border-gray-300 bg-transparent px-3 py-1.5 text-sm transition-colors hover:bg-gray-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:hover:bg-gray-700"
      value={lang}
      onChange={(e) => {
        const next = e.target.value as Lang;
        i18n.changeLanguage(next);
        localStorage.setItem('lang', next);
        setLang(next);
      }}
      aria-label={t('language')}
    >
      <option value="en">English</option>
      <option value="zh">中文</option>
      <option value="ja">日本語</option>
      <option value="ko">한국어</option>
    </select>
  );
}


