// Prisma Client Singleton Instance
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

const activeUrl = process.env.APP_DATABASE_URL || process.env.DATABASE_URL;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(activeUrl ? { datasources: { db: { url: activeUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
