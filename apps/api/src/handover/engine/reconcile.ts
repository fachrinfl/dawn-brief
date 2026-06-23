import type { EventFlag, IssueThread, NormalizedEvent, Severity, ThreadState } from '@dawn-brief/shared';
import { baseSeverity } from './categorize.js';
import { compareDate } from './shift.js';
import { dedupeFlags } from './flags.js';

const SEV_RANK: Record<Severity, number> = { fyi: 0, attention: 1, critical: 2 };
const maxSev = (a: Severity, b: Severity): Severity => (SEV_RANK[a] >= SEV_RANK[b] ? a : b);

/**
 * Derive the linking key for an event. Same key ⇒ same underlying matter,
 * linked across nights.
 *  - Passport/immigration compliance is one matter regardless of room (the
 *    scanner backlog spans several rooms) → keyed by topic, not room.
 *  - Otherwise room+category is the natural thread (e.g. room 112 maintenance,
 *    room 309 finance) — distinct matters in the same room stay distinct.
 *  - Room-less events fall back to a topic keyword, or their own id (no merge).
 */
function keyFor(e: NormalizedEvent): string {
  const text = `${e.type} ${e.summary} ${e.rawText}`.toLowerCase();
  if (e.category === 'compliance' && /(passport|immigration|scan|tm30|registration)/.test(text)) {
    return 'compliance:passport';
  }
  if (e.room) return `${e.category}:${e.room}`;
  const topic = ['lift', 'elevator', 'leak', 'wifi', 'breakfast', 'walk-in', 'walk_in', 'parcel', 'water', 'pool']
    .find((k) => text.includes(k));
  return topic ? `${e.category}:${topic}` : `${e.category}:${e.id}`;
}

const URGENT_RE =
  /deadline|48\s*hour|reporting deadline|before checkout|checks? out (tomorrow|today)|catch (a )?flight|赶飞机|urgent/i;

function severityFor(category: NormalizedEvent['category'], status: string, text: string, flags: EventFlag[]): Severity {
  if (status === 'resolved') return 'fyi';
  let sev = baseSeverity(category);
  if (URGENT_RE.test(text)) sev = 'critical';
  if (category === 'compliance') sev = 'critical';
  if (flags.some((f) => f.kind === 'needs_approval' || f.kind === 'contradiction')) {
    sev = maxSev(sev, 'attention');
  }
  // Awareness-only incidents that were de-escalated on the night.
  if (category === 'incident' && /declined|okay|fine|awareness/i.test(text) && status !== 'open') {
    sev = 'attention';
  }
  return sev;
}

function shorten(s: string, n = 110): string {
  const oneLine = s.replace(/\s+/g, ' ').trim();
  if (oneLine.length <= n) return oneLine;
  const cut = oneLine.slice(0, n);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 40 ? lastSpace : n)}…`;
}

export interface ReconcileResult {
  threads: IssueThread[];
}

/**
 * Reconcile all events for a hotel into issue threads, classified relative to
 * `targetShiftDate` (the morning we're handing over to). Past-resolved threads
 * are dropped; we only carry forward what's still actionable plus what was
 * resolved or opened on the target night.
 */
export function reconcile(hotelId: string, events: NormalizedEvent[], targetShiftDate: string): ReconcileResult {
  // Only what we could know by this morning.
  const visible = events.filter((e) => compareDate(e.shiftDate, targetShiftDate) <= 0);

  const groups = new Map<string, NormalizedEvent[]>();
  for (const e of visible) {
    const key = keyFor(e);
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(e);
  }

  const threads: IssueThread[] = [];
  for (const [key, groupRaw] of groups) {
    const group = [...groupRaw].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt));
    const latest = group[group.length - 1];
    const firstShift = group.reduce((m, e) => (compareDate(e.shiftDate, m) < 0 ? e.shiftDate : m), latest.shiftDate);
    const latestShift = group.reduce((m, e) => (compareDate(e.shiftDate, m) > 0 ? e.shiftDate : m), group[0].shiftDate);

    // State relative to the target morning.
    let state: ThreadState;
    if (latest.status === 'resolved') {
      if (compareDate(latestShift, targetShiftDate) === 0) state = 'newly_resolved';
      else continue; // resolved on a prior morning — already handed over, drop it
    } else if (compareDate(firstShift, targetShiftDate) < 0) {
      state = 'still_open';
    } else {
      state = 'new_tonight';
    }

    const combinedText = group.map((e) => `${e.summary} ${e.rawText}`).join(' ');
    const flags = dedupeFlags(group.flatMap((e) => e.flags));
    const severity =
      state === 'newly_resolved' ? 'fyi' : severityFor(latest.category, latest.status, combinedText, flags);

    const roomLabel = latest.room ? `Room ${latest.room} — ` : '';
    threads.push({
      id: `${hotelId}:${targetShiftDate}:${key}`,
      hotelId,
      title: `${roomLabel}${shorten(latest.summary)}`,
      category: latest.category,
      key,
      room: latest.room,
      firstSeenAt: group[0].occurredAt,
      lastSeenAt: latest.occurredAt,
      state,
      severity,
      eventIds: group.map((e) => e.id),
      flags,
    });
  }

  // Order: critical first, then attention, then fyi; newly_resolved sinks within a tier.
  threads.sort((a, b) => {
    if (SEV_RANK[b.severity] !== SEV_RANK[a.severity]) return SEV_RANK[b.severity] - SEV_RANK[a.severity];
    const stateRank = (t: ThreadState) => (t === 'still_open' ? 0 : t === 'new_tonight' ? 1 : 2);
    return stateRank(a.state) - stateRank(b.state);
  });

  return { threads };
}
