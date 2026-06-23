import { Module } from '@nestjs/common';
import { HandoverService } from './handover.service.js';
import { HandoverController } from './handover.controller.js';

@Module({
  providers: [HandoverService],
  controllers: [HandoverController],
})
export class HandoverModule {}
