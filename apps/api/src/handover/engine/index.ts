import type { Handover, IssueThread, NormalizedEvent } from '@dawn-brief/shared';
import { reconcile } from './reconcile.js';
import { render } from './render.js';
import { compareDate } from './shift.js';
import type { EngineLog } from './extractor.js';

export * from './shift.js';
export * from './categorize.js';
export * from './lang.js';
export * from './injection.js';
export * from './flags.js';
export * from './normalizeJson.js';
export * from './normalizeFreetext.js';
export * from './reconcile.js';
export * from './render.js';
export type { EngineLog, ExtractedEvent, FreetextExtractor } from './extractor.js';

/** Pick the latest shift present in the data. */
export function latestShiftDate(events: NormalizedEvent[]): string | null {
  if (events.length === 0) return null;
  return events.reduce((m, e) => (compareDate(e.shiftDate, m) > 0 ? e.shiftDate : m), events[0].shiftDate);
}

/**
 * Reconcile + render for one morning. The single grounded-handover entry point.
 * Returns the threads too so callers can snapshot the reconciliation for audit.
 */
export function generateHandover(params: {
  hotel: { id: string; name: string };
  events: NormalizedEvent[];
  shiftDate?: string;
  runId: string;
  log: EngineLog;
}): { handover: Handover; threads: IssueThread[]; shiftDate: string } {
  const { hotel, events, runId, log } = params;
  const shiftDate = params.shiftDate ?? latestShiftDate(events);
  if (!shiftDate) throw new Error('No events to generate a handover from');

  log('reconcile', 'info', 'Reconciling events into threads', {
    hotelId: hotel.id,
    shiftDate,
    eventCount: events.length,
  });
  const { threads } = reconcile(hotel.id, events, shiftDate);
  log('reconcile', 'info', `Reconciled into ${threads.length} threads`, {
    hotelId: hotel.id,
    shiftDate,
    stillOpen: threads.filter((t) => t.state === 'still_open').length,
    newlyResolved: threads.filter((t) => t.state === 'newly_resolved').length,
    newTonight: threads.filter((t) => t.state === 'new_tonight').length,
  });

  const handover = render({
    hotelId: hotel.id,
    hotelName: hotel.name,
    shiftDate,
    runId,
    threads,
  });
  log('render', 'info', 'Rendered handover', {
    hotelId: hotel.id,
    shiftDate,
    sections: handover.sections.map((s) => `${s.key}:${s.items.length}`),
  });

  return { handover, threads, shiftDate };
}
