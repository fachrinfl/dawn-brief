import type { EventCategory, EventStatus } from '@dawn-brief/shared';
import type { ExtractedEvent, FreetextExtractor, EngineLog } from './extractor.js';
import { detectLang, extractRoomHint } from './lang.js';
import { deriveFlags } from './flags.js';
import { detectInjection } from './injection.js';

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

/** Parse "morning Thu 28 May" / "Wed 27 May" out of a section heading. */
function shiftDateFromHeading(heading: string, year: number): string | null {
  // Prefer the "morning ..." date (that's the handover morning).
  const morning = heading.match(/morning[^\d]*(\d{1,2})\s+([A-Za-z]{3,})/i);
  const target = morning ?? heading.match(/(\d{1,2})\s+([A-Za-z]{3,})/);
  if (!target) return null;
  const day = Number(target[1]);
  const mon = MONTHS[target[2].slice(0, 3).toLowerCase()];
  if (!mon) return null;
  return `${year}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function guessCategory(text: string): { category: EventCategory; type: string } {
  const t = text.toLowerCase();
  if (/aircon|compressor|leak|drip|carpet|maintenance|repair|out of order|out of service|lift|elevator|pump|broken/.test(t)) return { category: 'maintenance', type: 'maintenance' };
  if (/passport|immigration|护照/.test(t)) return { category: 'compliance', type: 'compliance' };
  if (/deposit|charge|no-?show|refund|invoice|费用|押金/.test(t)) return { category: 'finance', type: 'finance_note' };
  if (/safe|保险箱|keycard|lock|现金/.test(t)) return { category: 'security', type: 'security' };
  if (/wifi|noise|complain/.test(t)) return { category: 'complaint', type: 'complaint' };
  if (/check-?in|checked in|arrival|late arrival|退房/.test(t)) return { category: 'check_in_out', type: 'check_in' };
  if (/ajar|not slept|in-house|reconcile|nobody/.test(t)) return { category: 'check_in_out', type: 'occupancy_check' };
  return { category: 'unknown', type: 'note' };
}

function guessStatus(text: string, lang: string): { status: EventStatus; confident: boolean } {
  if (lang !== 'en') return { status: 'pending', confident: false }; // can't read keywords reliably
  const t = text.toLowerCase();
  if (/\b(flag|flagging|reconcile|in case|please confirm|to confirm|review)\b/.test(t)) return { status: 'pending', confident: true };
  if (/\b(still|not fixed|not settled|no one came|never came|chase|needs|out of order|waiting|ordered in|please)\b/.test(t)) return { status: 'open', confident: true };
  if (/\b(resolved|settled|fixed|sorted|stopped|all fine|deactivated|reissued|done)\b/.test(t)) return { status: 'resolved', confident: true };
  return { status: 'open', confident: false };
}

/** Approximate occurredAt from any clock mention, else mid-shift. */
function approxOccurredAt(text: string, shiftDate: string, tz: string): string {
  const m = text.match(/\b(\d{1,2})\s*(am|pm)\b/i) || text.match(/\b(\d{1,2}):(\d{2})\b/);
  let hour = 4;
  if (m) {
    hour = Number(m[1]);
    if (/pm/i.test(m[0]) && hour < 12) hour += 12;
    if (/am/i.test(m[0]) && hour === 12) hour = 0;
  }
  return `${shiftDate}T${String(hour).padStart(2, '0')}:00:00${tz}`;
}

/**
 * Deterministic fallback extractor. No API key needed. It splits the log into
 * its bullets (plus any pre-bullet paragraph that names a room), and produces
 * faithful, conservatively-flagged events. Non-English spans are kept verbatim
 * and flagged for translation rather than guessed at.
 */
export class HeuristicExtractor implements FreetextExtractor {
  readonly name = 'heuristic';

  async extract(
    input: { hotelId: string; markdown: string; timezone: string },
    log: EngineLog,
  ): Promise<ExtractedEvent[]> {
    const { markdown, timezone } = input;
    const yearMatch = markdown.match(/\b(20\d{2})\b/);
    const year = yearMatch ? Number(yearMatch[1]) : 2026;

    const sections = markdown.split(/^##\s+/m).slice(1);
    const out: ExtractedEvent[] = [];

    for (const section of sections) {
      const [heading, ...rest] = section.split('\n');
      const shiftDate = shiftDateFromHeading(heading, year);
      if (!shiftDate) {
        log('normalize', 'warn', 'Could not derive shift date from heading', { heading });
        continue;
      }
      const body = rest.join('\n');

      // Candidate text spans: pre-bullet paragraphs naming a room, plus bullets.
      const spans: string[] = [];
      const beforeBullets = body.split(/^\s*-\s+/m)[0];
      for (const para of beforeBullets.split(/\n{2,}/)) {
        const p = para.trim();
        if (p && /\b[1-3]\d{2}\b/.test(p) && !/^>/.test(p)) spans.push(p.replace(/\s+/g, ' '));
      }
      const bullets = body.match(/^\s*-\s+[\s\S]*?(?=\n\s*-\s+|\n##|$)/gm) ?? [];
      for (const b of bullets) spans.push(b.replace(/^\s*-\s+/, '').replace(/\s+/g, ' ').trim());

      spans.forEach((rawText, i) => {
        if (!rawText) return;
        const lang = detectLang(rawText);
        const { category, type } = guessCategory(rawText);
        const { status, confident } = guessStatus(rawText, lang);
        const flags = deriveFlags(rawText);
        let confidence = lang === 'en' ? 0.6 : 0.4;
        if (!confident) confidence -= 0.1;

        if (lang !== 'en') {
          flags.push({ kind: 'translated', detail: `Source language ${lang}; kept verbatim (no model available to translate).` });
          // Untranslated content we can't fully parse must be surfaced for review,
          // never buried in FYI — 'incomplete' routes it to the flagged section.
          flags.push({ kind: 'incomplete', detail: 'Non-English entry not machine-translated in fallback mode — needs human review.' });
        }
        const injection = detectInjection(rawText);
        if (injection.detected) flags.push({ kind: 'prompt_injection', detail: injection.detail });

        out.push({
          occurredAt: approxOccurredAt(rawText, shiftDate, timezone),
          shiftDate,
          room: extractRoomHint(rawText),
          guest: null,
          category,
          type,
          rawText,
          summary: lang === 'en' ? rawText : rawText, // verbatim; not invented
          status,
          lang,
          confidence: Math.max(0.2, confidence),
          flags,
        });
      });
    }

    log('normalize', 'info', `Heuristic extractor produced ${out.length} events`, { extractor: this.name });
    return out;
  }
}
