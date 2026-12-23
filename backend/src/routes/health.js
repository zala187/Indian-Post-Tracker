// Health check and data freshness routes
import prisma from '../prisma.js';
import { formatDate, formatDisplayDate, formatIstTimestamp } from '../utils/formatters.js';

export async function getFreshnessMetadata() {
  const [maxNav, maxPortfolio, latestSync, verifiedCount, totalCount] = await Promise.all([
    prisma.mutualFund.aggregate({ _max: { navDate: true } }),
    prisma.fundHolding.aggregate({ _max: { portfolioMonth: true } }),
    prisma.batchSyncLog.findFirst({ orderBy: { startedAt: 'desc' } }),
    prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
    prisma.mutualFund.count(),
  ]);

  const navDateRaw = maxNav._max.navDate;
  const portfolioMonthRaw = maxPortfolio._max.portfolioMonth;
  const syncDateRaw = latestSync?.startedAt;

  const now = new Date();
  const currentDate = formatDate(now);
  const currentDateFormatted = formatDisplayDate(now);
  const latestPortfolioMonth = formatDate(portfolioMonthRaw);
  const latestPortfolioMonthFormatted = formatDisplayDate(portfolioMonthRaw);

  return {
    currentDate,
    currentDateFormatted,
    applicationTimestamp: now.toISOString(),
    latestNavDate: formatDate(navDateRaw),
    latestNavDateFormatted: formatDisplayDate(navDateRaw),
    latestPortfolioMonth,
    latestPortfolioMonthFormatted,
    lastSyncTimestamp: syncDateRaw ? syncDateRaw.toISOString() : null,
    lastSyncTimestampFormatted: formatIstTimestamp(syncDateRaw),
    portfolioVerificationNotice: latestPortfolioMonthFormatted
      ? `Latest verified portfolio disclosure: ${latestPortfolioMonthFormatted}`
      : 'No verified portfolio disclosure available yet',
    subsequentDisclosureStatus:
      'Subsequent monthly statutory portfolio disclosures are published by AMCs under SEBI Master Circular timelines.',
    verifiedSchemesCount: verifiedCount,
    totalSchemesCount: totalCount,
    isCurrentPortfolioVerified: verifiedCount > 0 && Boolean(portfolioMonthRaw),
  };
}

export default async function healthRoutes(fastify) {
  fastify.get('/health', async (request, reply) => {
    try {
      // Ping PostgreSQL through Prisma and get current database
      const dbResult = await prisma.$queryRaw`SELECT current_database() as db_name;`;
      const currentDb = dbResult[0]?.db_name || 'mf_tracker';

      return reply.code(200).send({
        status: 'healthy',
        service: 'mf-tracker-backend',
        timestamp: new Date().toISOString(),
        database: {
          status: 'connected',
          target: currentDb,
        },
        uptimeSeconds: Math.floor(process.uptime()),
        version: '1.0.0',
      });
    } catch (err) {
      request.log.error(err, 'Health check database probe failed');
      return reply.code(503).send({
        status: 'unhealthy',
        service: 'mf-tracker-backend',
        timestamp: new Date().toISOString(),
        database: {
          status: 'disconnected',
          error: 'Database connectivity check failed',
        },
        uptimeSeconds: Math.floor(process.uptime()),
      });
    }
  });

  fastify.get('/freshness', async (request, reply) => {
    try {
      const data = await getFreshnessMetadata();
      return reply.code(200).send({
        success: true,
        data,
      });
    } catch (err) {
      request.log.error(err, 'Failed to fetch freshness metadata');
      return reply.code(500).send({
        success: false,
        error: {
          message: 'Failed to retrieve data freshness metadata',
          code: 'FETCH_FRESHNESS_FAILED',
        },
      });
    }
  });
}
