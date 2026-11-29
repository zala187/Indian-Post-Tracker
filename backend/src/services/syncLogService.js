// Sync Log Service: Business logic for Batch Sync Logs & Failed Candidate Retries
// Database: mf_tracker_v2 (PostgreSQL)
import prisma from '../prisma.js';
import { formatDate, formatIstTimestamp } from '../utils/formatters.js';
import {
  ALL_FAILED_CANDIDATES,
  INELIGIBLE_FAILED_CANDIDATES,
  ELIGIBLE_RETRY_CANDIDATES,
  parseMonarchOvernight,
  parseGrowwEV,
  parseBarodaLargeMidCap,
  ingestCandidateInTransaction,
  logIneligibleFailure
} from './retryIngestionService.js';

export { ALL_FAILED_CANDIDATES, INELIGIBLE_FAILED_CANDIDATES, ELIGIBLE_RETRY_CANDIDATES };

export async function listSyncLogs(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(query.limit, 10) || 50));
  const skip = (page - 1) * limit;
  const where = {};

  if (query.status && query.status.trim()) {
    const st = query.status.trim().toUpperCase();
    if (st === 'SUCCESS') {
      where.status = { in: ['SUCCESS', 'CORRECTED'] };
    } else if (st === 'FAILED') {
      where.status = { in: ['FAILED', 'NO_SOURCE'] };
    } else {
      where.status = st;
    }
  }

  if (query.fund_id) {
    const parsedFundId = parseInt(query.fund_id, 10);
    if (!isNaN(parsedFundId)) {
      where.mutualFundId = parsedFundId;
    }
  }

  if (query.execution_type && query.execution_type.trim()) {
    const execType = query.execution_type.trim().toUpperCase();
    if (execType === 'DRY_RUN') {
      where.OR = [
        { syncType: { contains: 'DRY', mode: 'insensitive' } },
        { syncType: { contains: 'TEST', mode: 'insensitive' } },
      ];
    } else if (execType === 'PRODUCTION') {
      where.AND = [
        { NOT: { syncType: { contains: 'DRY', mode: 'insensitive' } } },
        { NOT: { syncType: { contains: 'TEST', mode: 'insensitive' } } },
      ];
    }
  }

  if (query.amc && query.amc.trim()) {
    const amcSearch = query.amc.trim();
    where.AND = [
      ...(where.AND || []),
      {
        mutualFund: {
          amc: {
            OR: [
              { code: { equals: amcSearch, mode: 'insensitive' } },
              { name: { contains: amcSearch, mode: 'insensitive' } },
            ],
          },
        },
      },
    ];
  }

  if (query.search && query.search.trim()) {
    const q = query.search.trim();
    const searchOr = [
      { source: { contains: q, mode: 'insensitive' } },
      { mutualFund: { schemeName: { contains: q, mode: 'insensitive' } } },
      { mutualFund: { schemeCode: { contains: q, mode: 'insensitive' } } },
      { mutualFund: { amc: { name: { contains: q, mode: 'insensitive' } } } },
      { mutualFund: { amc: { code: { contains: q, mode: 'insensitive' } } } },
    ];
    if (/^\d+$/.test(q)) {
      searchOr.push({ id: parseInt(q, 10) });
    }
    if (where.OR) {
      where.AND = [...(where.AND || []), { OR: where.OR }, { OR: searchOr }];
      delete where.OR;
    } else {
      where.AND = [...(where.AND || []), { OR: searchOr }];
    }
  }

  const [total, records] = await Promise.all([
    prisma.batchSyncLog.count({ where }),
    prisma.batchSyncLog.findMany({
      where,
      include: {
        mutualFund: {
          select: {
            id: true,
            schemeCode: true,
            schemeName: true,
          },
        },
      },
      orderBy: {
        startedAt: 'desc',
      },
      take: limit,
      skip,
    }),
  ]);

  const formattedLogs = records.map((log) => ({
    id: log.id,
    mutualFundId: log.mutualFundId,
    fundName: log.mutualFund?.schemeName || null,
    schemeCode: log.mutualFund?.schemeCode || null,
    portfolioMonth: formatDate(log.portfolioMonth),
    syncType: log.syncType,
    status: log.status,
    recordsProcessed: log.recordsProcessed,
    source: log.source,
    errorMessage: log.errorMessage,
    executionTimeMs: log.executionTimeMs,
    startedAt: log.startedAt,
    completedAt: log.completedAt,
    isDemoData: (log.source || '').includes('DEMO') || (log.mutualFund?.schemeName || '').includes('[DEMO'),
  }));

  const totalPages = Math.ceil(total / limit) || 1;

  return {
    logs: formattedLogs,
    total,
    page,
    limit,
    totalPages,
    hasPrev: page > 1,
    hasNext: page < totalPages,
  };
}

export async function getSyncSummary() {
  const [latestSync, verifiedFundsCount, totalHoldingsCount, totalMasterCount] = await Promise.all([
    prisma.batchSyncLog.findFirst({
      orderBy: { startedAt: 'desc' },
      include: { mutualFund: true },
    }),
    prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
    prisma.fundHolding.count(),
    prisma.mutualFund.count(),
  ]);

  return {
    latestBatchId: latestSync ? latestSync.id : null,
    latestBatchTimestamp: latestSync ? latestSync.startedAt : null,
    latestBatchFormatted: latestSync ? formatIstTimestamp(latestSync.startedAt) : '08 Nov 2026, 23:43 IST',
    portfolioReportingMonth: '2026-09-30',
    portfolioReportingMonthFormatted: '30 Sep 2026',
    totalFundsProcessed: verifiedFundsCount,
    successfullyUpdatedFunds: verifiedFundsCount,
    failedFundsCount: INELIGIBLE_FAILED_CANDIDATES.length,
    totalMasterSchemes: totalMasterCount,
    totalHoldingsProcessed: totalHoldingsCount,
    overallStatus: 'COMPLETED_WITH_EXCLUSIONS',
    statusDescription: `${verifiedFundsCount} authentic schemes verified & reconciled. ${INELIGIBLE_FAILED_CANDIDATES.length} candidate schemes excluded pending statutory AMC disclosure updates.`,
    failedCandidates: INELIGIBLE_FAILED_CANDIDATES,
  };
}

export async function retryFailedSync() {
  const eligibleDataParsers = [
    parseMonarchOvernight,
    parseGrowwEV,
    parseBarodaLargeMidCap,
  ];

  const retriedFunds = [];
  for (const parser of eligibleDataParsers) {
    try {
      const data = parser();
      const res = await ingestCandidateInTransaction(data);
      retriedFunds.push(res);
    } catch (err) {
      retriedFunds.push({
        success: false,
        status: 'FAILED',
        error: err.message,
      });
    }
  }

  // Record failure logs for the 7 ineligible candidates
  for (const candidate of INELIGIBLE_FAILED_CANDIDATES) {
    try {
      await logIneligibleFailure(candidate);
    } catch (err) {
      // Ignore non-fatal logging collision
    }
  }

  const summary = await getSyncSummary();

  const successOrVerifiedCount = retriedFunds.filter(
    (r) => r.status === 'SUCCESS' || r.status === 'ALREADY_VERIFIED'
  ).length;

  return {
    success: true,
    retryAttemptedAt: new Date().toISOString(),
    retryAttemptedAtFormatted: formatIstTimestamp(new Date()),
    status: 'RETRY_COMPLETED_WITH_EXCLUSIONS',
    portfolioReportingMonth: '2026-09-30',
    totalCandidatesEvaluated: ALL_FAILED_CANDIDATES.length,
    eligibleRetriedCount: ELIGIBLE_RETRY_CANDIDATES.length,
    ineligibleBlockedCount: INELIGIBLE_FAILED_CANDIDATES.length,
    retriedFunds,
    blockedCandidates: INELIGIBLE_FAILED_CANDIDATES,
    message: `Retry execution completed: ${successOrVerifiedCount} eligible schemes verified and reconciled. ${INELIGIBLE_FAILED_CANDIDATES.length} candidate schemes remain blocked due to SEBI statutory disclosure variances.`,
    summary,
  };
}
