import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { HotelsService } from './hotels.service.js';

@UseGuards(JwtAuthGuard)
@Controller('hotels')
export class HotelsController {
  constructor(private readonly hotels: HotelsService) {}

  @Get()
  list() {
    return this.hotels.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.hotels.get(id);
  }
}
