import type { NormalizedEvent } from '@dawn-brief/shared';
import type { ExtractedEvent, FreetextExtractor, EngineLog } from './extractor.js';
import { HeuristicExtractor } from './heuristicExtractor.js';
import { AnthropicExtractor } from './anthropicExtractor.js';
import { dedupeFlags } from './flags.js';

/**
 * Pick the best available extractor. Model-assisted when a key is present
 * (handles non-English + messy prose), deterministic otherwise. The choice is
 * logged so a bad handover can be traced to which path produced it.
 */
export function buildFreetextExtractor(log: EngineLog): FreetextExtractor {
  const key = process.env.ANTHROPIC_API_KEY;
  if (key) {
    log('normalize', 'info', 'Using model-assisted free-text extractor', { extractor: 'anthropic' });
    return new AnthropicExtractor(key);
  }
  log('normalize', 'warn', 'ANTHROPIC_API_KEY not set — using deterministic fallback extractor', { extractor: 'heuristic' });
  return new HeuristicExtractor();
}

/** Run extraction (with fallback on model failure) and wrap into NormalizedEvent. */
export async function normalizeFreetext(
  hotelId: string,
  sourceId: string,
  markdown: string,
  timezone: string,
  log: EngineLog,
): Promise<NormalizedEvent[]> {
  const primary = buildFreetextExtractor(log);
  let extracted: ExtractedEvent[];
  try {
    extracted = await primary.extract({ hotelId, markdown, timezone }, log);
  } catch (err) {
    if (primary.name !== 'heuristic') {
      log('normalize', 'warn', 'Primary extractor failed; falling back to heuristic', { error: String(err) });
      extracted = await new HeuristicExtractor().extract({ hotelId, markdown, timezone }, log);
    } else {
      throw err;
    }
  }

  return extracted.map((e, i) => ({
    id: `ft:${hotelId}:${e.shiftDate}:${i}`,
    hotelId,
    sourceKind: 'freetext',
    externalId: null,
    occurredAt: e.occurredAt,
    shiftDate: e.shiftDate,
    category: e.category,
    type: e.type,
    room: e.room,
    guest: e.guest,
    rawText: e.rawText,
    summary: e.summary,
    status: e.status,
    lang: e.lang,
    confidence: e.confidence,
    flags: dedupeFlags(e.flags),
  }));
}
