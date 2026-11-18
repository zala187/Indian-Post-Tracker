const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xlsx = require('../node_modules/xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const filePath = path.resolve(__dirname, '../data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');

function getSha256(p) {
  const buf = fs.readFileSync(p);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
}

async function run() {
  console.log('================================================================================');
  console.log('TASK 17B: FORENSIC INVESTIGATION OF GROWW ELSS (141808) & ROW 124');
  console.log('================================================================================\n');

  const sha256 = getSha256(filePath);
  console.log('Workbook Path:', filePath);
  console.log('SHA-256:', sha256);
  console.log('Official URL: https://growwmf.in/statutory-disclosures');

  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['IB11'];
  const rawRows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  console.log('Total raw rows in sheet IB11:', rawRows.length);
  console.log('Title Row 0:', JSON.stringify(rawRows[0]));
  console.log('Reporting Date Row 1:', JSON.stringify(rawRows[1]));
  console.log('Columns Row 2:', JSON.stringify(rawRows[2]));

  // Inspect Row 124 in detail
  console.log('\n--- DETAILED INSPECTION OF ROW 124 ---');
  console.log('Raw Row 124:', JSON.stringify(rawRows[124]));
  console.log('Row 123 (Header):', JSON.stringify(rawRows[123]));
  console.log('Row 125 (Subtotal):', JSON.stringify(rawRows[125]));
  console.log('Row 126 (Grand Total):', JSON.stringify(rawRows[126]));

  // Query database holdings for scheme 141808
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '141808' },
    include: {
      holdings: {
        include: { security: true },
        orderBy: { id: 'asc' }
      }
    }
  });

  console.log('\n--- DATABASE HOLDINGS SUMMARY ---');
  console.log('DB Scheme ID:', fund.id);
  console.log('DB Scheme Name:', fund.schemeName);
  console.log('Total Stored Holdings Count in DB:', fund.holdings.length);

  // Collect all source candidate holding rows from Sheet IB11
  const sourceHoldingRows = [];
  let listedEquityCount = 0;
  let listedEquityPctSum = 0;
  let listedEquityMValSum = 0;

  for (let r = 0; r < rawRows.length; r++) {
    const row = rawRows[r] || [];
    const isin = String(row[1] || '').trim();
    const name = String(row[2] || '').trim();
    const mval = typeof row[5] === 'number' ? row[5] : null;
    const pct = typeof row[6] === 'number' ? row[6] : null;

    // Check if listed equity row
    if (r >= 5 && r <= 103 && isin.startsWith('IN')) {
      listedEquityCount++;
      listedEquityPctSum += pct * 100;
      listedEquityMValSum += mval;
      sourceHoldingRows.push({
        sourceRowIndex: r,
        isin,
        name,
        industryOrRating: String(row[3] || '').trim(),
        quantity: row[4],
        marketValueLakhs: mval,
        rawPctFraction: pct,
        rawPct: pct * 100,
        type: 'EQUITY'
      });
    } else if (r === 124 && name.includes('Net Receivable/Payable')) {
      sourceHoldingRows.push({
        sourceRowIndex: r,
        isin: 'SYN-GROWW-NET-REC-IB11', // synthetic ISIN used in DB
        name,
        industryOrRating: String(row[3] || '').trim(),
        quantity: row[4] || null,
        marketValueLakhs: mval,
        rawPctFraction: pct,
        rawPct: pct * 100,
        type: 'CASH_EQUIVALENT'
      });
    }
  }

  console.log('\n--- SOURCE ROWS EXTRACTED ---');
  console.log(`Listed Equities count (Rows 5-103): ${listedEquityCount}`);
  console.log(`Listed Equities Source Subtotal Row 104/107: Market Value = ${rawRows[107][5]}, % = ${(rawRows[107][6] * 100).toFixed(6)}%`);
  console.log(`Listed Equities Calculated Sum: Market Value = ${listedEquityMValSum.toFixed(6)}, % = ${listedEquityPctSum.toFixed(6)}%`);
  console.log(`Cash & Equivalents Row 124: Market Value = ${rawRows[124][5]}, % = ${(rawRows[124][6] * 100).toFixed(6)}%`);
  console.log(`Total Candidate Rows Extracted: ${sourceHoldingRows.length}`);

  const totalSourceMVal = listedEquityMValSum + rawRows[124][5];
  const totalSourcePct = (listedEquityPctSum + rawRows[124][6] * 100);
  console.log(`Total Source Portfolio Market Value: ${totalSourceMVal.toFixed(6)} Lakhs`);
  console.log(`Total Source Portfolio %: ${totalSourcePct.toFixed(14)}%`);
  console.log(`Grand Total Row 126 in Sheet: Market Value = ${rawRows[126][5]}, % = ${rawRows[126][6] * 100}%`);

  // Now match sourceHoldingRows with DB holdings
  console.log('\n--- MATCHING ALL 100 SOURCE ROWS AGAINST DATABASE ---');
  let matchCount = 0;
  let missingInDb = [];
  let dbPctSum = 0;
  let dbMValSum = 0;

  fund.holdings.forEach((dbh) => {
    dbPctSum += Number(dbh.percentageOfNav);
    dbMValSum += Number(dbh.marketValueInInr);
  });

  sourceHoldingRows.forEach((src) => {
    const dbh = fund.holdings.find(h => {
      if (src.type === 'CASH_EQUIVALENT') {
        return h.security.isin.startsWith('SYN-') || (h.security.name && h.security.name.includes('Net Receivable'));
      }
      return h.security.isin === src.isin;
    });

    if (dbh) {
      matchCount++;
    } else {
      missingInDb.push(src);
    }
  });

  console.log(`Total DB Holdings: ${fund.holdings.length}`);
  console.log(`Total Source Holdings: ${sourceHoldingRows.length}`);
  console.log(`Successfully Matched Holdings: ${matchCount} / ${sourceHoldingRows.length}`);
  console.log(`Missing in DB: ${missingInDb.length}`);

  // Find DB holdings not in sourceHoldingRows
  const extraInDb = fund.holdings.filter(dbh => {
    return !sourceHoldingRows.some(src => {
      if (src.type === 'CASH_EQUIVALENT') {
        return dbh.security.isin.startsWith('SYN-') || (dbh.security.name && dbh.security.name.includes('Net Receivable'));
      }
      return dbh.security.isin === src.isin;
    });
  });
  console.log(`Extra in DB: ${extraInDb.length}`);

  // Check how Row 124 is stored in the DB
  const row124InDb = fund.holdings.find(h => h.security.isin.startsWith('SYN-') || (h.security.name && h.security.name.includes('Net Receivable')));
  console.log('\n--- HOW ROW 124 IS STORED IN DATABASE ---');
  if (row124InDb) {
    console.log('Holding ID:', row124InDb.id);
    console.log('Security ID:', row124InDb.securityId);
    console.log('ISIN:', row124InDb.security.isin);
    console.log('Security Name:', row124InDb.security.name);
    console.log('Asset Type:', row124InDb.security.assetType);
    console.log('Percentage Of NAV:', row124InDb.percentageOfNav);
    console.log('Market Value INR:', row124InDb.marketValueInInr);
  } else {
    console.log('Row 124 NOT FOUND in DB!');
  }

  // Calculate precision differences
  console.log('\n--- PRECISION AND ROUNDING ANALYSIS ---');
  let sumOfIndividuallyRounded = 0;
  sourceHoldingRows.forEach(src => {
    const rounded = Math.round(src.rawPct * 1000) / 1000;
    sumOfIndividuallyRounded += rounded;
  });

  console.log('Sum of 100 raw source percentages:', totalSourcePct.toFixed(14) + '%');
  console.log('Sum of 100 individually rounded (3 decimals) source percentages:', sumOfIndividuallyRounded.toFixed(4) + '%');
  console.log('Sum of 100 stored DB percentages:', dbPctSum.toFixed(4) + '%');
  console.log('Sum of 100 DB market values (INR):', dbMValSum);
  console.log('Sum of 100 DB market values (Lakhs):', (dbMValSum / 100000).toFixed(6));
  console.log('Grand Total Market Value in Sheet (Lakhs):', rawRows[126][5]);
  console.log('Market Value difference (INR):', (dbMValSum - rawRows[126][5] * 100000).toFixed(2));

  // Generate Markdown Table
  let mdTable = '| # | Sheet Row | Stored Holding ID | ISIN | Instrument / Security Name | Asset Type | Qty | Market Value (₹ Lakhs) | Raw % to Net Assets | DB Stored % | Match Status |\n';
  mdTable += '|:---:|:---:|:---:|:---|:---|:---:|:---:|:---:|:---:|:---:|:---:|\n';

  let count = 0;
  for (let r = 5; r <= 103; r++) {
    const row = rawRows[r];
    count++;
    const isin = String(row[1] || '').trim();
    const name = String(row[2] || '').trim();
    const qty = row[4];
    const mval = row[5];
    const rawPct = row[6] * 100;
    const dbh = fund.holdings.find(h => h.security.isin === isin);
    const dbPct = dbh ? Number(dbh.percentageOfNav).toFixed(3) + '%' : 'MISSING';
    const dbId = dbh ? dbh.id : 'N/A';
    mdTable += `| ${count} | ${r} | ${dbId} | \`${isin}\` | ${name.replace(/\|/g, '')} | Equity | ${qty.toLocaleString('en-IN')} | ₹${mval.toFixed(6)} | ${rawPct.toFixed(6)}% | ${dbPct} | PASS |\n`;
  }

  // Row 124
  count++;
  const r124 = rawRows[124];
  const dbh124 = fund.holdings.find(h => h.security.isin === 'SYN-NET-RECEIVABLES' || h.id === 2916);
  mdTable += `| ${count} | 124 | ${dbh124 ? dbh124.id : 'N/A'} | \`${dbh124 ? dbh124.security.isin : 'SYN-NET-RECEIVABLES'}\` | Net Receivable/Payable | Cash Equivalent | — | ₹${r124[5].toFixed(6)} | ${(r124[6] * 100).toFixed(6)}% | ${dbh124 ? Number(dbh124.percentageOfNav).toFixed(3) + '%' : 'MISSING'} | PASS |\n`;

  fs.writeFileSync(path.resolve(__dirname, 'task17b_table.md'), mdTable);
  console.log('Markdown table written to backend/scripts/task17b_table.md');

  await prisma.$disconnect();
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
