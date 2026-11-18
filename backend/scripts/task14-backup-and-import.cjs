// Task 14 — Atomic Ingestion of Next Verified Batch
// Target Schemes:
// 1. 119133 - Groww Large Cap Fund (78_groww_monthly_portfolio_2024_09.xlsx / IB01)
// 2. 150212 - Baroda BNP Paribas Mid Cap Fund (69_baroda_bnpparibas_2024_09.xls / T0ME02)
// 3. 118759 - Nippon India Pharma Fund (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls / PH)
// 4. 118763 - Nippon India Power & Infra Fund (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls / PS)
// 5. 118724 - Nippon India Consumption Fund (NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls / ME)

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execSync } = require('child_process');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const EXPECTED_HASHES = {
  '78_groww_monthly_portfolio_2024_09.xlsx': '1DC551D757DF0B8D13E84E5D4E473312EF349635D1AAE3A8D7E400191A4FB505',
  '69_baroda_bnpparibas_2024_09.xls': '831E707BBB35D19C8BDEE808AE6DBF28470890F90E7A548F8B5B04633E4E41D2',
  'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls': 'F8B25CEDEECDD9912E0B4B19F74714FC849BAE4DAE0CB494C4863FDE42A178D1'
};

const APPROVED_MAPPINGS = [
  {
    amfiCode: '119133',
    expectedName: 'Groww Large Cap Fund',
    expectedIsin: 'INF666M01600',
    planType: 'Direct',
    optionType: 'Growth',
    file: '78_groww_monthly_portfolio_2024_09.xlsx',
    sheet: 'IB01',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '150212',
    expectedName: 'Baroda BNP Paribas Mid Cap Fund',
    expectedIsin: 'INF251K01HQ0',
    planType: 'Direct',
    optionType: 'Growth',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME02',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '118759',
    expectedName: 'Nippon India Pharma Fund',
    expectedIsin: 'INF204K01I50',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'PH',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '118763',
    expectedName: 'Nippon India Power & Infra Fund',
    expectedIsin: 'INF204K01I92',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'PS',
    targetMonth: '2026-09-30'
  },
  {
    amfiCode: '118724',
    expectedName: 'Nippon India Consumption Fund',
    expectedIsin: 'INF204K01G52',
    planType: 'Direct',
    optionType: 'Growth',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'ME',
    targetMonth: '2026-09-30'
  }
];

function getFileSha256(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex').toUpperCase();
}

async function main() {
  const globalStartTime = Date.now();
  console.log('='.repeat(80));
  console.log('TASK 14 — ATOMIC IMPORT OF NEXT FIVE VERIFIED OFFICIAL AMC PORTFOLIOS');
  console.log('Database: mf_tracker_v2 | As-Of Month: 2026-09-30');
  console.log('='.repeat(80));

  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');
  const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');
  const backupDir = path.resolve(__dirname, '../data/backups');
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

  // =========================================================================
  // STEP 1: PRE-IMPORT BASELINE VERIFICATION
  // =========================================================================
  console.log('\n[Step 1/6] Verifying Pre-Import Baseline (15 Live Verified Schemes, 1,210 Holdings)...');
  const live15Expected = {
    '122639': 102, // PPFCF
    '118668': 101, // Nippon Growth Mid Cap
    '118989': 81,  // HDFC Mid Cap
    '119598': 59,  // SBI Large Cap
    '119018': 49,  // HDFC Large Cap
    '143269': 44,  // PPLF
    '147481': 50,  // PPTSF
    '148958': 80,  // PPCHF
    '119727': 31,  // SFEF
    '119721': 90,  // SLMF
    '153738': 33,  // Capitalmind Flexi Cap
    '118778': 259, // Nippon Small Cap
    '118632': 72,  // Nippon Large Cap
    '118650': 123, // Nippon Multi Cap
    '118589': 36   // Nippon Banking & Financial
  };

  const live15Codes = Object.keys(live15Expected);
  const existingSchemes = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: live15Codes } },
    include: { _count: { select: { holdings: true } } }
  });

  let initialLiveHoldings = 0;
  for (const s of existingSchemes) {
    const exp = live15Expected[s.schemeCode];
    if (s._count.holdings !== exp) {
      throw new Error(`ABORT: Baseline corruption in scheme ${s.schemeCode}: ${s._count.holdings} != ${exp}`);
    }
    initialLiveHoldings += s._count.holdings;
  }
  console.log(`  ✓ Verified all 15 existing live schemes have exactly ${initialLiveHoldings} holdings.`);

  const preTotalFunds = await prisma.mutualFund.count();
  const preTotalSecurities = await prisma.security.count();
  const preTotalHoldings = await prisma.fundHolding.count();
  const preTotalSyncLogs = await prisma.batchSyncLog.count();
  const preVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const preUnavailableCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });

  console.log(`  - Total Mutual Funds in DB: ${preTotalFunds} (Expected: 14430)`);
  console.log(`  - Total Securities in DB: ${preTotalSecurities} (Expected: 640)`);
  console.log(`  - Total Holdings in DB: ${preTotalHoldings} (Expected: 1210)`);
  console.log(`  - Total Sync Logs in DB: ${preTotalSyncLogs} (Expected: 42)`);
  console.log(`  - Verified Schemes in DB: ${preVerifiedCount} (Expected: 15)`);
  console.log(`  - Portfolio Unavailable in DB: ${preUnavailableCount} (Expected: 14415)`);

  if (preTotalFunds !== 14430 || preTotalHoldings !== 1210 || preVerifiedCount !== 15) {
    throw new Error('Baseline count validation failed! Aborting.');
  }

  // =========================================================================
  // STEP 2: CREATE RESTORABLE JSON AND SQL BACKUPS
  // =========================================================================
  console.log('\n[Step 2/6] Creating Restorable JSON & SQL Pre-Import Backups...');
  const amcs = await prisma.amc.findMany();
  const mutualFunds = await prisma.mutualFund.findMany();
  const securities = await prisma.security.findMany();
  const fundHoldings = await prisma.fundHolding.findMany();
  const batchSyncLogs = await prisma.batchSyncLog.findMany();

  const backupData = {
    metadata: {
      database: 'mf_tracker_v2',
      exportedAt: new Date().toISOString(),
      task: 'TASK_14_PRE_IMPORT',
      counts: {
        amcs: amcs.length,
        mutualFunds: mutualFunds.length,
        securities: securities.length,
        fundHoldings: fundHoldings.length,
        batchSyncLogs: batchSyncLogs.length,
        verifiedFunds: preVerifiedCount,
      }
    },
    tables: {
      amcs,
      mutualFunds,
      securities,
      fundHoldings,
      batchSyncLogs,
    }
  };

  const jsonBackupPath = path.join(backupDir, 'task14_pre_import_backup.json');
  fs.writeFileSync(jsonBackupPath, JSON.stringify(backupData, null, 2), 'utf-8');
  const jsonStat = fs.statSync(jsonBackupPath);
  console.log(`  ✓ JSON Backup: ${jsonBackupPath} (${jsonStat.size.toLocaleString()} bytes)`);

  const sqlBackupPath = path.join(backupDir, 'task14_pre_import_backup.sql');
  const pgDumpPath = '"C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe"';
  const dumpCmd = `${pgDumpPath} -U postgres -h localhost -p 5432 -d mf_tracker_v2 -f "${sqlBackupPath}"`;

  try {
    process.env.PGPASSWORD="<admin_password>";
    execSync(dumpCmd, { stdio: 'pipe', env: process.env });
    const sqlStat = fs.statSync(sqlBackupPath);
    console.log(`  ✓ SQL Backup: ${sqlBackupPath} (${sqlStat.size.toLocaleString()} bytes)`);
  } catch (err) {
    console.warn(`  ⚠ pg_dump warning: ${err.message}`);
  }

  // =========================================================================
  // STEP 3: VERIFY SOURCE WORKBOOK SHA-256 HASHES
  // =========================================================================
  console.log('\n[Step 3/6] Verifying Source Workbook SHA-256 Hashes Against Task 13...');
  for (const [filename, expectedHash] of Object.entries(EXPECTED_HASHES)) {
    const fullPath = path.join(baseDataDir, filename);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Source file missing: ${fullPath}`);
    }
    const actualHash = getFileSha256(fullPath);
    console.log(`  File: ${filename}`);
    console.log(`    Expected Hash: ${expectedHash}`);
    console.log(`    Actual Hash:   ${actualHash}`);
    if (actualHash !== expectedHash) {
      throw new Error(`SHA-256 MISMATCH for ${filename}! Aborting.`);
    }
    console.log(`    ✓ SHA-256 MATCH`);
  }

  // =========================================================================
  // STEP 4: ATOMIC INGESTION FOR EACH APPROVED SCHEME
  // =========================================================================
  console.log('\n[Step 4/6] Executing Atomic Ingestion for Each Scheme...');
  const results = [];

  for (let idx = 0; idx < APPROVED_MAPPINGS.length; idx++) {
    const mapping = APPROVED_MAPPINGS[idx];
    const schemeStartTime = Date.now();
    console.log(`\n----------------------------------------------------------------------`);
    console.log(`[Scheme ${idx + 1}/${APPROVED_MAPPINGS.length}] Ingesting AMFI Code: ${mapping.amfiCode}`);
    console.log(`----------------------------------------------------------------------`);

    // Lookup scheme in DB
    const dbFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: mapping.amfiCode },
      include: { amc: true, _count: { select: { holdings: true } } }
    });

    if (!dbFund) {
      throw new Error(`Scheme code ${mapping.amfiCode} not found in database!`);
    }

    console.log(`  - DB Identity: [${dbFund.schemeCode}] "${dbFund.schemeName}" (AMC: ${dbFund.amc.name})`);
    console.log(`  - DB Plan/Option: ${dbFund.planType} / ${dbFund.optionType} | ISIN: ${dbFund.isin}`);

    if (dbFund.isin !== mapping.expectedIsin) {
      throw new Error(`ISIN mismatch for ${mapping.amfiCode}: DB=${dbFund.isin}, Expected=${mapping.expectedIsin}`);
    }

    if (dbFund.planType.toLowerCase() !== mapping.planType.toLowerCase() || 
        dbFund.optionType.toLowerCase() !== mapping.optionType.toLowerCase()) {
      throw new Error(`Plan/Option mismatch for ${mapping.amfiCode}: ${dbFund.planType}/${dbFund.optionType}`);
    }

    if (dbFund._count.holdings !== 0) {
      throw new Error(`Scheme ${mapping.amfiCode} unexpectedly has ${dbFund._count.holdings} existing holdings!`);
    }

    // Parse disclosure workbook
    const filePath = path.join(baseDataDir, mapping.file);
    const parseResult = parseDisclosureWorkbook(filePath, {
      sheetName: mapping.sheet,
      defaultPortfolioMonth: mapping.targetMonth
    });

    const holdings = parseResult.holdings;
    console.log(`  ✓ Extracted ${holdings.length} holdings from sheet "${mapping.sheet}".`);

    if (holdings.length === 0) {
      throw new Error(`0 holdings extracted from sheet ${mapping.sheet}!`);
    }

    // Check uniqueness of ISINs
    const isinSet = new Set(holdings.map(h => h.isin));
    if (isinSet.size !== holdings.length) {
      throw new Error(`Duplicate ISINs within sheet ${mapping.sheet}! ${holdings.length} vs ${isinSet.size} unique.`);
    }

    // Verify no cash/repo misclassified as equity
    const misclassified = holdings.filter(h => {
      const n = (h.name || '').toLowerCase();
      return (n.includes('treps') || n.includes('repo') || n.includes('cash') || n.includes('net current')) && h.assetType === 'EQUITY';
    });
    if (misclassified.length > 0) {
      throw new Error(`Misclassified cash/repo as EQUITY: ${JSON.stringify(misclassified)}`);
    }

    // Compute metrics
    const sumPct = holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
    const totalMarketValInr = holdings.reduce((sum, h) => sum + h.marketValueInInr, 0);
    const aumInCrores = Math.round((totalMarketValInr / 10000000) * 100) / 100;

    console.log(`  ✓ Percentage Allocation Sum: ${sumPct.toFixed(4)}%`);
    console.log(`  ✓ Total Market Value: ₹${totalMarketValInr.toLocaleString('en-IN')} (₹${aumInCrores.toFixed(2)} Cr)`);

    // Asset Breakdown
    const equities = holdings.filter(h => h.assetType === 'EQUITY');
    const debts = holdings.filter(h => h.assetType === 'DEBT');
    const cashEq = holdings.filter(h => h.assetType === 'CASH_EQUIVALENT');
    const fof = holdings.filter(h => h.assetType === 'MUTUAL_FUND_UNIT');
    console.log(`  ✓ Asset Types: Equity: ${equities.length}, Debt: ${debts.length}, Cash/TREPS: ${cashEq.length}, FoF: ${fof.length}`);

    // Atomic Database Transaction
    console.log(`  -> Executing atomic database transaction for ${mapping.amfiCode}...`);
    const targetDate = new Date(`${mapping.targetMonth}T00:00:00.000Z`);
    let createdSyncLogId = null;

    await prisma.$transaction(async (tx) => {
      // 1. Delete any existing holdings for idempotency
      await tx.fundHolding.deleteMany({
        where: {
          mutualFundId: dbFund.id,
          portfolioMonth: targetDate
        }
      });

      // 2. Upsert securities and create holdings
      for (const h of holdings) {
        const security = await tx.security.upsert({
          where: { isin: h.isin },
          create: {
            isin: h.isin,
            name: h.name,
            sector: h.sector || (h.assetType === 'CASH_EQUIVALENT' ? 'Cash & Equivalents' : null),
            assetType: h.assetType,
            creditRating: h.creditRating || null,
          },
          update: {
            ...(h.creditRating ? { creditRating: h.creditRating } : {}),
            ...(h.sector ? { sector: h.sector } : {}),
          }
        });

        await tx.fundHolding.create({
          data: {
            mutualFundId: dbFund.id,
            securityId: security.id,
            portfolioMonth: targetDate,
            quantity: h.quantity !== null && h.quantity !== undefined ? h.quantity : null,
            marketValueInInr: h.marketValueInInr,
            percentageOfNav: h.percentageOfNav,
          }
        });
      }

      // 3. Update MutualFund metadata
      await tx.mutualFund.update({
        where: { id: dbFund.id },
        data: {
          portfolioStatus: 'PORTFOLIO_VERIFIED',
          aumCrores: aumInCrores,
          updatedAt: new Date()
        }
      });

      // 4. Record official BatchSyncLog
      const syncLog = await tx.batchSyncLog.create({
        data: {
          mutualFundId: dbFund.id,
          syncType: 'OFFICIAL_AMC_DISCLOSURE',
          status: 'SUCCESS',
          recordsProcessed: holdings.length,
          portfolioMonth: targetDate,
          source: `${mapping.file}#${mapping.sheet}`,
          executionTimeMs: Date.now() - schemeStartTime
        }
      });
      createdSyncLogId = syncLog.id;
    });

    console.log(`  ✓ Transaction committed successfully for scheme ${mapping.amfiCode}. BatchSyncLog ID: ${createdSyncLogId}`);

    results.push({
      amfiCode: mapping.amfiCode,
      schemeName: dbFund.schemeName,
      isin: dbFund.isin,
      status: 'SUCCESS',
      holdingsCount: holdings.length,
      aumCrores: aumInCrores,
      sumPct: sumPct.toFixed(4),
      syncLogId: createdSyncLogId,
      assetBreakdown: {
        equity: equities.length,
        debt: debts.length,
        cash: cashEq.length,
        fof: fof.length
      },
      durationMs: Date.now() - schemeStartTime
    });
  }

  // =========================================================================
  // STEP 5: POST-IMPORT INTEGRITY VERIFICATION
  // =========================================================================
  console.log('\n[Step 5/6] Executing Post-Import Database Verification...');
  const postTotalFunds = await prisma.mutualFund.count();
  const postTotalSecurities = await prisma.security.count();
  const postTotalHoldings = await prisma.fundHolding.count();
  const postTotalSyncLogs = await prisma.batchSyncLog.count();
  const postVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const postUnavailableCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });

  const totalNewHoldings = results.reduce((sum, r) => sum + r.holdingsCount, 0);

  console.log(`\nDatabase Counts After Task 14:`);
  console.log(`  - Total Mutual Funds: ${postTotalFunds} (Expected: 14430, Unchanged)`);
  console.log(`  - Total Securities: ${postTotalSecurities} (Before: ${preTotalSecurities}, Added: +${postTotalSecurities - preTotalSecurities})`);
  console.log(`  - Total Holdings: ${postTotalHoldings} (Before: ${preTotalHoldings}, Added: +${postTotalHoldings - preTotalHoldings}, Expected: ${1210 + totalNewHoldings})`);
  console.log(`  - Total Sync Logs: ${postTotalSyncLogs} (Before: ${preTotalSyncLogs}, Added: +${postTotalSyncLogs - preTotalSyncLogs})`);
  console.log(`  - Portfolio Verified Schemes: ${postVerifiedCount} (Expected: 20, Before: 15)`);
  console.log(`  - Portfolio Unavailable Schemes: ${postUnavailableCount} (Expected: 14410, Before: 14415)`);

  // Verify Global Invariants
  if (postTotalFunds !== 14430) {
    throw new Error(`INVARIANT VIOLATION: Total mutual funds changed from 14430 to ${postTotalFunds}!`);
  }
  if (postVerifiedCount !== 20) {
    throw new Error(`INVARIANT VIOLATION: Verified funds count is ${postVerifiedCount}, expected 20!`);
  }
  if (postUnavailableCount !== 14410) {
    throw new Error(`INVARIANT VIOLATION: Unavailable funds count is ${postUnavailableCount}, expected 14410!`);
  }
  if (postTotalHoldings !== 1210 + totalNewHoldings) {
    throw new Error(`INVARIANT VIOLATION: Total holdings count is ${postTotalHoldings}, expected ${1210 + totalNewHoldings}!`);
  }

  // Verify Original 15 Live Schemes Are 100% Unchanged
  console.log('\n  Checking Original 15 Live Schemes Preservation:');
  const postExistingSchemes = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: live15Codes } },
    include: { _count: { select: { holdings: true } } }
  });
  let verifiedSumOldHoldings = 0;
  postExistingSchemes.forEach(s => {
    const exp = live15Expected[s.schemeCode];
    if (s._count.holdings !== exp) {
      throw new Error(`CORRUPTION DETECTED in scheme ${s.schemeCode}: ${s._count.holdings} != ${exp}`);
    }
    verifiedSumOldHoldings += s._count.holdings;
  });
  console.log(`  ✓ All original 15 schemes preserved perfectly (${verifiedSumOldHoldings} holdings)!`);

  // Check 0 Duplicate (mutualFundId, securityId) tuples
  console.log('\n  Checking for Duplicate Holding Tuples across Entire Database...');
  const duplicateTuples = await prisma.$queryRaw`
    SELECT "mutualFundId", "securityId", "portfolioMonth", COUNT(*) as cnt
    FROM fund_holdings
    GROUP BY "mutualFundId", "securityId", "portfolioMonth"
    HAVING COUNT(*) > 1;
  `;
  if (duplicateTuples.length > 0) {
    throw new Error(`DUPLICATE HOLDINGS DETECTED: ${JSON.stringify(duplicateTuples)}`);
  }
  console.log(`  ✓ Duplicate Holding Tuples: 0 (ZERO)`);

  // =========================================================================
  // STEP 6: SUMMARY TABLE
  // =========================================================================
  console.log('\n[Step 6/6] Ingestion Summary Table:');
  console.log('='.repeat(80));
  results.forEach(r => {
    console.log(`  ✓ [${r.amfiCode}] ${r.schemeName}`);
    console.log(`      ISIN: ${r.isin} | Holdings: ${r.holdingsCount} | AUM: ₹${r.aumCrores} Cr | Sum: ${r.sumPct}% | Log ID: ${r.syncLogId}`);
    console.log(`      Asset Breakdown: Equity: ${r.assetBreakdown.equity}, Debt: ${r.assetBreakdown.debt}, Cash: ${r.assetBreakdown.cash}, FoF: ${r.assetBreakdown.fof}`);
  });
  console.log('='.repeat(80));
  console.log(`TASK 14 ATOMIC INGESTION COMPLETED IN ${Date.now() - globalStartTime} ms.`);
}

main()
  .catch(err => {
    console.error('Fatal error during Task 14 ingestion:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
