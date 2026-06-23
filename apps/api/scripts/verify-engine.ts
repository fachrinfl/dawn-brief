/**
 * Standalone engine check — runs the full pipeline against the real sample data
 * (no DB, no server) and prints the grounded handover. Lets us validate the
 * graded core (ingest → normalize → reconcile → ground → render) in isolation.
 *
 *   pnpm --filter @dawn-brief/api tsx scripts/verify-engine.ts
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { RawJsonPayload } from '@dawn-brief/shared';
import {
  generateHandover,
  normalizeJsonEvents,
  normalizeFreetext,
  type EngineLog,
} from '../src/handover/engine/index.js';

const DATA = resolve(import.meta.dirname, '../../../test-candidate/data');

const log: EngineLog = (stage, level, msg, ctx) =>
  level === 'warn' || level === 'error'
    ? console.error(`  [${stage}/${level}] ${msg}`, ctx ?? '')
    : undefined;

async function main() {
  const json = JSON.parse(readFileSync(resolve(DATA, 'events.json'), 'utf8')) as RawJsonPayload;
  const markdown = readFileSync(resolve(DATA, 'night-logs.md'), 'utf8');
  const hotel = json.hotel;

  const jsonEvents = normalizeJsonEvents(hotel.id, 'src-json', json.events);
  const ftEvents = await normalizeFreetext(hotel.id, 'src-ft', markdown, hotel.timezone, log);
  const events = [...jsonEvents, ...ftEvents];

  console.log(`\nNormalized ${jsonEvents.length} JSON + ${ftEvents.length} free-text = ${events.length} events`);
  console.log(`Languages: ${[...new Set(events.map((e) => e.lang))].join(', ')}`);

  const { handover } = generateHandover({
    hotel: { id: hotel.id, name: hotel.name },
    events,
    runId: 'verify-run',
    log,
  });

  console.log(`\nHandover morning: ${handover.shiftDate}`);
  console.log('Stats:', handover.stats);
  console.log('\n' + '='.repeat(70));
  console.log(handover.markdown);
  console.log('='.repeat(70));

  // Grounding assertion: every item must cite source events.
  const ungrounded = handover.sections.flatMap((s) => s.items).filter((i) => i.sourceEventIds.length === 0);
  if (ungrounded.length) {
    console.error(`\n❌ ${ungrounded.length} ungrounded items!`);
    process.exit(1);
  }
  console.log('\n✅ All handover items are grounded in source events.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
