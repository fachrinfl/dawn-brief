// Re-export a singleton Prisma client + all generated types.
// The generated client lives in ../generated/client (run `pnpm db:generate`).
import { PrismaClient } from '../generated/client/index.js';

export * from '../generated/client/index.js';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['warn', 'error'] : ['warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
