import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { detectCountryCode } from '../../utils/geo';
import { countryToLang } from './language';

const resources = {
  en: {
    translation: {
      app_title: 'ScreenFlow',
      start: 'Start Recording',
      stop: 'Stop',
      pause: 'Pause',
      resume: 'Resume',
      paused: 'Paused',
      mic: 'Microphone',
      system_audio: 'System Audio',
      duration_limit: 'Duration Limit',
      minutes: 'min',
      theme: 'Theme',
      language: 'Language',
      light: 'Light',
      dark: 'Dark',
      recording: 'Recording',
      pick_source_hint: 'Pick a tab, window, or screen in the browser prompt.',
      privacy_note: 'All processing happens locally in your browser. Nothing is uploaded.',
      timer_hint: '0 = no limit'
    },
  },
  zh: {
    translation: {
      app_title: 'ScreenFlow',
      start: '开始录制',
      stop: '停止',
      pause: '暂停',
      resume: '继续',
      paused: '已暂停',
      mic: '麦克风',
      system_audio: '系统音频',
      duration_limit: '时长限制',
      minutes: '分钟',
      theme: '主题',
      language: '语言',
      light: '明亮',
      dark: '黑暗',
      recording: '录制中',
      pick_source_hint: '在浏览器弹窗中选择标签页、窗口或屏幕。',
      privacy_note: '所有处理均在浏览器本地完成，不会上传数据。',
      timer_hint: '0 为默认不限制'
    },
  },
  ja: {
    translation: {
      app_title: 'ScreenFlow',
      start: '録画開始',
      stop: '停止',
      pause: '一時停止',
      resume: '再開',
      paused: '一時停止中',
      mic: 'マイク',
      system_audio: 'システム音声',
      duration_limit: '録画時間',
      minutes: '分',
      theme: 'テーマ',
      language: '言語',
      light: 'ライト',
      dark: 'ダーク',
      recording: '録画中',
      pick_source_hint: 'ブラウザのプロンプトでタブ/ウィンドウ/画面を選択してください。',
      privacy_note: '処理はすべてローカルで行われます。アップロードはありません。',
      timer_hint: '0 = 制限なし'
    },
  },
  ko: {
    translation: {
      app_title: 'ScreenFlow',
      start: '녹화 시작',
      stop: '정지',
      pause: '일시 중지',
      resume: '재개',
      paused: '일시 중지됨',
      mic: '마이크',
      system_audio: '시스템 오디오',
      duration_limit: '녹화 시간',
      minutes: '분',
      theme: '테마',
      language: '언어',
      light: '라이트',
      dark: '다크',
      recording: '녹화 중',
      pick_source_hint: '브라우저 프롬프트에서 탭/창/화면을 선택하세요.',
      privacy_note: '모든 처리는 브라우저에서 로컬로 수행됩니다. 업로드하지 않습니다.',
      timer_hint: '0 = 무제한'
    },
  },
};

void i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });

// Auto language selection on first load
(async () => {
  const saved = localStorage.getItem('lang');
  if (saved) {
    await i18n.changeLanguage(saved);
    return;
  }
  try {
    const cc = await detectCountryCode();
    const lang = countryToLang(cc || undefined);
    await i18n.changeLanguage(lang);
  } catch {
    const browser = (navigator.language || 'en').slice(0, 2);
    await i18n.changeLanguage((['en', 'zh', 'ja', 'ko'] as const).includes(browser as any) ? browser : 'en');
  }
})();

export default i18n;


