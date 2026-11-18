const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const dir = path.resolve(__dirname, '../data/verified-disclosures');

function sha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
}

async function verifyFivePilotSchemes() {
  console.log('================================================================================');
  console.log('TASK 24: PHASE 4 — FIVE-SCHEME PILOT SOURCE & HOLDINGS VERIFICATION');
  console.log('================================================================================\n');

  const pilotDefinitions = [
    {
      pilotId: 1,
      schemeNameSearch: 'Motilal Oswal Nasdaq 100',
      categorySearch: 'FoF',
      amcCode: 'motilal-oswal-mf',
      workbookFile: 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx',
      sheetName: 'YO13',
      sourceUrl: 'https://www.motilaloswalmf.com/downloads/mutual-fund/monthly-portfolio',
    },
    {
      pilotId: 2,
      schemeNameSearch: 'Tata Digital India Fund',
      categorySearch: null,
      amcCode: 'tata-mf',
      workbookFile: '71_tata_all_schemes_2024_09.xlsx',
      sheetName: 'TDIF',
      sourceUrl: 'https://www.tatamutualfund.com/downloads/portfolio-disclosure',
    },
    {
      pilotId: 3,
      schemeNameSearch: 'Contra',
      categorySearch: null,
      amcCode: 'sbi-mf',
      workbookFile: '6_sbi_all_schemes_2024_09.xlsx',
      sheetName: 'SCF',
      sourceUrl: 'https://www.sbimf.com/en-us/portfolios',
    },
    {
      pilotId: 4,
      schemeNameSearch: 'Nippon India Corporate Bond',
      categorySearch: null,
      amcCode: 'nippon-india-mf',
      workbookFile: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheetName: 'IP',
      sourceUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx',
    },
    {
      pilotId: 5,
      schemeNameSearch: 'Baroda BNP Paribas Balanced Advantage',
      categorySearch: null,
      amcCode: 'baroda-bnp-paribas-mf',
      workbookFile: '69_baroda_bnpparibas_2024_09.xls',
      sheetName: 'BAF',
      sourceUrl: 'https://www.barodabnpparibasmf.in/downloads/monthly-portfolio-disclosures',
    },
  ];

  const results = [];

  for (const def of pilotDefinitions) {
    console.log(`--------------------------------------------------------------------------------`);
    console.log(`PILOT SCHEME ${def.pilotId}: ${def.schemeNameSearch} (${def.workbookFile} -> ${def.sheetName})`);
    console.log(`--------------------------------------------------------------------------------`);

    const wbPath = path.join(dir, def.workbookFile);
    if (!fs.existsSync(wbPath)) {
      console.error(`ERROR: Workbook ${def.workbookFile} not found!`);
      continue;
    }

    const fileSha256 = sha256(wbPath);
    const fileSize = fs.statSync(wbPath).size;

    console.log(`Workbook Verification:`);
    console.log(`  File: ${def.workbookFile} (${fileSize.toLocaleString()} bytes)`);
    console.log(`  SHA-256: ${fileSha256}`);
    console.log(`  Target Sheet: ${def.sheetName}`);
    console.log(`  Official Source URL: ${def.sourceUrl}`);

    const wb = xlsx.readFile(wbPath);
    const ws = wb.Sheets[def.sheetName];
    if (!ws) {
      console.error(`ERROR: Sheet ${def.sheetName} not found in ${def.workbookFile}!`);
      continue;
    }

    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`  Total Sheet Rows: ${rows.length}`);

    // Inspect first 10 rows
    console.log(`  Header Row Excerpt:`);
    for (let r = 0; r < Math.min(8, rows.length); r++) {
      const row = rows[r];
      if (row && row.length > 0 && row.some((c) => c !== null && c !== undefined && c !== '')) {
        console.log(`    [Row ${r}] ${JSON.stringify(row.slice(0, 6))}`);
      }
    }

    // Find database matching records
    const whereCond = {
      amc: { code: def.amcCode },
      schemeName: { contains: def.schemeNameSearch, mode: 'insensitive' },
    };
    if (def.categorySearch) {
      whereCond.category = { contains: def.categorySearch, mode: 'insensitive' };
    }

    const dbFunds = await prisma.mutualFund.findMany({
      where: whereCond,
      include: { amc: true },
      orderBy: { schemeCode: 'asc' },
    });

    console.log(`\n  Database AMFI Variants Found (${dbFunds.length} variants):`);
    dbFunds.forEach((f) => {
      console.log(
        `    - AMFI: ${f.schemeCode.padEnd(8, ' ')} | ISIN: ${(f.isin || 'N/A').padEnd(14, ' ')} | Plan: ${f.planType.padEnd(8, ' ')} | Option: ${f.optionType.padEnd(8, ' ')} | NAV: ₹${f.latestNav} (${f.navDate?.toISOString().slice(0, 10)}) | Status: ${f.portfolioStatus}`
      );
    });

    // Inspect sample holdings rows from sheet
    const sampleHoldings = [];
    let totalPct = 0;
    let totalMkt = 0;

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.length === 0) continue;
      // Look for ISIN pattern INE... or INF... or IN00... or synthetic
      const isinCell = row.find((c) => typeof c === 'string' && /^(IN[A-Z0-9]{10}|SYN-[A-Z0-9-]+)/.test(c.trim()));
      if (isinCell) {
        sampleHoldings.push({
          rowIdx: r,
          isin: isinCell.trim(),
          name: row[1] || row[0] || 'Unknown',
          rawRow: row.filter((c) => c !== null && c !== undefined).slice(0, 7),
        });
      }
    }

    console.log(`\n  Disclosed Holdings Detected in Sheet: ${sampleHoldings.length} security rows`);
    if (sampleHoldings.length > 0) {
      console.log(`  Sample First 3 Disclosed Holdings:`);
      sampleHoldings.slice(0, 3).forEach((h) => {
        console.log(`    Row ${h.rowIdx}: ISIN: ${h.isin} | Data: ${JSON.stringify(h.rawRow)}`);
      });
    }

    results.push({
      pilotId: def.pilotId,
      workbookFile: def.workbookFile,
      fileSha256,
      sheetName: def.sheetName,
      sourceUrl: def.sourceUrl,
      totalSheetRows: rows.length,
      detectedHoldingsCount: sampleHoldings.length,
      sampleHoldings: sampleHoldings.slice(0, 5),
      dbVariants: dbFunds.map((f) => ({
        id: f.id,
        schemeCode: f.schemeCode,
        schemeName: f.schemeName,
        isin: f.isin,
        planType: f.planType,
        optionType: f.optionType,
        latestNav: f.latestNav ? Number(f.latestNav) : null,
        navDate: f.navDate ? f.navDate.toISOString().slice(0, 10) : null,
        portfolioStatus: f.portfolioStatus,
      })),
    });
  }

  const outPath = path.resolve(__dirname, '../data/backups/task24_five_pilot_verification_results.json');
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`\n✓ Five Pilot Verification details saved to:\n  ${outPath}`);

  await prisma.$disconnect();
}

verifyFivePilotSchemes().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
