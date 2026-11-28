// Prisma Client Singleton — compatible with @prisma/client ^6.x
//
// URL resolution order (first defined wins):
//   1. APP_DATABASE_URL  — least-privilege app role (set in backend/.env for local dev)
//   2. DATABASE_URL      — platform-standard variable (set automatically by Render/Heroku/etc.)
//
// PrismaClient is configured via `datasourceUrl` — the single-string
// shorthand introduced in Prisma 5 and documented in Prisma 6 (PrismaClientOptions).
// This overrides whatever url is in schema.prisma at runtime without touching the file.

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

// ── URL resolution ──────────────────────────────────────────────────────────
const resolvedUrl = process.env.APP_DATABASE_URL || process.env.DATABASE_URL;
const resolvedSource = process.env.APP_DATABASE_URL
  ? 'APP_DATABASE_URL'
  : process.env.DATABASE_URL
    ? 'DATABASE_URL'
    : null;

if (!resolvedUrl || resolvedUrl.trim() === '') {
  const msg =
    '\n================================================================================\n' +
    '[FATAL DATABASE ERROR] No database URL is configured.\n' +
    '  Local dev  → set APP_DATABASE_URL in backend/.env (least-privilege role)\n' +
    '  Production → set DATABASE_URL in the Render environment variables panel\n' +
    '================================================================================\n';
  console.error(msg);
  throw new Error(
    '[FATAL DATABASE ERROR] Neither APP_DATABASE_URL nor DATABASE_URL is set.'
  );
}

// ── Client construction ─────────────────────────────────────────────────────
// `datasourceUrl` (Prisma ≥5) is the canonical way to pass a connection URL
// programmatically. It is equivalent to datasources.db.url but does not
// require knowing the datasource name defined in schema.prisma.
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: resolvedUrl,
    log:
      process.env.NODE_ENV === 'development'
        ? ['warn', 'error']
        : ['error'],
  });

// ── Singleton caching (dev hot-reload guard) ────────────────────────────────
// Only cache on globalThis in non-production so hot module reloads during
// development reuse the same connection pool instead of opening a new one
// on every file change.
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Log which variable was used — value is never printed.
console.log(`[prisma] datasource resolved from: ${resolvedSource}`);

export default prisma;
