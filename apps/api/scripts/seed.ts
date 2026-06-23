/**
 * Seed dawn-brief. Idempotent. Loads:
 *  - users (admin + manager)
 *  - Lumen Boutique Hotel (the take-home sample: events.json + the free-text night)
 *  - a second realistic hotel (Aurora Riverside, Bangkok) with its own week
 *  - hotel photos (Unsplash URLs; the deploy step re-hosts them on MinIO)
 * then generates a grounded handover for every night present.
 *
 *   DATABASE_URL=... pnpm --filter @dawn-brief/api tsx scripts/seed.ts
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import { prisma } from '@dawn-brief/db';
import type { RawJsonPayload, NormalizedEvent } from '@dawn-brief/shared';
import {
  generateHandover,
  normalizeJsonEvents,
  normalizeFreetext,
  type EngineLog,
} from '../src/handover/engine/index.js';

const SEED_DIR = resolve(import.meta.dirname, '../../../packages/db/seed-data');
const silent: EngineLog = () => undefined;

async function ensureUsers() {
  const users = [
    { email: 'admin@dawn-brief.xyz', name: 'Dawn Admin', role: 'admin' as const, password: 'dawnbrief-admin' },
    { email: 'manager@dawn-brief.xyz', name: 'Morning Manager', role: 'manager' as const, password: 'dawnbrief-manager' },
  ];
  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      create: { email: u.email, name: u.name, role: u.role, passwordHash },
      update: { name: u.name, role: u.role, passwordHash },
    });
  }
  console.log(`Users: ${users.map((u) => u.email).join(', ')}  (passwords: dawnbrief-admin / dawnbrief-manager)`);
}

/** Persist raw + normalized events for a hotel, then generate a handover per night. */
async function ingestAndGenerate(opts: {
  header: { id: string; name: string; city?: string; rooms: number; timezone: string };
  jsonEvents: RawJsonPayload['events'];
  markdown?: string;
}) {
  const { header } = opts;
  await prisma.hotel.upsert({
    where: { id: header.id },
    create: { id: header.id, name: header.name, city: header.city, rooms: header.rooms, timezone: header.timezone },
    update: { name: header.name, city: header.city, rooms: header.rooms, timezone: header.timezone },
  });

  // wipe prior derived data for a clean idempotent reseed
  await prisma.shiftEvent.deleteMany({ where: { hotelId: header.id } });
  await prisma.handover.deleteMany({ where: { hotelId: header.id } });
  await prisma.issueThread.deleteMany({ where: { hotelId: header.id } });
  await prisma.rawSource.deleteMany({ where: { hotelId: header.id } });

  const runId = randomUUID();
  const jsonSource = await prisma.rawSource.create({
    data: { hotelId: header.id, kind: 'json', ingestRunId: runId, payload: { hotel: header, events: opts.jsonEvents } as object },
  });
  const events: NormalizedEvent[] = [...normalizeJsonEvents(header.id, jsonSource.id, opts.jsonEvents)];

  if (opts.markdown) {
    const ftSource = await prisma.rawSource.create({
      data: { hotelId: header.id, kind: 'freetext', ingestRunId: runId, payload: { hotelId: header.id, markdown: opts.markdown } as object },
    });
    events.push(...(await normalizeFreetext(header.id, ftSource.id, opts.markdown, header.timezone, silent)));
  }

  for (const e of events) {
    await prisma.shiftEvent.create({
      data: {
        id: e.id, hotelId: e.hotelId, sourceId: e.sourceKind === 'json' ? jsonSource.id : (await firstFtSource(header.id)),
        sourceKind: e.sourceKind, externalId: e.externalId, occurredAt: new Date(e.occurredAt), shiftDate: e.shiftDate,
        category: e.category, type: e.type, room: e.room, guest: e.guest, rawText: e.rawText, summary: e.summary,
        status: e.status, lang: e.lang, confidence: e.confidence, flags: e.flags as object,
      },
    });
  }

  const nights = [...new Set(events.map((e) => e.shiftDate))].sort();
  for (const shiftDate of nights) {
    const gRun = randomUUID();
    const { handover, threads } = generateHandover({
      hotel: { id: header.id, name: header.name }, events, shiftDate, runId: gRun, log: silent,
    });
    await prisma.issueThread.createMany({
      data: threads.map((t) => ({
        id: t.id, hotelId: header.id, key: t.key, title: t.title, category: t.category, room: t.room,
        firstSeenAt: new Date(t.firstSeenAt), lastSeenAt: new Date(t.lastSeenAt), state: t.state,
        severity: t.severity, shiftDate, eventIds: t.eventIds, flags: t.flags as object,
      })),
    });
    await prisma.handover.create({
      data: { hotelId: header.id, shiftDate, runId: gRun, headline: handover.headline, summaryJson: handover as object, markdown: handover.markdown },
    });
  }
  console.log(`${header.name}: ${events.length} events, ${nights.length} nightly handovers (${nights[0]}…${nights.at(-1)})`);
}

async function firstFtSource(hotelId: string): Promise<string> {
  const s = await prisma.rawSource.findFirst({ where: { hotelId, kind: 'freetext' }, orderBy: { receivedAt: 'desc' } });
  return s!.id;
}

async function ensureAssets(hotelId: string, photos: { url: string; alt: string; credit: string }[]) {
  await prisma.asset.deleteMany({ where: { hotelId } });
  for (const p of photos) {
    await prisma.asset.create({ data: { hotelId, bucket: 'dawn-brief-assets', key: p.url.split('/').pop() ?? p.alt, url: p.url, alt: p.alt, credit: p.credit } });
  }
}

async function main() {
  await ensureUsers();

  // 1) Lumen Boutique Hotel — the take-home sample, verbatim.
  const lumen = JSON.parse(readFileSync(resolve(SEED_DIR, 'lumen-sg.events.json'), 'utf8')) as RawJsonPayload;
  const lumenMd = readFileSync(resolve(SEED_DIR, 'lumen-sg.night-logs.md'), 'utf8');
  await ingestAndGenerate({
    header: { id: lumen.hotel.id, name: lumen.hotel.name, city: 'Singapore', rooms: lumen.hotel.rooms, timezone: lumen.hotel.timezone },
    jsonEvents: lumen.events,
    markdown: lumenMd,
  });
  await ensureAssets('lumen-sg', [
    { url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80', alt: 'Lumen Boutique Hotel exterior', credit: 'Unsplash' },
  ]);

  // 2) Aurora Riverside — second realistic hotel (Bangkok, +07:00).
  const { AURORA_EVENTS, AURORA_MD } = await import('./seed-aurora.js');
  await ingestAndGenerate({
    header: { id: 'aurora-bkk', name: 'Aurora Riverside Hotel', city: 'Bangkok', rooms: 86, timezone: '+07:00' },
    jsonEvents: AURORA_EVENTS,
    markdown: AURORA_MD,
  });
  await ensureAssets('aurora-bkk', [
    { url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80', alt: 'Aurora Riverside Hotel', credit: 'Unsplash' },
  ]);

  console.log('\nSeed complete.');
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
