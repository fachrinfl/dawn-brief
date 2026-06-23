import type { EventCategory, EventFlag, EventStatus } from '@dawn-brief/shared';

export interface ExtractedEvent {
  occurredAt: string;
  shiftDate: string;
  room: string | null;
  guest: string | null;
  category: EventCategory;
  type: string;
  rawText: string;
  summary: string;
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

export interface FreetextExtractor {
  readonly name: string;
  extract(input: { hotelId: string; markdown: string; timezone: string }, log: EngineLog): Promise<ExtractedEvent[]>;
}
