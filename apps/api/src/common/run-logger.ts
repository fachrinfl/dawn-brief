import { Logger } from '@nestjs/common';
import type { EngineLog } from '../handover/engine/index.js';

export interface CapturedLog {
  runId: string;
  hotelId: string;
  shiftDate: string | null;
  stage: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  contextJson: Record<string, unknown> | null;
  at: Date;
}

/**
 * Produces an EngineLog that (a) emits structured pino lines with the run's
 * identity baked in — hotel, night, run — and (b) buffers every entry so it can
 * be persisted to AuditLog. This is the trail another builder or an AI agent
 * follows to answer "why is this handover wrong?".
 */
export function createRunLogger(params: { runId: string; hotelId: string; shiftDate: string | null }) {
  const logger = new Logger('HandoverEngine');
  const captured: CapturedLog[] = [];

  const log: EngineLog = (stage, level, message, context) => {
    const base = { runId: params.runId, hotelId: params.hotelId, shiftDate: params.shiftDate, stage };
    const payload = { ...base, ...context };
    const line = `${message} ${JSON.stringify(payload)}`;
    if (level === 'error') logger.error(line);
    else if (level === 'warn') logger.warn(line);
    else if (level === 'debug') logger.debug(line);
    else logger.log(line);

    captured.push({
      runId: params.runId,
      hotelId: params.hotelId,
      shiftDate: (context?.shiftDate as string) ?? params.shiftDate,
      stage,
      level,
      message,
      contextJson: context ?? null,
      at: new Date(),
    });
  };

  return { log, captured };
}
