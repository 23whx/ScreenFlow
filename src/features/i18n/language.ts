export function countryToLang(cc?: string): 'en' | 'zh' | 'ja' | 'ko' {
  if (!cc) return 'en';
  const code = cc.toUpperCase();
  if (code === 'CN' || code === 'TW' || code === 'HK') return 'zh';
  if (code === 'JP') return 'ja';
  if (code === 'KR') return 'ko';
  return 'en';
}


