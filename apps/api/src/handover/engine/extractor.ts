import type { EventCategory, EventFlag, EventStatus } from '@dawn-brief/shared';

/** A candidate event pulled out of free-text prose. */
export interface ExtractedEvent {
  occurredAt: string; // ISO 8601 (approximate is fine for prose)
  shiftDate: string; // YYYY-MM-DD
  room: string | null;
  guest: string | null;
  category: EventCategory;
  type: string;
  rawText: string; // verbatim source span — the grounding anchor
  summary: string; // English, faithful rephrase/translation only
  status: EventStatus;
  lang: string;
  confidence: number;
  flags: EventFlag[];
}

export type EngineLog = (
  stage: string,
  level: 'debug' | 'info' | 'warn' | 'error',
  message: string,
  context?: Record<string, unknown>,
) => void;

/**
 * Turns a free-text night log into structured candidate events. Implementations:
 *  - AnthropicExtractor: model-assisted (handles messy, non-English prose).
 *  - HeuristicExtractor:  deterministic fallback with no API key.
 *
 * Contract for ANY implementation: never invent facts not present in the text;
 * preserve the verbatim span in `rawText`; mark anything uncertain with a flag
 * and lowered confidence.
 */
export interface FreetextExtractor {
  readonly name: string;
  extract(input: { hotelId: string; markdown: string; timezone: string }, log: EngineLog): Promise<ExtractedEvent[]>;
}
