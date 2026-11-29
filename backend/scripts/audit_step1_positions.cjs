/**
 * PROMPT 6C - Step 1: Detailed Position-by-Position Comparison
 * Compares Workbook Rows in tata_all_schemes_2026_10.xlsx (TCORPBF)
 * with fund_holdings records for mutualFundId = 137, portfolioMonth = 2026-10-31
 */

const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const fs = require('fs');
const crypto = require('crypto');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

const filePath = 'backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx';

async function auditPositions() {
  console.log('=== 1. WORKBOOK VERIFICATION & ROW EXTRACTION ===\n');

  const buf = fs.readFileSync(filePath);
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  console.log(`File: ${filePath}`);
  console.log(`Calculated SHA-256: ${hash}`);

  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['TCORPBF'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

  // Extract source positions
  const sourcePositions = [];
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
      sourcePositions.push({
        sourceRow: r,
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

  console.log(`Source extracted positions: ${sourcePositions.length}`);

  console.log('\n=== 2. DATABASE HOLDINGS FETCH (portfolioMonth = 2026-10-31) ===');
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '149355' },
    include: {
      holdings: {
        where: { portfolioMonth: new Date('2026-10-31') },
        include: { security: true },
        orderBy: { id: 'asc' }
      }
    }
  });

  console.log(`Database holdings count for 2026-10-31: ${fund.holdings.length}`);

  console.log('\n=== 3. POSITION-BY-POSITION MATCHING ===');
  let matchedCount = 0;
  let mismatchedCount = 0;
  const reconciliations = [];

  for (let i = 0; i < sourcePositions.length; i++) {
    const src = sourcePositions[i];
    const db = fund.holdings.find(h => h.security.isin === src.isin);

    if (!db) {
      console.error(`MISMATCH: Source position not found in DB! Row ${src.sourceRow}: [${src.isin}] ${src.name}`);
      mismatchedCount++;
      continue;
    }

    const valDiff = Math.abs(Number(db.marketValueInInr) - src.marketValInr);
    const pctDiff = Math.abs(Number(db.percentageOfNav) - src.percentageOfNav);
    const isValMatch = valDiff < 0.01;
    const isPctMatch = pctDiff < 0.001;

    if (isValMatch && isPctMatch) {
      matchedCount++;
    } else {
      mismatchedCount++;
      console.error(`VALUE MISMATCH: [${src.isin}] SrcVal=${src.marketValInr}, DbVal=${db.marketValueInInr}, SrcPct=${src.percentageOfNav}, DbPct=${db.percentageOfNav}`);
    }

    reconciliations.push({
      idx: i + 1,
      sourceRow: src.sourceRow,
      isin: src.isin,
      name: src.name,
      assetType: db.security.assetType,
      srcValInr: src.marketValInr,
      dbValInr: Number(db.marketValueInInr),
      srcPct: src.percentageOfNav,
      dbPct: Number(db.percentageOfNav),
      qty: db.quantity ? Number(db.quantity) : null,
      status: (isValMatch && isPctMatch) ? 'MATCH' : 'MISMATCH'
    });
  }

  console.log(`\nMatch Summary: Matched: ${matchedCount} / ${sourcePositions.length} | Mismatched: ${mismatchedCount}`);

  // Let's print out the first 5 and last 5 reconciliations
  console.log('\nSample Reconciled Holdings (First 5):');
  reconciliations.slice(0, 5).forEach(r => console.log(`  #${r.idx} (Row ${r.sourceRow}): [${r.isin}] ${r.name.slice(0, 40)} | Val=₹${r.dbValInr} | Pct=${r.dbPct}% | Status: ${r.status}`));

  console.log('\nSample Reconciled Holdings (Last 5):');
  reconciliations.slice(-5).forEach(r => console.log(`  #${r.idx} (Row ${r.sourceRow}): [${r.isin}] ${r.name.slice(0, 40)} | Val=₹${r.dbValInr} | Pct=${r.dbPct}% | Status: ${r.status}`));

  await prisma.$disconnect();
}

auditPositions().catch(console.error);
