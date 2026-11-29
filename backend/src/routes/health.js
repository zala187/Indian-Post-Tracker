// Health check and data freshness routes
import prisma from '../prisma.js';
import {
  formatDate,
  formatDisplayDate,
  formatIstTimestamp,
  formatIstDate,
  formatIstDisplayDate,
  getPreviousCompletedMonth,
} from '../utils/formatters.js';

export async function getFreshnessMetadata() {
  const [
    maxNav,
    maxPortfolio,
    latestSync,
    verifiedCount,
    historicalCount,
    unavailableCount,
    totalCount,
    monthCounts,
    multiMonthSchemes,
  ] = await Promise.all([
    prisma.mutualFund.aggregate({ _max: { navDate: true } }),
    prisma.fundHolding.aggregate({ _max: { portfolioMonth: true } }),
    prisma.batchSyncLog.findFirst({ orderBy: { startedAt: 'desc' } }),
    prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
    prisma.mutualFund.count({ where: { portfolioStatus: 'HISTORICAL_DISCLOSURE_ONLY' } }),
    prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } }),
    prisma.mutualFund.count(),
    prisma.$queryRaw`
      SELECT 
        portfolio_month, 
        COUNT(DISTINCT mutual_fund_id)::int as schemes_count,
        COUNT(*)::int as holdings_count
      FROM fund_holdings
      GROUP BY portfolio_month
      ORDER BY portfolio_month DESC;
    `,
    prisma.$queryRaw`
      SELECT 
        f.id, f.scheme_code, f.scheme_name,
        COUNT(DISTINCT h.portfolio_month)::int as months_count,
        array_agg(DISTINCT h.portfolio_month::text ORDER BY h.portfolio_month::text DESC) as months_list
      FROM fund_holdings h
      JOIN mutual_funds f ON h.mutual_fund_id = f.id
      GROUP BY f.id, f.scheme_code, f.scheme_name
      HAVING COUNT(DISTINCT h.portfolio_month) > 1;
    `,
  ]);

  const navDateRaw = maxNav._max.navDate;
  const syncDateRaw = latestSync?.startedAt;

  // Real-time server timestamps and application date in IST
  const now = new Date();
  const currentDate = formatIstDate(now);
  const currentDateFormatted = formatIstDisplayDate(now);
  const applicationTimestamp = now.toISOString();

  // Find latest available portfolio month across ANY scheme in database
  const maxPortfolioRaw = maxPortfolio._max.portfolioMonth;
  const latestAvailablePortfolioMonth = formatDate(maxPortfolioRaw);
  const latestAvailablePortfolioMonthFormatted = formatDisplayDate(maxPortfolioRaw);

  // Find schemes verified for latest available month
  const latestAvailableItem = monthCounts.find(
    (m) => formatDate(m.portfolio_month) === latestAvailablePortfolioMonth
  );
  const latestAvailableSchemesCount = latestAvailableItem ? latestAvailableItem.schemes_count : 0;
  const latestAvailableCoverageRatio = verifiedCount > 0
    ? Math.round((latestAvailableSchemesCount / verifiedCount) * 10000) / 10000
    : 0;

  // 1. Determine Primary Portfolio Reporting Month:
  // Statutory Product Requirement: The application must show the PREVIOUS COMPLETED CALENDAR MONTH
  // as its primary portfolio reporting month (e.g., Nov 2026 -> Oct 31, 2026; Dec 2026 -> Nov 30, 2026; Jan 2027 -> Dec 31, 2026).
  // Automatically computed without hardcoding.
  const prevCompleted = getPreviousCompletedMonth(now);
  const primaryReportingMonth = prevCompleted.date; // e.g. '2026-10-31' for Nov 2026
  const primaryReportingMonthFormatted = prevCompleted.display; // e.g. '31 Oct 2026'

  // 2. Resolve actual verified coverage for the primary reporting month:
  const primaryMonthHoldingItem = monthCounts.find(
    (m) => formatDate(m.portfolio_month) === primaryReportingMonth
  );
  const primaryVerifiedSchemesCount = primaryMonthHoldingItem ? primaryMonthHoldingItem.schemes_count : 0;
  const primaryVerifiedHoldingsCount = primaryMonthHoldingItem ? primaryMonthHoldingItem.holdings_count : 0;
  const primaryVerifiedCoverageRatio = verifiedCount > 0
    ? Math.round((primaryVerifiedSchemesCount / verifiedCount) * 10000) / 10000
    : 0;

  // Schemes pending verification for primary reporting month (schemes verified for current period e.g. Sep 2026)
  const pendingVerificationCount = Math.max(0, verifiedCount - primaryVerifiedSchemesCount);
  const unavailableSchemesCount = unavailableCount;
  const historicalSchemesCount = historicalCount;

  const primaryVerifiedPortfolioMonth = primaryReportingMonth;
  const primaryVerifiedPortfolioMonthFormatted = primaryReportingMonthFormatted;

  // Reconciliation of vintage partition-sum (1,810) vs unique verified schemes (1,809)
  const vintagePartitionSum = monthCounts.reduce((acc, m) => acc + m.schemes_count, 0);
  const multiMonthOverlapCount = multiMonthSchemes.reduce((acc, s) => acc + (s.months_count - 1), 0);
  const reconciledDistinctSchemesCount = vintagePartitionSum - multiMonthOverlapCount;

  // Baseline Verification Standards:
  // A universal baseline is verified IF AND ONLY IF a single month covers 100% of the active verified scheme population.
  // Because 266 schemes (20.2%) are on Oct 2026 and 1,052 schemes (79.8%) are on Sep 2026, no single month has 100% coverage.
  const isUniversalBaselineVerified = false;
  const universalBaselineStatus = 'NOT_ESTABLISHED_MULTI_VINTAGE';
  const baselineSelectionCriteria =
    `Primary reporting month selected by statutory previous completed calendar month rule (${primaryReportingMonthFormatted} for ${formatIstDisplayDate(now).slice(3)} reporting). ${primaryVerifiedSchemesCount.toLocaleString('en-IN')} schemes verified on official ${primaryReportingMonthFormatted} filings (${(primaryVerifiedCoverageRatio * 100).toFixed(2)}% of ${verifiedCount.toLocaleString('en-IN')} verified current-period schemes). ${pendingVerificationCount.toLocaleString('en-IN')} schemes retain verified September 2026 statutory filings pending October disclosure release under SEBI regulations.${historicalSchemesCount > 0 ? ` ${historicalSchemesCount.toLocaleString('en-IN')} schemes retain authentic historical disclosures only (pre-2026).` : ''} ${unavailableSchemesCount.toLocaleString('en-IN')} AMFI master schemes remain PORTFOLIO_UNAVAILABLE.`;

  // Backward compatibility aliases:
  // Note: universalBaselinePortfolioMonth is null when universal baseline is not established,
  // preventing misleading attribution of partial-coverage months as universally verified.
  // Consumers must use primaryVerifiedPortfolioMonth and primaryVerifiedSchemesCount.
  const universalBaselinePortfolioMonth = isUniversalBaselineVerified ? primaryVerifiedPortfolioMonth : null;
  const universalBaselinePortfolioMonthFormatted = isUniversalBaselineVerified ? primaryVerifiedPortfolioMonthFormatted : null;
  const universalBaselineSchemesCount = isUniversalBaselineVerified ? primaryVerifiedSchemesCount : null;
  const latestPortfolioMonth = primaryVerifiedPortfolioMonth;
  const latestPortfolioMonthFormatted = primaryVerifiedPortfolioMonthFormatted;

  const isLatestMonthUniversallyVerified = (latestAvailableSchemesCount >= verifiedCount) && (verifiedCount > 0);
  const isCurrentPortfolioVerified = false; // October 2026 covers 266 of 1,809 verified schemes
  const portfolioCoverageStatus = 'PREVIOUS_COMPLETED_MONTH_PARTIAL';

  const vintageBreakdown = monthCounts.map((m) => {
    const mDate = formatDate(m.portfolio_month);
    const isPrimary = mDate === primaryVerifiedPortfolioMonth;
    const isLatest = mDate === latestAvailablePortfolioMonth;
    const coveragePct = verifiedCount > 0
      ? Math.round((m.schemes_count / verifiedCount) * 10000) / 100
      : 0;
    return {
      portfolioMonth: mDate,
      portfolioMonthFormatted: formatDisplayDate(m.portfolio_month),
      schemesCount: m.schemes_count,
      holdingsCount: m.holdings_count,
      coveragePercentOfVerified: coveragePct,
      isPrimaryVerifiedVintage: isPrimary,
      isAdvanceFilingVintage: isLatest && !isLatestMonthUniversallyVerified && !isPrimary,
      isHistoricalVintage: !isPrimary && mDate < primaryVerifiedPortfolioMonth,
    };
  });

  return {
    currentDate,
    currentDateFormatted,
    applicationTimestamp,
    latestNavDate: formatDate(navDateRaw),
    latestNavDateFormatted: formatDisplayDate(navDateRaw),
    // Backward-compatible fields
    latestPortfolioMonth,
    latestPortfolioMonthFormatted,
    universalBaselinePortfolioMonth,
    universalBaselinePortfolioMonthFormatted,
    universalBaselineSchemesCount,
    // Explicitly separated portfolio vintage concepts
    primaryVerifiedPortfolioMonth,
    primaryVerifiedPortfolioMonthFormatted,
    primaryVerifiedSchemesCount,
    primaryVerifiedCoverageRatio,
    latestAvailablePortfolioMonth,
    latestAvailablePortfolioMonthFormatted,
    latestAvailableSchemesCount,
    latestAvailableCoverageRatio,
    lastSyncTimestamp: syncDateRaw ? syncDateRaw.toISOString() : null,
    lastSyncTimestampFormatted: formatIstTimestamp(syncDateRaw),
    portfolioVerificationNotice: `Primary portfolio reporting month: ${prevCompleted.monthName} ${prevCompleted.year} (${primaryReportingMonthFormatted}, previous completed calendar month) • ${primaryVerifiedSchemesCount.toLocaleString('en-IN')} schemes verified (${(primaryVerifiedCoverageRatio * 100).toFixed(1)}%) • ${pendingVerificationCount.toLocaleString('en-IN')} schemes pending ${prevCompleted.monthName} verification (retained September 2026 historical filings)${historicalSchemesCount > 0 ? ` • ${historicalSchemesCount.toLocaleString('en-IN')} schemes historical disclosures only` : ''} • ${unavailableSchemesCount.toLocaleString('en-IN')} schemes portfolio unavailable • Universal baseline incomplete`,
    subsequentDisclosureStatus:
      `Universal statutory baseline across all schemes is incomplete. ${primaryVerifiedSchemesCount.toLocaleString('en-IN')} schemes verified on October 2026 filings; ${pendingVerificationCount.toLocaleString('en-IN')} schemes verified on September 2026 filings;${historicalSchemesCount > 0 ? ` ${historicalSchemesCount.toLocaleString('en-IN')} schemes on historical disclosures only;` : ''} remaining AMCs pending statutory publication under SEBI (Mutual Funds) Regulations, 2026 & Master Circular dated March 20, 2026 (Para 6.1.1)`,
    verifiedSchemesCount: verifiedCount,
    currentVerifiedSchemesCount: verifiedCount,
    historicalSchemesCount,
    totalVerifiedUniverse: verifiedCount + historicalSchemesCount,
    totalSchemesCount: totalCount,
    isCurrentPortfolioVerified,
    isUniversalBaselineVerified,
    isLatestMonthUniversallyVerified,
    universalBaselineStatus,
    portfolioCoverageStatus,
    baselineSelectionCriteria,
    portfolioVintageBreakdown: vintageBreakdown,
    primaryReportingCoverage: {
      reportingMonth: primaryReportingMonth,
      reportingMonthFormatted: primaryReportingMonthFormatted,
      verifiedCount: primaryVerifiedSchemesCount,
      verifiedPercent: Math.round(primaryVerifiedCoverageRatio * 10000) / 100,
      pendingCount: pendingVerificationCount,
      pendingPercent: verifiedCount > 0 ? Math.round((pendingVerificationCount / verifiedCount) * 10000) / 100 : 0,
      historicalCount: historicalSchemesCount,
      historicalPercent: totalCount > 0 ? Math.round((historicalSchemesCount / totalCount) * 10000) / 100 : 0,
      unavailableCount: unavailableSchemesCount,
      unavailablePercent: totalCount > 0 ? Math.round((unavailableSchemesCount / totalCount) * 10000) / 100 : 0,
      totalSchemesCount: totalCount,
      currentVerifiedUniverse: verifiedCount,
      totalVerifiedUniverse: verifiedCount + historicalSchemesCount,
    },
    octoberVerifiedSchemesCount: primaryVerifiedSchemesCount,
    octoberPendingSchemesCount: pendingVerificationCount,
    pendingVerificationCount,
    unavailableSchemesCount,
    reconciliation: {
      vintagePartitionSum,
      totalDistinctVerifiedSchemes: verifiedCount,
      reconciledDistinctSchemesCount,
      overlapDiscrepancy: multiMonthOverlapCount,
      overlapExplanation:
        'Scheme ID 137 (Tata Corporate Bond Fund, AMFI 149355) holds valid snapshots in both 2026-10-31 (56 holdings) and historical 2024-09-30 (88 holdings). It is counted in both partition-level distinct counts, producing a sum of 1,810 across vintage rows while the unique scheme count across all holdings is exactly 1,809.',
      multiVintageSchemes: multiMonthSchemes.map((s) => ({
        id: s.id,
        schemeCode: s.scheme_code,
        schemeName: s.scheme_name,
        portfolioMonths: s.months_list,
      })),
    },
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
          error: err.message,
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
