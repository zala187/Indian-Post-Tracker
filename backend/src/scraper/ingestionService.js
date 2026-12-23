// Database Ingestion Service: Atomic snapshot upsert and sync logging
import prisma from '../prisma.js';

// Unresolved non-ISO placeholders quarantined by Task 3 (never auto-imported into fund_holdings)
export const QUARANTINED_ISIN_PLACEHOLDERS = new Set(['INEA102873IR', 'INE12F80PREF']);

/**
 * Upserts a verified monthly holdings snapshot for a mutual fund into mf_tracker_v2.
 * Executes atomically inside a Prisma transaction.
 */
export async function ingestFundHoldingsSnapshot({
  schemeCode,
  amcCode,
  amcName,
  schemeName,
  category,
  portfolioMonth,
  holdings = [],
  aumCrores = null,
  expenseRatio = null,
  fundManager = null,
  benchmark = null,
  exitLoad = null,
  turnoverRatio = null,
  planType = 'Direct',
  optionType = 'Growth',
  isin = null,
  portfolioStatus = 'PORTFOLIO_VERIFIED',
  sourceUrl,
  fileName = null,
  sheetName = null,
  sourceType = 'OFFICIAL_AMC_DISCLOSURE',
  executionTimeMs = 0,
}) {
  const startTime = Date.now();
  const targetDate = new Date(`${portfolioMonth}T00:00:00.000Z`);

  return await prisma.$transaction(async (tx) => {
    // 1. Ensure AMC exists
    let amc = await tx.amc.findUnique({ where: { code: amcCode } });
    if (!amc) {
      amc = await tx.amc.create({
        data: {
          code: amcCode,
          name: amcName || amcCode,
        },
      });
    }

    // 2. Ensure Mutual Fund scheme exists & update all verified financial metadata
    const fundData = {
      schemeName: schemeName.replace(' [DEMO FIXTURE]', ''),
      portfolioStatus,
      planType,
      optionType,
      ...(category ? { category } : {}),
      ...(isin ? { isin } : {}),
      ...(aumCrores !== null && aumCrores !== undefined ? { aumCrores } : {}),
      ...(expenseRatio !== null && expenseRatio !== undefined ? { expenseRatio } : {}),
      ...(fundManager ? { fundManager } : {}),
      ...(benchmark ? { benchmark } : {}),
      ...(exitLoad ? { exitLoad } : {}),
      ...(turnoverRatio !== undefined ? { turnoverRatio } : {}),
    };

    let fund = await tx.mutualFund.findUnique({ where: { schemeCode } });
    if (!fund) {
      fund = await tx.mutualFund.create({
        data: {
          schemeCode,
          amcId: amc.id,
          category: category || 'Equity Scheme',
          ...fundData,
        },
      });
    } else {
      fund = await tx.mutualFund.update({
        where: { id: fund.id },
        data: fundData,
      });
    }

    // Exclude Task 3 quarantined placeholders from holding ingestion
    const eligibleHoldings = holdings.filter((h) => {
      const code = String(h?.isin || '').trim().toUpperCase();
      return code && !QUARANTINED_ISIN_PLACEHOLDERS.has(code);
    });

    // 3. Upsert all securities in bulk/iterative mode
    const securityMap = new Map();
    for (const h of eligibleHoldings) {
      if (!securityMap.has(h.isin)) {
        const sec = await tx.security.upsert({
          where: { isin: h.isin },
          update: {
            name: h.name,
            assetType: h.assetType,
            sector: h.sector || undefined,
            creditRating: h.creditRating || undefined,
          },
          create: {
            isin: h.isin,
            name: h.name,
            assetType: h.assetType,
            sector: h.sector || null,
            creditRating: h.creditRating || null,
          },
        });
        securityMap.set(h.isin, sec);
      }
    }

    // 4. Atomic Snapshot Replacement for this exact portfolio month
    // Delete existing holdings ONLY for this fund and this exact portfolioMonth
    await tx.fundHolding.deleteMany({
      where: {
        mutualFundId: fund.id,
        portfolioMonth: targetDate,
      },
    });

    // 5. Aggregate holdings by securityId to ensure uniqueness per (fundId, securityId, portfolioMonth)
    const aggregatedMap = new Map();
    for (const h of eligibleHoldings) {
      const sec = securityMap.get(h.isin);
      if (!sec) continue;

      if (!aggregatedMap.has(sec.id)) {
        aggregatedMap.set(sec.id, {
          mutualFundId: fund.id,
          securityId: sec.id,
          portfolioMonth: targetDate,
          quantity: h.quantity !== null && h.quantity !== undefined ? h.quantity : null,
          marketValueInInr: h.marketValueInInr,
          percentageOfNav: h.percentageOfNav,
        });
      } else {
        const existing = aggregatedMap.get(sec.id);
        if (h.quantity !== null && h.quantity !== undefined) {
          existing.quantity = (existing.quantity || 0) + h.quantity;
        }
        existing.marketValueInInr = existing.marketValueInInr + h.marketValueInInr;
        existing.percentageOfNav = Math.round(((existing.percentageOfNav || 0) + (h.percentageOfNav || 0)) * 1000) / 1000;
      }
    }

    const holdingRecords = Array.from(aggregatedMap.values());
    const createRes = await tx.fundHolding.createMany({
      data: holdingRecords,
    });
    const insertedCount = createRes.count;

    const duration = executionTimeMs || Date.now() - startTime;

    // 6. Record execution in batch_sync_logs with full source, file, and URL provenance
    let sourceString = `${sourceType} [${sourceUrl || 'Disk'}]`;
    if (fileName) {
      sourceString = `${fileName}${sheetName ? ` [${sheetName}]` : ''} | ${sourceUrl || ''}`.trim();
    }
    if (sourceString.length > 255) {
      sourceString = sourceString.slice(0, 255);
    }

    const syncLog = await tx.batchSyncLog.create({
      data: {
        mutualFundId: fund.id,
        portfolioMonth: targetDate,
        syncType: 'MONTHLY_HOLDINGS',
        status: 'SUCCESS',
        recordsProcessed: insertedCount,
        source: sourceString,
        executionTimeMs: duration,
        completedAt: new Date(),
      },
    });

    return {
      fundId: fund.id,
      schemeCode: fund.schemeCode,
      schemeName: fund.schemeName,
      portfolioMonth,
      holdingsCount: insertedCount,
      logId: syncLog.id,
    };
  });
}

/**
 * Records an unavailable/failed scheme execution in batch_sync_logs.
 */
export async function logSyncFailure({
  schemeCode,
  portfolioMonth = '2026-09-30',
  status = 'NO_SOURCE',
  reason,
  sourceUrl = null,
}) {
  const targetDate = new Date(`${portfolioMonth}T00:00:00.000Z`);

  // Try finding fund if it exists in DB
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: String(schemeCode).trim() },
  });

  return await prisma.batchSyncLog.create({
    data: {
      mutualFundId: fund ? fund.id : null,
      portfolioMonth: targetDate,
      syncType: 'MONTHLY_HOLDINGS',
      status,
      recordsProcessed: 0,
      source: sourceUrl ? `AMC Source [${sourceUrl}]` : 'Source Registry',
      errorMessage: reason,
      completedAt: new Date(),
    },
  });
}
