const client = require('./generated/client');

const globalForPrisma = globalThis;
const prisma =
  globalForPrisma.__dawnbrief_prisma ??
  new client.PrismaClient({ log: ['warn', 'error'] });

if (process.env.NODE_ENV !== 'production') globalForPrisma.__dawnbrief_prisma = prisma;

module.exports = Object.assign({}, client, { prisma });
