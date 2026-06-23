import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { HandoverService } from './handover.service.js';
import { GenerateDto, IngestDto } from './dto.js';

@UseGuards(JwtAuthGuard)
@Controller()
export class HandoverController {
  constructor(private readonly handover: HandoverService) {}

  /** Ingest structured + free-text input (data, not files). */
  @Post('ingest')
  ingest(@Body() dto: IngestDto) {
    return this.handover.ingest(dto);
  }

  @Post('hotels/:hotelId/handovers/generate')
  generate(@Param('hotelId') hotelId: string, @Body() dto: GenerateDto) {
    return this.handover.generate(hotelId, dto.shiftDate);
  }

  @Get('hotels/:hotelId/handovers/latest')
  latest(@Param('hotelId') hotelId: string) {
    return this.handover.getLatest(hotelId);
  }

  @Get('hotels/:hotelId/handovers')
  list(@Param('hotelId') hotelId: string) {
    return this.handover.listForHotel(hotelId);
  }

  @Get('hotels/:hotelId/handovers/:shiftDate')
  byDate(@Param('hotelId') hotelId: string, @Param('shiftDate') shiftDate: string) {
    return this.handover.getByDate(hotelId, shiftDate);
  }

  /** Provenance: every structured log line for a run — which hotel, night, why. */
  @Get('runs/:runId/logs')
  runLogs(@Param('runId') runId: string) {
    return this.handover.runLogs(runId);
  }
}
