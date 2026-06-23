import { Module } from '@nestjs/common';
import { HotelsService } from './hotels.service.js';
import { HotelsController } from './hotels.controller.js';

@Module({
  providers: [HotelsService],
  controllers: [HotelsController],
})
export class HotelsModule {}
