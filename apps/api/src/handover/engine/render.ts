import type {
  EventFlag,
  Handover,
  HandoverItem,
  HandoverSection,
  IssueThread,
  Severity,
  ThreadState,
} from '@dawn-brief/shared';

const INTEGRITY_FLAGS: EventFlag['kind'][] = [
  'contradiction',
  'incomplete',
  'needs_approval',
  'prompt_injection',
  'unverified',
];

const hasIntegrityFlag = (flags: EventFlag[]) => flags.some((f) => INTEGRITY_FLAGS.includes(f.kind));

const SEV_EMOJI: Record<Severity, string> = { critical: '🔥', attention: '⏳', fyi: 'ℹ️' };
const STATE_LABEL: Record<ThreadState, string> = {
  still_open: 'Still open (carried over)',
  newly_resolved: 'Resolved overnight',
  new_tonight: 'New tonight',
};

/** Route a thread to exactly one section. Critical stays "on fire" even if flagged. */
function sectionFor(t: IssueThread): HandoverSection['key'] {
  if (t.state === 'newly_resolved') return 'fyi';
  if (t.severity === 'critical') return 'act_now';
  if (hasIntegrityFlag(t.flags)) return 'flagged';
  if (t.severity === 'attention') return 'pending';
  return 'fyi';
}

function threadToItem(t: IssueThread): HandoverItem {
  const stateLine = STATE_LABEL[t.state];
  const flagLine = t.flags.length
    ? ' ⚠ ' + t.flags.map((f) => `${f.kind.replace(/_/g, ' ')}: ${f.detail}`).join(' ')
    : '';
  return {
    id: t.id,
    title: t.title,
    detail: `${stateLine}.${flagLine}`,
    severity: t.severity,
    state: t.state,
    category: t.category,
    room: t.room,
    sourceEventIds: t.eventIds, // grounding — never empty (validated below)
    flags: t.flags,
  };
}

const SECTION_META: Record<HandoverSection['key'], { title: string }> = {
  act_now: { title: '🔥 Act now' },
  pending: { title: '⏳ Pending / verify' },
  flagged: { title: '⚠️ Flagged — incomplete or contradictory' },
  fyi: { title: 'ℹ️ FYI' },
};

/**
 * Build the action-first handover from reconciled threads. Validates grounding
 * (every item must cite source events) and renders both structured + markdown.
 */
export function render(params: {
  hotelId: string;
  hotelName: string;
  shiftDate: string;
  runId: string;
  threads: IssueThread[];
}): Handover {
  const { hotelId, hotelName, shiftDate, runId, threads } = params;

  const buckets: Record<HandoverSection['key'], HandoverItem[]> = {
    act_now: [],
    pending: [],
    flagged: [],
    fyi: [],
  };

  for (const t of threads) {
    const item = threadToItem(t);
    // GROUNDING GATE: refuse to emit an ungrounded statement.
    if (!item.sourceEventIds || item.sourceEventIds.length === 0) {
      throw new Error(`Ungrounded handover item ${item.id} — no source events`);
    }
    buckets[sectionFor(t)].push(item);
  }

  const order: HandoverSection['key'][] = ['act_now', 'pending', 'flagged', 'fyi'];
  const sections: HandoverSection[] = order
    .map((key) => ({ key, title: SECTION_META[key].title, items: buckets[key] }))
    .filter((s) => s.items.length > 0);

  const stats = {
    critical: threads.filter((t) => t.severity === 'critical').length,
    attention: threads.filter((t) => t.severity === 'attention').length,
    fyi: threads.filter((t) => t.severity === 'fyi').length,
    flagged: threads.filter((t) => hasIntegrityFlag(t.flags)).length,
    stillOpen: threads.filter((t) => t.state === 'still_open').length,
    newlyResolved: threads.filter((t) => t.state === 'newly_resolved').length,
    newTonight: threads.filter((t) => t.state === 'new_tonight').length,
  };

  const headline = buildHeadline(buckets, stats);
  const markdown = buildMarkdown({ hotelName, shiftDate, headline, sections });

  return {
    id: `${hotelId}:${shiftDate}`,
    hotelId,
    hotelName,
    shiftDate,
    generatedAt: new Date().toISOString(),
    runId,
    headline,
    sections,
    markdown,
    stats,
  };
}

function buildHeadline(
  buckets: Record<HandoverSection['key'], HandoverItem[]>,
  stats: Handover['stats'],
): string {
  const fire = buckets.act_now.length;
  if (fire > 0) {
    const lead = buckets.act_now[0].title;
    return `${fire} to act on now — starting with ${lead}. ${stats.stillOpen} still open, ${stats.newlyResolved} resolved overnight, ${buckets.flagged.length} flagged for review.`;
  }
  return `Nothing critical. ${buckets.pending.length} pending, ${buckets.flagged.length} flagged for review, ${stats.newlyResolved} resolved overnight.`;
}

function buildMarkdown(p: {
  hotelName: string;
  shiftDate: string;
  headline: string;
  sections: HandoverSection[];
}): string {
  const lines: string[] = [];
  lines.push(`# Night-shift handover — ${p.hotelName}`);
  lines.push(`**Morning of ${p.shiftDate}**`);
  lines.push('');
  lines.push(`> ${p.headline}`);
  lines.push('');
  for (const s of p.sections) {
    lines.push(`## ${s.title}`);
    for (const it of s.items) {
      lines.push(`- ${SEV_EMOJI[it.severity]} **${it.title}** — _${it.detail.trim()}_`);
      lines.push(`  ↳ source: ${it.sourceEventIds.join(', ')}`);
    }
    lines.push('');
  }
  lines.push('---');
  lines.push('_Every line above is grounded in the cited source events. Flagged items were incomplete, contradictory, or unverifiable in the source and need a human decision._');
  return lines.join('\n');
}
