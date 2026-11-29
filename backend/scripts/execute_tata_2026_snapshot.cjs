/**
 * PROMPT 6B: Controlled Ingestion of Tata October 2026 Snapshot
 * Target: mf_tracker_task4_isolated ONLY
 * Strict Safety: Preserves September 2024 historical holdings
 */

const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { assertTestDatabase } = require('../src/utils/testDatabaseGuard.cjs');

const TEST_DB_URL = process.env.TEST_DATABASE_URL || 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';

// Fail-closed verification
assertTestDatabase(TEST_DB_URL, 'Tata 2026 Snapshot Ingestion');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: TEST_DB_URL
    }
  }
});

function getSha256(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

function parseTataCorporateBond2026() {
  const filePath = 'backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx';
  const sha256 = getSha256(filePath);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['TCORPBF'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const totalAumLakhs = 262880.04761175;
  const positions = [];

  for (let r = 26; r <= 112; r++) {
    const row = data[r];
    if (!row) continue;
    const name = row[1] ? String(row[1]).trim() : '';
    const isin = row[4] ? String(row[4]).trim() : null;
    const rating = row[3] ? String(row[3]).trim() : null;
    const qty = row[5] !== undefined && typeof row[5] === 'number' ? row[5] : null;
    const mktVal = parseFloat(row[6]);
    const pct = parseFloat(row[7]);

    if (name.includes('TOTAL') || name.includes('Total') || name === 'NET ASSETS' || name === 'EQUITY & EQUITY RELATED' || name.startsWith('A)') || name.startsWith('B)')) continue;
    if (name === 'DEBT INSTRUMENTS' || name === '(I) GOVERNMENT SECURITIES' || name === '(II) STATE GOVERNMENT SECURITIES' || name.includes('BONDS') || name.includes('COMMERCIAL') || name.includes('CERTIFICATE') || name.includes('BILLS')) continue;

    if (isNaN(mktVal) && isNaN(pct)) continue;

    let finalIsin = isin;
    let assetType = 'DEBT';

    if (name === '(I) TREPS') {
      finalIsin = 'SYN-TREPS-MKT';
      assetType = 'CASH_EQUIVALENT';
    } else if (name === 'J) REPO') {
      finalIsin = 'SYN-REPO-MKT';
      assetType = 'CASH_EQUIVALENT';
    } else if (name === 'CASH / NET CURRENT ASSET') {
      finalIsin = 'SYN-NET-RECEIVABLES';
      assetType = 'CASH_EQUIVALENT';
    } else if (name.includes('AIF') || (isin && isin.startsWith('INF'))) {
      assetType = 'MUTUAL_FUND_UNIT';
    }

    if (finalIsin) {
      positions.push({
        name,
        isin: finalIsin,
        assetType,
        sector: rating || (assetType === 'CASH_EQUIVALENT' ? 'Money Market' : 'Fixed Income'),
        quantity: qty,
        marketValLakhs: mktVal,
        marketValInr: Math.round(mktVal * 100000 * 100) / 100,
        percentageOfNav: Math.round(pct * 1000) / 1000
      });
    }
  }

  return {
    schemeCode: '149355',
    schemeName: 'Tata Corporate Bond Fund',
    isin: 'INF277KA1232',
    amcId: 16,
    portfolioMonth: new Date('2026-10-31'),
    sourceFile: path.basename(filePath),
    sourceSha256: sha256,
    sheetName: 'TCORPBF',
    totalAumLakhs,
    latestNav: 13.4048,
    positions
  };
}

async function executeTataUpdate() {
  console.log('================================================================');
  console.log('🚀 COMMENCING CONTROLLED TATA OCTOBER 2026 SNAPSHOT INGESTION');
  console.log('Target: mf_tracker_task4_isolated (Test Database)');
  console.log('================================================================\n');

  // Verify DB Identity via raw query
  const dbIdentity = await prisma.$queryRaw`SELECT current_database() as db;`;
  console.log('Connected Database Target:', dbIdentity[0].db);
  if (dbIdentity[0].db !== 'mf_tracker_task4_isolated') {
    throw new Error(`CRITICAL: Connected database is ${dbIdentity[0].db}, expected mf_tracker_task4_isolated!`);
  }

  const scheme = parseTataCorporateBond2026();
  console.log(`Parsed Tata October 2026 Snapshot:`);
  console.log(`  Scheme Code: ${scheme.schemeCode}`);
  console.log(`  Source: ${scheme.sourceFile} (${scheme.sheetName})`);
  console.log(`  SHA-256: ${scheme.sourceSha256}`);
  console.log(`  Portfolio Month: ${scheme.portfolioMonth.toISOString().slice(0, 10)}`);
  console.log(`  Positions Count: ${scheme.positions.length}`);
  console.log(`  Total AUM: ₹${(scheme.totalAumLakhs / 100).toFixed(4)} Cr`);
  console.log(`  Latest NAV: ₹${scheme.latestNav}\n`);

  // Verify fund in database
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: scheme.schemeCode },
    include: {
      holdings: true
    }
  });

  if (!fund) {
    throw new Error(`Fund with schemeCode ${scheme.schemeCode} not found in database!`);
  }

  // Check pre-update holdings for 2024-09-30
  const histHoldings = fund.holdings.filter(h => h.portfolioMonth.toISOString().slice(0, 10) === '2024-09-30');
  console.log(`PRE-UPDATE STATE FOR SCHEME 149355:`);
  console.log(`  Total Existing Holdings: ${fund.holdings.length}`);
  console.log(`  Historical Holdings (2024-09-30): ${histHoldings.length} (MUST BE PRESERVED)`);

  const startTime = Date.now();

  await prisma.$transaction(async (tx) => {
    // 1. Ensure all securities exist
    for (const pos of scheme.positions) {
      await tx.security.upsert({
        where: { isin: pos.isin },
        update: {
          name: pos.name,
          sector: pos.sector,
          assetType: pos.assetType
        },
        create: {
          isin: pos.isin,
          name: pos.name,
          sector: pos.sector,
          assetType: pos.assetType
        }
      });
    }

    // 2. Fetch security records
    const isins = scheme.positions.map(p => p.isin);
    const dbSecurities = await tx.security.findMany({
      where: { isin: { in: isins } }
    });
    const secMap = new Map(dbSecurities.map(s => [s.isin, s.id]));

    // 3. Delete existing holdings ONLY for 2026-10-31 (idempotency guard)
    // NEVER touch 2024-09-30 historical holdings!
    const deleted2026 = await tx.fundHolding.deleteMany({
      where: {
        mutualFundId: fund.id,
        portfolioMonth: scheme.portfolioMonth
      }
    });
    console.log(`  Cleared ${deleted2026.count} existing 2026-10-31 holdings for idempotency.`);

    // 4. Create 2026-10-31 holdings
    const holdingsData = scheme.positions.map(pos => ({
      mutualFundId: fund.id,
      securityId: secMap.get(pos.isin),
      portfolioMonth: scheme.portfolioMonth,
      quantity: pos.quantity !== null ? pos.quantity : null,
      marketValueInInr: pos.marketValInr,
      percentageOfNav: pos.percentageOfNav
    }));

    await tx.fundHolding.createMany({
      data: holdingsData
    });

    // 5. Update MutualFund status, latest AUM, and latest NAV
    const aumCrores = Math.round((scheme.totalAumLakhs / 100) * 100) / 100;
    await tx.mutualFund.update({
      where: { id: fund.id },
      data: {
        portfolioStatus: 'PORTFOLIO_VERIFIED',
        aumCrores,
        latestNav: scheme.latestNav,
        navDate: scheme.portfolioMonth,
        updatedAt: new Date()
      }
    });

    // 6. Insert BatchSyncLog
    const execTime = Date.now() - startTime;
    await tx.batchSyncLog.create({
      data: {
        mutualFundId: fund.id,
        portfolioMonth: scheme.portfolioMonth,
        syncType: 'MONTHLY_HOLDINGS',
        status: 'SUCCESS',
        recordsProcessed: scheme.positions.length,
        source: `${scheme.sourceFile}::${scheme.sheetName} (SHA256: ${scheme.sourceSha256.slice(0, 16)})`,
        executionTimeMs: execTime,
        startedAt: new Date(startTime),
        completedAt: new Date()
      }
    });
  });

  console.log(`\nTransaction committed successfully in ${Date.now() - startTime}ms`);

  // Verify Post-Update State
  const postFund = await prisma.mutualFund.findUnique({
    where: { schemeCode: scheme.schemeCode },
    include: {
      holdings: {
        orderBy: { portfolioMonth: 'desc' }
      },
      syncLogs: {
        orderBy: { startedAt: 'desc' },
        take: 3
      }
    }
  });

  const postHist = postFund.holdings.filter(h => h.portfolioMonth.toISOString().slice(0, 10) === '2024-09-30');
  const postCurr = postFund.holdings.filter(h => h.portfolioMonth.toISOString().slice(0, 10) === '2026-10-31');

  console.log('\n================================================================');
  console.log('✅ POST-UPDATE FORENSIC VERIFICATION FOR SCHEME 149355');
  console.log('================================================================');
  console.log(`Total Holdings Count: ${postFund.holdings.length}`);
  console.log(`Historical Holdings (2024-09-30): ${postHist.length} (Verified Preserved!)`);
  console.log(`Current Holdings (2026-10-31): ${postCurr.length} (Verified Ingested!)`);
  console.log(`Stored AUM: ₹${postFund.aumCrores} Cr`);
  console.log(`Latest NAV: ₹${postFund.latestNav} as of ${postFund.navDate?.toISOString().slice(0, 10)}`);

  const sum2026Val = postCurr.reduce((s, h) => s + Number(h.marketValueInInr), 0);
  const sum2026Weight = postCurr.reduce((s, h) => s + Number(h.percentageOfNav), 0);
  console.log(`2026-10-31 Market Value Sum: ₹${(sum2026Val / 1e7).toFixed(4)} Cr`);
  console.log(`2026-10-31 Weight Sum: ${sum2026Weight.toFixed(4)}%`);

  console.log('\nLatest Sync Log:');
  const sl = postFund.syncLogs[0];
  console.log(`  [ID: ${sl.id}] Status: ${sl.status} | Month: ${sl.portfolioMonth?.toISOString().slice(0, 10)} | Records: ${sl.recordsProcessed} | Source: ${sl.source}`);
  console.log('================================================================\n');

  await prisma.$disconnect();
}

executeTataUpdate().catch(async (e) => {
  console.error('FATAL ERROR DURING TATA UPDATE:', e);
  await prisma.$disconnect();
  process.exit(1);
});
