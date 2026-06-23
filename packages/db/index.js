// CommonJS entry: wraps the generated Prisma client with a singleton + re-exports
// all generated types/values. Plain JS so no build step is needed for this package;
// the generated client ships its own .d.ts (see index.d.ts).
const client = require('./generated/client');

const globalForPrisma = globalThis;
const prisma =
  globalForPrisma.__dawnbrief_prisma ??
  new client.PrismaClient({ log: ['warn', 'error'] });

if (process.env.NODE_ENV !== 'production') globalForPrisma.__dawnbrief_prisma = prisma;

module.exports = Object.assign({}, client, { prisma });
