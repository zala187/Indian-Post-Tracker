const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xlsx = require('xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

function getSha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
}

async function inspectScheme(config) {
  console.log(`\n================================================================================`);
  console.log(`FORENSIC AUDIT: [${config.amfiCode}] ${config.name}`);
  console.log(`File: ${config.file} | Sheet: ${config.sheet}`);
  console.log(`================================================================================`);

  const filePath = path.join(baseDataDir, config.file);
  const sha256 = getSha256(filePath);
  console.log(`1. Source Workbook Evidence:`);
  console.log(`   File: ${config.file}`);
  console.log(`   SHA-256: ${sha256}`);
  console.log(`   Official URL: ${config.url}`);

  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets[config.sheet];
  const rawRows = xlsx.utils.sheet_to_json(sheet, { header: 1 });

  console.log(`   Total raw rows in sheet "${config.sheet}": ${rawRows.length}`);

  // Print first 8 rows
  console.log(`\n2. Header / Preamble rows:`);
  for (let r = 0; r < Math.min(8, rawRows.length); r++) {
    const row = rawRows[r] || [];
    console.log(`   Row ${r}:`, JSON.stringify(row));
  }

  // Print last 15 rows of the sheet (looking for grand total, net current assets, cash margins, footnotes)
  console.log(`\n3. Ending rows (Summary, Cash, Liabilities, Grand Total):`);
  for (let r = Math.max(0, rawRows.length - 25); r < rawRows.length; r++) {
    const row = rawRows[r] || [];
    const text = row.filter(c => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');
    if (text) {
      console.log(`   Row ${r}: ${text}`);
    }
  }

  // Fetch database holdings
  const dbFund = await prisma.mutualFund.findUnique({
    where: { schemeCode: config.amfiCode },
    include: {
      holdings: {
        include: { security: true },
        orderBy: { id: 'asc' }
      }
    }
  });

  console.log(`\n4. Database Records for ${config.amfiCode}:`);
  console.log(`   DB ID: ${dbFund.id} | Scheme: "${dbFund.schemeName}" | Status: ${dbFund.portfolioStatus}`);
  console.log(`   Total Holdings in DB: ${dbFund.holdings.length}`);

  const dbPctSum = dbFund.holdings.reduce((s, h) => s + Number(h.percentageOfNav), 0);
  const dbMValSum = dbFund.holdings.reduce((s, h) => s + Number(h.marketValueInInr), 0);
  console.log(`   DB Sum of %: ${dbPctSum.toFixed(6)}% | DB Stored AUM: ₹${(dbMValSum / 1e7).toFixed(2)} Cr`);

  // Parse all holdings from the sheet line by line with full precision
  const sourceHoldingRows = [];
  const sourceNonHoldingRows = [];

  for (let r = 0; r < rawRows.length; r++) {
    const row = rawRows[r] || [];
    // Identify row properties based on file structure
    let isin = '';
    let name = '';
    let ratingOrIndustry = '';
    let quantity = null;
    let marketValueLakhs = null;
    let pctVal = null;
    let rawPctCell = null;

    if (config.file.includes('NIMF')) {
      // NIMF format: Col 0: RLMF code, Col 1: ISIN, Col 2: Name, Col 3: Industry, Col 4: Qty, Col 5: MVal Lakhs, Col 6: % to NAV
      const text1 = String(row[1] || '').trim();
      const text2 = String(row[2] || '').trim();

      if (text1 && (text1.startsWith('IN') || text1.startsWith('SYN-'))) {
        isin = text1;
        name = text2;
        ratingOrIndustry = String(row[3] || '').trim();
        quantity = row[4];
        marketValueLakhs = row[5];
        rawPctCell = row[6];
      } else if (text1.toLowerCase().includes('triparty repo') || text2.toLowerCase().includes('triparty repo')) {
        isin = 'SYN-RBI-REV-REPO';
        name = text2 || 'Triparty Repo';
        ratingOrIndustry = 'Cash & Equivalents';
        quantity = row[4] || 1;
        marketValueLakhs = row[5];
        rawPctCell = row[6];
      } else if (text1.toLowerCase().includes('cash margin') || text2.toLowerCase().includes('cash margin')) {
        isin = 'SYN-CASHMARGINCC';
        name = text2 || text1;
        ratingOrIndustry = 'Cash & Equivalents';
        marketValueLakhs = row[5];
        rawPctCell = row[6];
      } else if (text1.toLowerCase().includes('net current assets') || text2.toLowerCase().includes('net current assets')) {
        isin = 'SYN-NET-RECEIVABLES';
        name = text2 || text1;
        ratingOrIndustry = 'Cash & Equivalents';
        marketValueLakhs = row[5];
        rawPctCell = row[6];
      } else if (row.filter(Boolean).length > 2) {
        // Non-holding row with content
        sourceNonHoldingRows.push({ rowIdx: r, content: row });
      }
    } else if (config.file.includes('groww')) {
      // Groww format: Col 1: ISIN, Col 2: Name, Col 3: Industry, Col 4: Qty, Col 5: MVal Lakhs, Col 6: % To Net Assets
      const text1 = String(row[1] || '').trim();
      const text2 = String(row[2] || '').trim();

      if (text1 && (text1.startsWith('IN') || text1.startsWith('SYN-'))) {
        isin = text1;
        name = text2;
        ratingOrIndustry = String(row[3] || '').trim();
        quantity = row[4];
        marketValueLakhs = row[5];
        rawPctCell = row[6];
      } else if (text2.toLowerCase().includes('net receivable') || text2.toLowerCase().includes('net payable') || text2.toLowerCase().includes('treps')) {
        isin = text2.toLowerCase().includes('treps') ? 'SYN-TREPS-MKT' : 'SYN-NET-RECEIVABLES';
        name = text2;
        ratingOrIndustry = 'Cash & Equivalents';
        quantity = row[4];
        marketValueLakhs = row[5];
        rawPctCell = row[6];
      } else if (row.filter(Boolean).length > 2) {
        sourceNonHoldingRows.push({ rowIdx: r, content: row });
      }
    }

    if (isin) {
      let numericPct = null;
      if (typeof rawPctCell === 'number') {
        numericPct = rawPctCell;
      } else if (typeof rawPctCell === 'string') {
        numericPct = parseFloat(rawPctCell.replace(/\$/g, '').replace(/%/g, '').replace(/,/g, ''));
      }

      sourceHoldingRows.push({
        rowIdx: r,
        isin,
        name,
        ratingOrIndustry,
        quantity,
        marketValueLakhs,
        rawPctCell,
        numericPct
      });
    }
  }

  console.log(`\n5. Extracted Source Holding Rows: ${sourceHoldingRows.length}`);
  console.log(`   Source Non-Holding Rows (Subtotals, Headers, Notes): ${sourceNonHoldingRows.length}`);

  // Look for Grand Total row in non-holding rows
  const grandTotalRow = rawRows.find(r => {
    const str = (r || []).join(' ').toLowerCase();
    return str.includes('grand total') || str.includes('total net assets') || (str.includes('total') && (r || []).length > 4);
  });
  console.log(`   Grand Total Row from Sheet:`, JSON.stringify(grandTotalRow));

  // Compare holding rows with DB holdings
  console.log(`\n6. Source vs Database Holding-by-Holding Match:`);
  let matchedCount = 0;
  let mismatchedPct = [];

  for (const sh of sourceHoldingRows) {
    const dbH = dbFund.holdings.find(h => h.security.isin === sh.isin);
    if (!dbH) {
      console.log(`   [MISSING IN DB] Row ${sh.rowIdx}: [${sh.isin}] "${sh.name}" | Pct: ${sh.numericPct} | MVal: ${sh.marketValueLakhs}`);
    } else {
      matchedCount++;
      // Compare pct
      const dbPct = Number(dbH.percentageOfNav);
      // In NIMF, rawPct is decimal fraction (e.g. 0.0472 -> 4.72%)
      let expectedPct = sh.numericPct;
      if (expectedPct <= 1.05 && expectedPct > 0) expectedPct = expectedPct * 100;
      expectedPct = Math.round(expectedPct * 1000) / 1000;

      if (Math.abs(dbPct - expectedPct) > 0.0001) {
        mismatchedPct.push({ isin: sh.isin, name: sh.name, dbPct, rawPct: sh.rawPctCell, expectedPct });
      }
    }
  }

  console.log(`   Matched Holdings Count: ${matchedCount} / ${sourceHoldingRows.length}`);
  console.log(`   Percentage Mismatches against parser logic: ${mismatchedPct.length}`);
  if (mismatchedPct.length > 0) {
    console.log(`   Mismatches sample:`, mismatchedPct.slice(0, 5));
  }

  // Check unrepresented rows or cash adjustments
  console.log(`\n7. Detailed Analysis of Rows not in DB (if any):`);
  for (let r = 0; r < rawRows.length; r++) {
    const row = rawRows[r] || [];
    const text = row.map(c => String(c || '').trim()).filter(Boolean).join(' | ');
    if (
      text.toLowerCase().includes('net current') ||
      text.toLowerCase().includes('receivable') ||
      text.toLowerCase().includes('cash margin') ||
      text.toLowerCase().includes('repo') ||
      text.toLowerCase().includes('derivative') ||
      text.toLowerCase().includes('futures') ||
      text.toLowerCase().includes('margin')
    ) {
      console.log(`   Row ${r}: ${text}`);
    }
  }

  return {
    amfiCode: config.amfiCode,
    name: config.name,
    dbHoldings: dbFund.holdings.length,
    dbPctSum: dbPctSum.toFixed(4),
    dbMValSum: (dbMValSum / 1e7).toFixed(2),
    sourceRows: sourceHoldingRows.length,
    grandTotalRow
  };
}

async function main() {
  const configs = [
    {
      amfiCode: '118678',
      name: 'Nippon India Vision Large & Mid Cap Fund',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'GS',
      url: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
    },
    {
      amfiCode: '118692',
      name: 'Nippon India Focused Fund',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'LE',
      url: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
    },
    {
      amfiCode: '141808',
      name: 'Groww ELSS Tax Saver Fund',
      file: '78_groww_monthly_portfolio_2024_09.xlsx',
      sheet: 'IB11',
      url: 'https://growwmf.in/statutory-disclosures'
    }
  ];

  for (const c of configs) {
    await inspectScheme(c);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
