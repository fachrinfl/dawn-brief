/**
 * Lightweight language detection. We only need "is this English or not" to
 * decide whether a summary must be translated and flagged. The LLM extractor
 * refines this; this heuristic is the no-key fallback.
 */
export function detectLang(text: string): string {
  // CJK Unified Ideographs / common Chinese ranges
  if (/[一-鿿㐀-䶿]/.test(text)) return 'zh';
  // Hiragana/Katakana
  if (/[぀-ヿ]/.test(text)) return 'ja';
  // Hangul
  if (/[가-힯]/.test(text)) return 'ko';
  // Thai
  if (/[฀-๿]/.test(text)) return 'th';
  // Arabic
  if (/[؀-ۿ]/.test(text)) return 'ar';
  // Cyrillic
  if (/[Ѐ-ӿ]/.test(text)) return 'ru';
  return 'en';
}

/** Extract a room-number hint from free text (e.g. "near room 215"). */
export function extractRoomHint(text: string): string | null {
  // 3-digit room numbers are the convention in this dataset (108..360).
  const m = text.match(/\b(?:room\s*)?([1-3]\d{2})\b/i);
  return m ? m[1] : null;
}
