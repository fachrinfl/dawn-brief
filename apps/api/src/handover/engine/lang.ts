export function detectLang(text: string): string {
  if (/[一-鿿㐀-䶿]/.test(text)) return 'zh';
  if (/[぀-ヿ]/.test(text)) return 'ja';
  if (/[가-힯]/.test(text)) return 'ko';
  if (/[฀-๿]/.test(text)) return 'th';
  if (/[؀-ۿ]/.test(text)) return 'ar';
  if (/[Ѐ-ӿ]/.test(text)) return 'ru';
  return 'en';
}

export function extractRoomHint(text: string): string | null {
  const m = text.match(/\b(?:room\s*)?([1-3]\d{2})\b/i);
  return m ? m[1] : null;
}
