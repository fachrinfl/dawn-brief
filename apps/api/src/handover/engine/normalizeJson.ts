import type { NormalizedEvent, RawJsonEvent } from '@dawn-brief/shared';
import { categorize, normalizeStatus } from './categorize.js';
import { detectLang, extractRoomHint } from './lang.js';
import { detectInjection } from './injection.js';
import { deriveFlags, dedupeFlags } from './flags.js';
import { shiftDateFor } from './shift.js';

/**
 * Normalize structured events. These are high-confidence (confidence=1): the
 * fields are explicit and the id is stable, so it's the perfect grounding anchor.
 */
export function normalizeJsonEvents(hotelId: string, sourceId: string, events: RawJsonEvent[]): NormalizedEvent[] {
  return events.map((e) => {
    const flags = deriveFlags(e.description);
    const lang = detectLang(e.description);
    if (lang !== 'en') flags.push({ kind: 'translated', detail: `Source language: ${lang}.` });

    const injection = detectInjection(e.description);
    let status = normalizeStatus(e.status);
    let category = categorize(e.type);
    if (injection.detected) {
      flags.push({ kind: 'prompt_injection', detail: injection.detail });
      // Never let injected text drive state — pin to a human-review posture.
      status = 'pending';
      category = 'note';
    }

    return {
      id: e.id,
      hotelId,
      sourceKind: 'json',
      externalId: e.id,
      occurredAt: e.timestamp,
      shiftDate: shiftDateFor(e.timestamp),
      category,
      type: e.type,
      room: e.room ?? extractRoomHint(e.description),
      guest: e.guest,
      rawText: e.description,
      summary: e.description, // already English & explicit
      status,
      lang,
      confidence: 1,
      flags: dedupeFlags(flags),
    } satisfies NormalizedEvent;
  });
}
