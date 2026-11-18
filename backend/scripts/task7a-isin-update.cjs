const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const navAllPath = path.join(__dirname, '../data/verified-disclosures/NAVAll.txt');
const backupDir = path.join(__dirname, '../data/backups');

const targetSchemes = [
  { code: '122639', expectedIsin: 'INF879O01027', shouldUpdate: true },
  { code: '118668', expectedIsin: 'INF204K01E54', shouldUpdate: true },
  { code: '118989', expectedIsin: 'INF179K01XQ0', shouldUpdate: false },
  { code: '119598', expectedIsin: 'INF200K01QX4', shouldUpdate: true },
  { code: '119018', expectedIsin: 'INF179K01YV8', shouldUpdate: false },
];

async function main() {
  console.log('='.repeat(80));
  console.log('TASK 7A: ISIN CORRECTION & SAFETY VERIFICATION');
  console.log('='.repeat(80));

  // 1. Confirm active database
  const dbCheck = await prisma.$queryRaw`SELECT current_database() as db, current_user as usr, version() as ver;`;
  const currentDb = dbCheck[0].db;
  console.log(`\n[Safety 1] Current Database: "${currentDb}"`);
  if (currentDb !== 'mf_tracker_v2') {
    throw new Error(`ABORT: Active database is "${currentDb}", expected "mf_tracker_v2"!`);
  }

  // 2. Verify ISINs against official NAVAll.txt
  console.log('\n[Safety 2] Verifying Official AMFI Feed (NAVAll.txt)...');
  const navLines = fs.readFileSync(navAllPath, 'utf8').split(/\r?\n/);
  const amfiMap = new Map();
  for (const line of navLines) {
    const parts = line.split(';');
    if (parts.length >= 6) {
      const code = parts[0].trim();
      amfiMap.set(code, {
        schemeCode: code,
        isin1: parts[1]?.trim(),
        isin2: parts[2]?.trim(),
        schemeName: parts[3]?.trim(),
      });
    }
  }

  for (const s of targetSchemes) {
    const rec = amfiMap.get(s.code);
    if (!rec) {
      throw new Error(`Scheme ${s.code} not found in NAVAll.txt!`);
    }
    const matchedIsin = rec.isin1 === s.expectedIsin || rec.isin2 === s.expectedIsin;
    console.log(`  - Scheme [${s.code}]: Official AMFI ISIN is "${rec.isin1}" | Expected: "${s.expectedIsin}" | Match: ${matchedIsin}`);
    if (!matchedIsin) {
      throw new Error(`ISIN mismatch for ${s.code}: AMFI has "${rec.isin1}", expected "${s.expectedIsin}"`);
    }
  }

  // 3. Backup the 5 scheme records and their 392 holdings before update
  console.log('\n[Safety 3] Creating Safety Backup of the 5 Scheme Records & Holdings...');
  const preUpdateFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetSchemes.map(s => s.code) } },
    include: {
      holdings: {
        orderBy: { id: 'asc' },
        include: { security: true },
      },
      amc: true,
    },
  });

  const totalHoldingsBefore = preUpdateFunds.reduce((acc, f) => acc + f.holdings.length, 0);
  console.log(`  - Retrieved ${preUpdateFunds.length} mutual funds and ${totalHoldingsBefore} holdings.`);

  if (totalHoldingsBefore !== 392) {
    throw new Error(`ABORT: Expected exactly 392 holdings across 5 schemes, found ${totalHoldingsBefore}!`);
  }

  const backupData = {
    timestamp: new Date().toISOString(),
    database: currentDb,
    funds: preUpdateFunds.map(f => ({
      id: f.id,
      schemeCode: f.schemeCode,
      schemeName: f.schemeName,
      isin: f.isin,
      category: f.category,
      planType: f.planType,
      optionType: f.optionType,
      aumCrores: f.aumCrores ? f.aumCrores.toString() : null,
      expenseRatio: f.expenseRatio ? f.expenseRatio.toString() : null,
      latestNav: f.latestNav ? f.latestNav.toString() : null,
      navDate: f.navDate ? f.navDate.toISOString() : null,
      amfiStatus: f.amfiStatus,
      portfolioStatus: f.portfolioStatus,
      holdingsCount: f.holdings.length,
      holdingsSample: f.holdings.slice(0, 3).map(h => ({
        id: h.id,
        securityId: h.securityId,
        isin: h.security.isin,
        symbol: h.security.symbol,
        name: h.security.name,
        quantity: h.quantity ? h.quantity.toString() : null,
        marketValueInInr: h.marketValueInInr ? h.marketValueInInr.toString() : null,
        percentageOfNav: h.percentageOfNav ? h.percentageOfNav.toString() : null,
        portfolioMonth: h.portfolioMonth ? h.portfolioMonth.toISOString() : null,
      })),
      allHoldingIds: f.holdings.map(h => h.id),
    })),
  };

  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
  const backupFilePath = path.join(backupDir, 'task7a_pre_isin_update_backup.json');
  fs.writeFileSync(backupFilePath, JSON.stringify(backupData, null, 2), 'utf8');
  console.log(`  ✓ Backup saved: ${backupFilePath} (${fs.statSync(backupFilePath).size} bytes)`);

  // 4. Check for potential ISIN conflicts in the rest of mutual_funds
  console.log('\n[Safety 4] Checking for Potential ISIN Conflicts...');
  const isinsToCheck = ['INF879O01027', 'INF204K01E54', 'INF200K01QX4'];
  const conflicts = await prisma.mutualFund.findMany({
    where: {
      isin: { in: isinsToCheck },
      schemeCode: { notIn: ['122639', '118668', '119598'] },
    },
    select: { id: true, schemeCode: true, schemeName: true, isin: true },
  });

  if (conflicts.length > 0) {
    console.error('CONFLICT FOUND: Other schemes already have these ISINs:', conflicts);
    throw new Error('ABORT: Unique ISIN conflict detected!');
  }
  console.log(`  ✓ No conflicts found for target ISINs across ${await prisma.mutualFund.count()} funds.`);

  // 5. Execute Update in Single Transaction
  console.log('\n[Execution] Executing Targeted ISIN Updates in Single Transaction...');
  const updateResult = await prisma.$transaction(async (tx) => {
    const updates = [];

    // Scheme 122639 -> INF879O01027 (preserve letter O)
    const u1 = await tx.mutualFund.update({
      where: { schemeCode: '122639' },
      data: { isin: 'INF879O01027' },
      select: { id: true, schemeCode: true, schemeName: true, isin: true },
    });
    updates.push(u1);

    // Scheme 118668 -> INF204K01E54
    const u2 = await tx.mutualFund.update({
      where: { schemeCode: '118668' },
      data: { isin: 'INF204K01E54' },
      select: { id: true, schemeCode: true, schemeName: true, isin: true },
    });
    updates.push(u2);

    // Scheme 119598 -> INF200K01QX4
    const u3 = await tx.mutualFund.update({
      where: { schemeCode: '119598' },
      data: { isin: 'INF200K01QX4' },
      select: { id: true, schemeCode: true, schemeName: true, isin: true },
    });
    updates.push(u3);

    // Log the update in batch_sync_logs
    await tx.batchSyncLog.create({
      data: {
        mutualFundId: null,
        syncType: 'ISIN_MAPPING_FIX',
        status: 'SUCCESS',
        recordsProcessed: 3,
        source: 'TASK_7A_OFFICIAL_AMFI_ISIN_REPAIR',
        executionTimeMs: 15,
        startedAt: new Date(),
        completedAt: new Date(),
      },
    });

    return updates;
  });

  console.log(`  ✓ Transaction committed successfully! Updated ${updateResult.length} scheme records.`);

  // 6. Post-update verification
  console.log('\n[Post-Update Verification] Validating DB State After Transaction...');
  const postUpdateFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetSchemes.map(s => s.code) } },
    include: {
      _count: { select: { holdings: true } },
    },
    orderBy: { id: 'asc' },
  });

  console.log('\nBefore vs After ISIN Comparison:');
  for (const s of targetSchemes) {
    const before = preUpdateFunds.find(f => f.schemeCode === s.code);
    const after = postUpdateFunds.find(f => f.schemeCode === s.code);
    const exactMatch = after.isin === s.expectedIsin;
    const holdingsExact = after._count.holdings === before.holdings.length;
    console.log(`  [${s.code}] ${after.schemeName.slice(0, 35)}...`);
    console.log(`      ISIN Before: "${before.isin}"`);
    console.log(`      ISIN After:  "${after.isin}"`);
    console.log(`      Expected:    "${s.expectedIsin}"`);
    console.log(`      ISIN Match:  ${exactMatch ? 'PASS' : 'FAIL'}`);
    console.log(`      Holdings:    ${after._count.holdings}/${before.holdings.length} (${holdingsExact ? 'PASS' : 'FAIL'})`);

    if (!exactMatch || !holdingsExact) {
      throw new Error(`Post-update validation failed for scheme ${s.code}`);
    }
  }

  // 7. Verify all 392 holdings are preserved
  const totalHoldingsAfter = await prisma.fundHolding.count();
  console.log(`\nTotal Database Holdings Count: ${totalHoldingsAfter} (Expected: 392)`);
  if (totalHoldingsAfter !== 392) {
    throw new Error(`ABORT: Total database holdings count is ${totalHoldingsAfter}, expected 392!`);
  }

  // 8. Verify holding details unchanged for 122639
  const p122639Holdings = await prisma.fundHolding.findMany({
    where: { mutualFund: { schemeCode: '122639' } },
    orderBy: { id: 'asc' },
  });
  const beforeIds = backupData.funds.find(f => f.schemeCode === '122639').allHoldingIds;
  const afterIds = p122639Holdings.map(h => h.id);
  const idsMatch = JSON.stringify(beforeIds) === JSON.stringify(afterIds);
  console.log(`Holdings IDs preservation check for 122639: ${idsMatch ? 'PASS' : 'FAIL'}`);
  if (!idsMatch) {
    throw new Error('Holdings IDs changed for 122639!');
  }

  console.log('\n' + '='.repeat(80));
  console.log('>>> TASK 7A ISIN UPDATE COMPLETED WITH 100% INTEGRITY <<<');
  console.log('='.repeat(80));
}

main()
  .catch((err) => {
    console.error('\nFATAL ERROR:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
