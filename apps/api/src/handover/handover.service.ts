import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Handover, IngestRequest, NormalizedEvent, SourceEventLite } from '@dawn-brief/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { createRunLogger } from '../common/run-logger.js';
import {
  generateHandover,
  normalizeFreetext,
  normalizeJsonEvents,
  latestShiftDate,
} from './engine/index.js';

@Injectable()
export class HandoverService {
  private readonly logger = new Logger(HandoverService.name);

  constructor(private readonly prisma: PrismaService) {}

  /** Ingest structured and/or free-text input as DATA, normalize, persist events. */
  async ingest(req: IngestRequest) {
    const runId = randomUUID();
    if (!req.json && !req.freetext) throw new BadRequestException('Provide json and/or freetext');

    const hotelId = req.json?.hotel.id ?? req.freetext?.hotelId;
    if (!hotelId) throw new BadRequestException('hotelId is required');

    // Ensure hotel exists (upsert lightweight from json header when present).
    if (req.json) {
      const h = req.json.hotel;
      await this.prisma.client.hotel.upsert({
        where: { id: h.id },
        create: { id: h.id, name: h.name, rooms: h.rooms, timezone: h.timezone },
        update: { name: h.name, rooms: h.rooms, timezone: h.timezone },
      });
    }
    const hotel = await this.prisma.client.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new BadRequestException(`Unknown hotel ${hotelId} — ingest its JSON header first`);

    const { log, captured } = createRunLogger({ runId, hotelId, shiftDate: null });
    let total = 0;

    if (req.json) {
      const source = await this.prisma.client.rawSource.create({
        data: { hotelId, kind: 'json', ingestRunId: runId, payload: req.json as object },
      });
      log('ingest', 'info', `Ingested JSON batch (${req.json.events.length} events)`, { sourceId: source.id });
      total += await this.persistEvents(normalizeJsonEvents(hotelId, source.id, req.json.events), source.id);
    }

    if (req.freetext) {
      const source = await this.prisma.client.rawSource.create({
        data: { hotelId, kind: 'freetext', ingestRunId: runId, payload: req.freetext as object },
      });
      log('ingest', 'info', 'Ingested free-text night log', { sourceId: source.id });
      const ftEvents = await normalizeFreetext(hotelId, source.id, req.freetext.markdown, hotel.timezone, log);
      total += await this.persistEvents(ftEvents, source.id);
    }
    log('normalize', 'info', `Persisted ${total} normalized events`, {});

    await this.flushLogs(captured);
    return { runId, hotelId, eventsIngested: total };
  }

  /** Idempotent persistence — id is the stable event id, so re-ingest updates. */
  private async persistEvents(events: NormalizedEvent[], sourceId: string): Promise<number> {
    for (const e of events) {
      const row = this.toEventRow(e, sourceId);
      await this.prisma.client.shiftEvent.upsert({ where: { id: e.id }, create: row, update: row });
    }
    return events.length;
  }

  /** Generate (or regenerate) the grounded handover for a hotel's morning. */
  async generate(hotelId: string, shiftDate?: string) {
    const hotel = await this.prisma.client.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new NotFoundException(`Unknown hotel ${hotelId}`);

    const rows = await this.prisma.client.shiftEvent.findMany({ where: { hotelId } });
    if (rows.length === 0) throw new BadRequestException('No events ingested for this hotel');
    const events = rows.map((r) => this.fromEventRow(r));

    const target = shiftDate ?? latestShiftDate(events)!;
    const runId = randomUUID();
    const { log, captured } = createRunLogger({ runId, hotelId, shiftDate: target });

    const { handover, threads } = generateHandover({
      hotel: { id: hotel.id, name: hotel.name },
      events,
      shiftDate: target,
      runId,
      log,
    });

    // Snapshot the reconciliation + persist the handover.
    await this.prisma.client.issueThread.deleteMany({ where: { hotelId, shiftDate: target } });
    await this.prisma.client.issueThread.createMany({
      data: threads.map((t) => ({
        id: t.id,
        hotelId,
        key: t.key,
        title: t.title,
        category: t.category,
        room: t.room,
        firstSeenAt: new Date(t.firstSeenAt),
        lastSeenAt: new Date(t.lastSeenAt),
        state: t.state,
        severity: t.severity,
        shiftDate: target,
        eventIds: t.eventIds,
        flags: t.flags as object,
      })),
    });
    await this.prisma.client.handover.upsert({
      where: { hotelId_shiftDate: { hotelId, shiftDate: target } },
      create: {
        hotelId,
        shiftDate: target,
        runId,
        headline: handover.headline,
        summaryJson: handover as object,
        markdown: handover.markdown,
      },
      update: {
        runId,
        headline: handover.headline,
        summaryJson: handover as object,
        markdown: handover.markdown,
        generatedAt: new Date(),
      },
    });

    await this.flushLogs(captured);
    return handover;
  }

  async getLatest(hotelId: string) {
    const h = await this.prisma.client.handover.findFirst({
      where: { hotelId },
      orderBy: { shiftDate: 'desc' },
    });
    if (!h) throw new NotFoundException('No handover generated yet');
    return this.withSourceEvents(h.summaryJson);
  }

  async getByDate(hotelId: string, shiftDate: string) {
    const h = await this.prisma.client.handover.findUnique({
      where: { hotelId_shiftDate: { hotelId, shiftDate } },
    });
    if (!h) throw new NotFoundException('No handover for that date');
    return this.withSourceEvents(h.summaryJson);
  }

  /** Attach the actual source-event text so the UI can show grounding, not just ids. */
  private async withSourceEvents(summaryJson: unknown) {
    const handover = summaryJson as Handover;
    const ids = new Set<string>();
    for (const s of handover.sections ?? []) {
      for (const it of s.items) for (const id of it.sourceEventIds) ids.add(id);
    }
    if (ids.size === 0) return { ...handover, sourceEvents: {} };
    const rows = await this.prisma.client.shiftEvent.findMany({ where: { id: { in: [...ids] } } });
    const sourceEvents: Record<string, SourceEventLite> = {};
    for (const r of rows) {
      sourceEvents[r.id] = {
        id: r.id,
        occurredAt: r.occurredAt.toISOString(),
        shiftDate: r.shiftDate,
        room: r.room,
        guest: r.guest,
        type: r.type,
        category: r.category as SourceEventLite['category'],
        status: r.status as SourceEventLite['status'],
        sourceKind: r.sourceKind as SourceEventLite['sourceKind'],
        summary: r.summary,
        rawText: r.rawText,
        lang: r.lang,
        flags: (r.flags as unknown as SourceEventLite['flags']) ?? [],
      };
    }
    return { ...handover, sourceEvents };
  }

  async listForHotel(hotelId: string) {
    const rows = await this.prisma.client.handover.findMany({
      where: { hotelId },
      orderBy: { shiftDate: 'desc' },
      select: { shiftDate: true, headline: true, generatedAt: true, runId: true },
    });
    return rows;
  }

  async runLogs(runId: string) {
    return this.prisma.client.auditLog.findMany({ where: { runId }, orderBy: { at: 'asc' } });
  }

  // ---- helpers ----

  private toEventRow(e: NormalizedEvent, sourceId: string) {
    return {
      id: e.id,
      hotelId: e.hotelId,
      sourceId,
      sourceKind: e.sourceKind,
      externalId: e.externalId,
      occurredAt: new Date(e.occurredAt),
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
      flags: e.flags as object,
    };
  }

  private fromEventRow(r: {
    id: string;
    hotelId: string;
    sourceKind: string;
    externalId: string | null;
    occurredAt: Date;
    shiftDate: string;
    category: string;
    type: string;
    room: string | null;
    guest: string | null;
    rawText: string;
    summary: string;
    status: string;
    lang: string;
    confidence: number;
    flags: unknown;
  }): NormalizedEvent {
    return {
      id: r.id,
      hotelId: r.hotelId,
      sourceKind: r.sourceKind as NormalizedEvent['sourceKind'],
      externalId: r.externalId,
      occurredAt: r.occurredAt.toISOString(),
      shiftDate: r.shiftDate,
      category: r.category as NormalizedEvent['category'],
      type: r.type,
      room: r.room,
      guest: r.guest,
      rawText: r.rawText,
      summary: r.summary,
      status: r.status as NormalizedEvent['status'],
      lang: r.lang,
      confidence: r.confidence,
      flags: (r.flags as NormalizedEvent['flags']) ?? [],
    };
  }

  private async flushLogs(captured: ReturnType<typeof createRunLogger>['captured']) {
    if (captured.length === 0) return;
    await this.prisma.client.auditLog.createMany({
      data: captured.map((c) => ({
        hotelId: c.hotelId,
        shiftDate: c.shiftDate,
        runId: c.runId,
        stage: c.stage,
        level: c.level,
        message: c.message,
        contextJson: (c.contextJson as object) ?? undefined,
        at: c.at,
      })),
    });
  }
}
