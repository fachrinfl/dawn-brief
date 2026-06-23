export type SourceKind = 'json' | 'freetext';

export interface RawJsonEvent {
  id: string;
  timestamp: string;
  type: string;
  room: string | null;
  guest: string | null;
  description: string;
  status: string;
}

export interface RawJsonPayload {
  hotel: { id: string; name: string; rooms: number; timezone: string };
  note?: string;
  events: RawJsonEvent[];
}

export interface RawFreetextPayload {
  hotelId: string;
  markdown: string;
}

export type EventCategory =
  | 'maintenance'
  | 'compliance'
  | 'finance'
  | 'security'
  | 'complaint'
  | 'guest_service'
  | 'incident'
  | 'check_in_out'
  | 'note'
  | 'unknown';

export type EventStatus = 'open' | 'resolved' | 'pending';

export interface NormalizedEvent {
  id: string;
  hotelId: string;
  sourceKind: SourceKind;
  externalId: string | null;
  occurredAt: string;
  shiftDate: string;
  category: EventCategory;
  type: string;
  room: string | null;
  guest: string | null;
  rawText: string;
  summary: string;
  status: EventStatus;
  lang: string;
  confidence: number;
  flags: EventFlag[];
}

export type EventFlagKind =
  | 'incomplete'
  | 'contradiction'
  | 'unverified'
  | 'needs_approval'
  | 'prompt_injection'
  | 'translated'
  | 'low_confidence';

export interface EventFlag {
  kind: EventFlagKind;
  detail: string;
}

export type ThreadState =
  | 'still_open'
  | 'newly_resolved'
  | 'new_tonight';

export type Severity = 'critical' | 'attention' | 'fyi';

export interface IssueThread {
  id: string;
  hotelId: string;
  title: string;
  category: EventCategory;
  key: string;
  room: string | null;
  firstSeenAt: string;
  lastSeenAt: string;
  state: ThreadState;
  severity: Severity;
  eventIds: string[];
  flags: EventFlag[];
}

export interface HandoverItem {
  id: string;
  title: string;
  detail: string;
  severity: Severity;
  state: ThreadState;
  category: EventCategory;
  room: string | null;
  sourceEventIds: string[];
  flags: EventFlag[];
}

export interface HandoverSection {
  key: 'act_now' | 'pending' | 'fyi' | 'flagged';
  title: string;
  items: HandoverItem[];
}

export interface SourceEventLite {
  id: string;
  occurredAt: string;
  shiftDate: string;
  room: string | null;
  guest: string | null;
  type: string;
  category: EventCategory;
  status: EventStatus;
  sourceKind: SourceKind;
  summary: string;
  rawText: string;
  lang: string;
  flags: EventFlag[];
}

export interface Handover {
  id: string;
  hotelId: string;
  hotelName: string;
  shiftDate: string;
  generatedAt: string;
  runId: string;
  headline: string;
  sections: HandoverSection[];
  markdown: string;
  sourceEvents?: Record<string, SourceEventLite>;
  stats: {
    critical: number;
    attention: number;
    fyi: number;
    flagged: number;
    stillOpen: number;
    newlyResolved: number;
    newTonight: number;
  };
}

export type LogStage =
  | 'ingest'
  | 'normalize'
  | 'translate'
  | 'reconcile'
  | 'classify'
  | 'ground'
  | 'render';

export interface RunLogEntry {
  runId: string;
  hotelId: string;
  shiftDate: string | null;
  stage: LogStage;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  context?: Record<string, unknown>;
  at: string;
}

export interface IngestRequest {
  json?: RawJsonPayload;
  freetext?: RawFreetextPayload;
}

export interface GenerateHandoverRequest {
  hotelId: string;
  shiftDate?: string;
}
