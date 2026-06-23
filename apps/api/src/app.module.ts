import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { HotelsModule } from './hotels/hotels.module.js';
import { HandoverModule } from './handover/handover.module.js';
import { HealthController } from './health.controller.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        // Structured JSON in prod; pretty in dev. Every request carries a reqId.
        genReqId: (req) => (req.headers['x-request-id'] as string) ?? randomUUID(),
        level: process.env.LOG_LEVEL ?? 'info',
        transport:
          process.env.NODE_ENV === 'production'
            ? undefined
            : { target: 'pino-pretty', options: { singleLine: true } },
        redact: ['req.headers.authorization', 'req.body.password'],
      },
    }),
    PrismaModule,
    AuthModule,
    HotelsModule,
    HandoverModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
