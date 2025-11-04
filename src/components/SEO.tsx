import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export function SEO() {
  const { i18n } = useTranslation();

  useEffect(() => {
    // Update HTML lang attribute
    document.documentElement.lang = i18n.language;

    // Update meta tags based on language
    const metaDescriptions: Record<string, string> = {
      en: 'Free online screen recorder with no download required. Record browser tabs, application windows, or entire screen with audio. Privacy-focused, all processing happens locally in your browser.',
      zh: '免费在线录屏工具，无需下载。可录制浏览器标签页、应用窗口或整个屏幕，支持音频。注重隐私，所有处理均在浏览器本地完成。',
      ja: '無料のオンライン画面録画ツール、ダウンロード不要。ブラウザのタブ、アプリケーションウィンドウ、または画面全体を音声付きで録画できます。プライバシー重視。',
      ko: '무료 온라인 화면 녹화 도구, 다운로드 불필요. 브라우저 탭, 애플리케이션 창 또는 전체 화면을 오디오와 함께 녹화할 수 있습니다. 개인 정보 보호 중심.',
    };

    const metaTitles: Record<string, string> = {
      en: 'ScreenFlow - Free Online Screen Recorder | Record Browser Tab, Window & Screen',
      zh: 'ScreenFlow - 免费在线录屏工具 | 录制浏览器标签、窗口和屏幕',
      ja: 'ScreenFlow - 無料オンライン画面録画ツール | ブラウザタブ、ウィンドウ、画面を録画',
      ko: 'ScreenFlow - 무료 온라인 화면 녹화 도구 | 브라우저 탭, 창 및 화면 녹화',
    };

    const lang = i18n.language as 'en' | 'zh' | 'ja' | 'ko';
    
    // Update title
    document.title = metaTitles[lang] || metaTitles.en;

    // Update description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', metaDescriptions[lang] || metaDescriptions.en);

    // Update Open Graph locale
    let ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) {
      const localeMap: Record<string, string> = {
        en: 'en_US',
        zh: 'zh_CN',
        ja: 'ja_JP',
        ko: 'ko_KR',
      };
      ogLocale.setAttribute('content', localeMap[lang] || 'en_US');
    }
  }, [i18n.language]);

  return null;
}

