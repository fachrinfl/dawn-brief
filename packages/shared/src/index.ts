/**
 * Shared domain contracts for dawn-brief.
 *
 * The whole product turns messy front-desk events (structured JSON + free-text
 * prose, possibly non-English) into a grounded, action-first morning handover.
 * Every statement in a handover must trace back to source events — these types
 * encode that traceability.
 */

// ---------------------------------------------------------------------------
// Raw input
// ---------------------------------------------------------------------------

export type SourceKind = 'json' | 'freetext';

/** A structured event exactly as it arrives in events.json. */
export interface RawJsonEvent {
  id: string;
  timestamp: string; // ISO 8601 with offset
  type: string;
  room: string | null;
  guest: string | null;
  description: string;
  status: string; // resolved | unresolved | pending | ...
}

export interface RawJsonPayload {
  hotel: { id: string; name: string; rooms: number; timezone: string };
  note?: string;
  events: RawJsonEvent[];
}

/** A free-text night log (relief staff wrote prose, any language). */
export interface RawFreetextPayload {
  hotelId: string;
  markdown: string;
}

// ---------------------------------------------------------------------------
// Normalized events
// ---------------------------------------------------------------------------

/** Coarse operational category we map every event onto. */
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

/** Lifecycle status of a single event, normalized across both formats. */
export type EventStatus = 'open' | 'resolved' | 'pending';

/**
 * One normalized event. `sourceRef` is the anchor for grounding: every handover
 * line points back to one or more of these by `id`.
 */
export interface NormalizedEvent {
  id: string; // stable id (json: original event id; freetext: derived)
  hotelId: string;
  sourceKind: SourceKind;
  /** original id from input if any (json event id) */
  externalId: string | null;
  occurredAt: string; // ISO 8601
  /** business date of the *shift* this event belongs to (a 23:00–07:00 shift spans 2 dates) */
  shiftDate: string; // YYYY-MM-DD (the morning the shift hands over to)
  category: EventCategory;
  type: string; // finer type, kept from source
  room: string | null;
  guest: string | null;
  /** verbatim source text (original language preserved) */
  rawText: string;
  /** English-normalized summary used for display/reconciliation */
  summary: string;
  status: EventStatus;
  /** ISO 639-1 detected language of rawText, 'en' if English */
  lang: string;
  /** 0..1 confidence the normalization is faithful (low = needs human review) */
  confidence: number;
  /** extraction notes: contradictions, ambiguity, injection attempts, etc. */
  flags: EventFlag[];
}

export type EventFlagKind =
  | 'incomplete' // missing info (e.g. "couldn't catch which room")
  | 'contradiction' // conflicts with another event or system state
  | 'unverified' // claim not confirmable overnight
  | 'needs_approval' // action proposed but lacks authorization
  | 'prompt_injection' // text tries to instruct the tool; treated as data only
  | 'translated' // summary derived from a non-English source
  | 'low_confidence';

export interface EventFlag {
  kind: EventFlagKind;
  detail: string;
}

// ---------------------------------------------------------------------------
// Reconciled threads
// ---------------------------------------------------------------------------

export type ThreadState =
  | 'still_open' // carried over from a previous shift, not yet resolved
  | 'newly_resolved' // was open, got handled this shift
  | 'new_tonight'; // first appeared on the most recent shift

export type Severity = 'critical' | 'attention' | 'fyi';

/**
 * An issue thread links events about the same underlying matter across nights
 * (e.g. room 112 aircon: opened Mon, updated Wed, part arrives Fri).
 */
export interface IssueThread {
  id: string;
  hotelId: string;
  /** human title, English */
  title: string;
  category: EventCategory;
  /** dedupe/link key, e.g. "maintenance:112" or "compliance:passport" */
  key: string;
  room: string | null;
  firstSeenAt: string;
  lastSeenAt: string;
  state: ThreadState;
  severity: Severity;
  /** ordered event ids that make up this thread (grounding) */
  eventIds: string[];
  flags: EventFlag[];
}

// ---------------------------------------------------------------------------
// Handover output
// ---------------------------------------------------------------------------

/** A single grounded statement in a handover. */
export interface HandoverItem {
  id: string;
  title: string;
  detail: string;
  severity: Severity;
  state: ThreadState;
  category: EventCategory;
  room: string | null;
  /** event ids this statement is derived from — REQUIRED, never empty */
  sourceEventIds: string[];
  flags: EventFlag[];
}

export interface HandoverSection {
  key: 'act_now' | 'pending' | 'fyi' | 'flagged';
  title: string;
  items: HandoverItem[];
}

/** A trimmed source event, attached to a handover so the UI can show the
 * actual logged text behind every grounded statement. */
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
  /** the morning this handover is for */
  shiftDate: string; // YYYY-MM-DD
  generatedAt: string;
  /** the run that produced it — key for debugging in prod */
  runId: string;
  headline: string; // one-line "what's on fire" summary
  sections: HandoverSection[];
  markdown: string;
  /** map of eventId -> source event, attached at read time for grounding UI */
  sourceEvents?: Record<string, SourceEventLite>;
  /** counts for quick scanning */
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

// ---------------------------------------------------------------------------
// Structured logging / provenance
// ---------------------------------------------------------------------------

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
  /** why: structured context an operator or AI can act on */
  context?: Record<string, unknown>;
  at: string;
}

// ---------------------------------------------------------------------------
// API DTOs
// ---------------------------------------------------------------------------

export interface IngestRequest {
  json?: RawJsonPayload;
  freetext?: RawFreetextPayload;
}

export interface GenerateHandoverRequest {
  hotelId: string;
  /** the morning to hand over to; defaults to the latest shift in the data */
  shiftDate?: string;
}
