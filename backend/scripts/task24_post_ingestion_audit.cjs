const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function audit() {
  console.log('======================================================================');
  console.log('               TASK 24 POST-INGESTION DATABASE AUDIT                  ');
  console.log('======================================================================\n');

  // 1. Overall counts
  const totalAmcs = await prisma.amc.count();
  const totalFunds = await prisma.mutualFund.count();
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();

  const totalVerifiedFunds = await prisma.mutualFund.count({
    where: { holdings: { some: {} } }
  });

  console.log('--- Overall Database Metrics ---');
  console.log(`Total AMCs:                   ${totalAmcs}`);
  console.log(`Total Mutual Funds:           ${totalFunds}`);
  console.log(`Total Holdings:               ${totalHoldings}`);
  console.log(`Total Securities:             ${totalSecurities}`);
  console.log(`Total BatchSyncLogs:          ${totalSyncLogs}`);
  console.log(`Total Verified Funds:         ${totalVerifiedFunds}`);

  // 2. Per-AMC Breakdown
  console.log('\n--- Per-AMC Verified Funds & Holdings Breakdown ---');
  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        where: { holdings: { some: {} } },
        select: {
          id: true,
          schemeCode: true,
          _count: { select: { holdings: true } }
        }
      }
    }
  });

  const verifiedAmcs = amcs.filter(a => a.mutualFunds.length > 0);
  verifiedAmcs.sort((a,b) => b.mutualFunds.length - a.mutualFunds.length);

  let verifiedAmcSum = 0;
  let verifiedHoldingSum = 0;
  for (const a of verifiedAmcs) {
    const hCount = a.mutualFunds.reduce((sum, f) => sum + f._count.holdings, 0);
    verifiedAmcSum += a.mutualFunds.length;
    verifiedHoldingSum += hCount;
    console.log(`  ${a.code.padEnd(25)} | Verified Schemes: ${String(a.mutualFunds.length).padStart(4)} | Holdings: ${String(hCount).padStart(6)} | ${a.name}`);
  }
  console.log(`\nVerified AMCs Count: ${verifiedAmcs.length} (Expected: 15)`);
  console.log(`Verified Funds Sum: ${verifiedAmcSum} (Baseline: 1536 + 261 = 1797)`);

  // 3. Duplicate holding tuples check
  console.log('\n--- Duplicate Holding Tuples Check ---');
  const duplicateCheck = await prisma.$queryRaw`
    SELECT "mutual_fund_id", "security_id", COUNT(*) as cnt
    FROM "fund_holdings"
    GROUP BY "mutual_fund_id", "security_id"
    HAVING COUNT(*) > 1
  `;
  console.log(`Duplicate (fundId, securityId) tuples: ${duplicateCheck.length} (Expected: 0)`);

  // 4. Holdings with null or invalid values
  console.log('\n--- Holdings Data Integrity Check ---');
  const invalidHoldings = await prisma.$queryRaw`
    SELECT COUNT(*) as count
    FROM "fund_holdings"
    WHERE "percentage_of_nav" IS NULL OR "market_value_in_inr" IS NULL
  `;
  console.log(`Holdings with NULL percentageOfNav or marketValueInInr: ${Number(invalidHoldings[0].count)} (Expected: 0)`);

  // 5. Securities quality check
  console.log('\n--- Securities Quality Audit ---');
  const securities = await prisma.security.findMany({
    select: { isin: true, assetType: true }
  });

  const assetTypeCounts = {};
  let validStandardIsins = 0;
  let validSyntheticIsins = 0;
  let malformedIsins = 0;

  for (const s of securities) {
    assetTypeCounts[s.assetType] = (assetTypeCounts[s.assetType] || 0) + 1;
    if (/^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(s.isin)) {
      validStandardIsins++;
    } else if (s.isin.startsWith('SYN-')) {
      validSyntheticIsins++;
    } else {
      malformedIsins++;
      console.log(`  [Malformed ISIN]: ${s.isin}`);
    }
  }

  console.log('Securities by Asset Type:', assetTypeCounts);
  console.log(`Standard 12-char ISINs:  ${validStandardIsins}`);
  console.log(`Synthetic ISINs:         ${validSyntheticIsins}`);
  console.log(`Malformed ISINs:         ${malformedIsins} (Expected: 0)`);

  // 6. Portfolio Weight Reconciliation
  console.log('\n--- Portfolio Weight Sums for 5 New AMCs ---');
  const newAmcCodes = ['dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf'];
  const newFunds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: { in: newAmcCodes } },
      holdings: { some: {} }
    },
    include: {
      holdings: {
        select: { percentageOfNav: true }
      }
    }
  });

  let minWeight = 999;
  let maxWeight = -999;
  let totalNewHoldings = 0;

  for (const f of newFunds) {
    const sumW = f.holdings.reduce((sum, h) => sum + Number(h.percentageOfNav), 0);
    totalNewHoldings += f.holdings.length;
    if (sumW < minWeight) minWeight = sumW;
    if (sumW > maxWeight) maxWeight = sumW;
  }

  console.log(`Newly Verified Funds Count:    ${newFunds.length}`);
  console.log(`Total Holdings in New Funds:   ${totalNewHoldings}`);
  console.log(`Minimum Portfolio Weight Sum:  ${minWeight.toFixed(2)}%`);
  console.log(`Maximum Portfolio Weight Sum:  ${maxWeight.toFixed(2)}%`);
  console.log(`All within statutory tolerance (99.0% - 101.5%): ${minWeight >= 99.0 && maxWeight <= 101.5}`);

  // 7. BatchSyncLog Audit
  console.log('\n--- BatchSyncLog Provenance Audit ---');
  const logs = await prisma.batchSyncLog.findMany({
    where: {
      mutualFund: {
        amc: { code: { in: newAmcCodes } }
      }
    },
    take: 5,
    orderBy: { id: 'desc' },
    include: {
      mutualFund: {
        select: { schemeCode: true, schemeName: true, amc: { select: { code: true } } }
      }
    }
  });
  console.log(`Total Sync Logs for New AMCs: ${await prisma.batchSyncLog.count({ where: { mutualFund: { amc: { code: { in: newAmcCodes } } } } })}`);
  console.log('Sample Recent Sync Logs:');
  logs.forEach(l => {
    console.log(`  ${l.mutualFund.schemeCode} | ${l.mutualFund.amc.code} | Status: ${l.status} | Recs: ${l.recordsProcessed} | Source: ${l.source} | ${l.startedAt ? l.startedAt.toISOString() : ''}`);
  });
}

audit().catch(console.error).finally(() => prisma.$disconnect());
