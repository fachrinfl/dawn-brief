import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class HotelsService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    return this.prisma.client.hotel.findMany({
      orderBy: { name: 'asc' },
      include: {
        assets: { take: 1, orderBy: { createdAt: 'asc' } },
        _count: { select: { handovers: true, events: true } },
      },
    });
  }

  async get(id: string) {
    const hotel = await this.prisma.client.hotel.findUnique({
      where: { id },
      include: {
        assets: true,
        handovers: {
          orderBy: { shiftDate: 'desc' },
          select: { shiftDate: true, headline: true, generatedAt: true, runId: true },
        },
      },
    });
    if (!hotel) throw new NotFoundException(`Unknown hotel ${id}`);
    return hotel;
  }
}
