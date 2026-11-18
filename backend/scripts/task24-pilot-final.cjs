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

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

function getSha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
}

async function runDetailedPilotAudit() {
  console.log('================================================================================');
  console.log('TASK 24: PHASE 4 — COMPREHENSIVE FIVE-SCHEME PILOT AUDIT & FIELD MAPPING');
  console.log('================================================================================\n');

  // Initial DB check
  const preVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const preHoldingCount = await prisma.fundHolding.count();
  console.log(`Pre-Audit DB Baseline: Verified Schemes = ${preVerifiedCount}, Holdings = ${preHoldingCount}\n`);

  const pilots = [
    {
      id: 1,
      name: 'Motilal Oswal Nasdaq 100 Fund of Fund',
      broadCategory: 'FoF / Overseas',
      amcCode: 'motilal-oswal-mf',
      schemeCodeDirectGrowth: '145551',
      isinDirectGrowth: 'INF247L01700',
      schemeCodeRegularGrowth: '145549',
      isinRegularGrowth: 'INF109KC17F0',
      file: 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx',
      sheet: 'YO13',
      sourceUrl: 'https://www.motilaloswalmf.com/downloads/mutual-fund/monthly-portfolio',
      reportingDateOfficial: '2026-09-30',
      expectedAumLakhs: 803183.82,
      expectedAumCrores: 8031.8382,
      columnMapping: {
        srNo: 'Col A (Index 0)',
        securityName: 'Col B (Index 1)',
        isin: 'Col C (Index 2)',
        quantity: 'Col D (Index 3)',
        marketValueLakhs: 'Col E (Index 4)',
        percentageToAum: 'Col F (Index 5)',
        industry: 'Col G (Index 6)'
      }
    },
    {
      id: 2,
      name: 'Tata Digital India Fund',
      broadCategory: 'Sectoral / Thematic Equity',
      amcCode: 'tata-mf',
      schemeCodeDirectGrowth: '135795',
      isinDirectGrowth: 'INF277K01Z85',
      schemeCodeRegularGrowth: '135796',
      isinRegularGrowth: 'INF277K01Z51',
      file: '71_tata_all_schemes_2024_09.xlsx',
      sheet: 'TDIF',
      sourceUrl: 'https://www.tatamutualfund.com/downloads/portfolio-disclosure',
      reportingDateOfficial: '2026-09-30',
      expectedAumLakhs: 1205205.56,
      expectedAumCrores: 12052.0556,
      columnMapping: {
        securityName: 'Col A (Index 0)',
        yield: 'Col B (Index 1)',
        industry: 'Col C (Index 2)',
        isin: 'Col D (Index 3)',
        quantity: 'Col E (Index 4)',
        marketValueLakhs: 'Col F (Index 5)',
        percentageToAum: 'Col G (Index 6)'
      }
    },
    {
      id: 3,
      name: 'SBI Contra Fund',
      broadCategory: 'Contra / Value Equity',
      amcCode: 'sbi-mf',
      schemeCodeDirectGrowth: '119835',
      isinDirectGrowth: 'INF200K01RA0',
      schemeCodeRegularGrowth: '102414',
      isinRegularGrowth: 'INF200K01362',
      file: '6_sbi_all_schemes_2024_09.xlsx',
      sheet: 'SCF',
      sourceUrl: 'https://www.sbimf.com/en-us/portfolios',
      reportingDateOfficial: '2026-09-30',
      expectedAumLakhs: 4132663.00,
      expectedAumCrores: 41326.6300,
      columnMapping: {
        schemeInternalCode: 'Col A (Index 0)',
        securityName: 'Col B (Index 1)',
        isin: 'Col C (Index 2)',
        industryOrRating: 'Col D (Index 3)',
        quantity: 'Col E (Index 4)',
        marketValueLakhs: 'Col F (Index 5)',
        percentageToAum: 'Col G (Index 6)',
        ytm: 'Col H (Index 7)',
        ytc: 'Col I (Index 8)'
      }
    },
    {
      id: 4,
      name: 'Nippon India Corporate Bond Fund',
      broadCategory: 'Corporate Debt',
      amcCode: 'nippon-mf',
      schemeCodeDirectGrowth: '118807',
      isinDirectGrowth: 'INF204K01D63',
      schemeCodeRegularGrowth: '100856',
      isinRegularGrowth: 'INF204K01EF9',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'IP',
      sourceUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx',
      reportingDateOfficial: '2026-09-30',
      expectedAumLakhs: 890719.68,
      expectedAumCrores: 8907.1968,
      columnMapping: {
        schemeInternalCode: 'Col A (Index 0)',
        isin: 'Col B (Index 1)',
        securityName: 'Col C (Index 2)',
        ratingOrIndustry: 'Col D (Index 3)',
        quantity: 'Col E (Index 4)',
        marketValueLakhs: 'Col F (Index 5)',
        percentageToNav: 'Col G (Index 6)',
        yield: 'Col H (Index 7)'
      }
    },
    {
      id: 5,
      name: 'Baroda BNP Paribas Aggressive Hybrid Fund',
      broadCategory: 'Aggressive Hybrid',
      amcCode: 'baroda-bnp-paribas-mf',
      schemeCodeDirectGrowth: '147414',
      isinDirectGrowth: 'INF789F1AMF1',
      schemeCodeRegularGrowth: '147415',
      isinRegularGrowth: 'INF789F1AMH7',
      file: '69_baroda_bnpparibas_2024_09.xls',
      sheet: 'T0ME19',
      sourceUrl: 'https://www.barodabnpparibasmf.in/downloads/monthly-portfolio-disclosures',
      reportingDateOfficial: '2026-09-30',
      expectedAumLakhs: 119718.98,
      expectedAumCrores: 1197.1898,
      columnMapping: {
        schemeInternalCode: 'Col A (Index 0)',
        securityName: 'Col B (Index 1)',
        isin: 'Col C (Index 2)',
        industryOrRating: 'Col D (Index 3)',
        quantity: 'Col E (Index 4)',
        marketValueLakhs: 'Col F (Index 5)',
        percentageToNav: 'Col G (Index 6)',
        ytm: 'Col H (Index 7)'
      }
    }
  ];

  const auditOutput = [];

  for (const p of pilots) {
    console.log(`--------------------------------------------------------------------------------`);
    console.log(`PILOT ${p.id}: ${p.name} [${p.broadCategory}]`);
    console.log(`--------------------------------------------------------------------------------`);

    // 1. Verify DB records for this fund
    const dbDirectGrowth = await prisma.mutualFund.findUnique({
      where: { schemeCode: p.schemeCodeDirectGrowth },
      include: { amc: true }
    });
    const dbRegularGrowth = await prisma.mutualFund.findUnique({
      where: { schemeCode: p.schemeCodeRegularGrowth },
      include: { amc: true }
    });

    console.log(`Database Matching Records:`);
    console.log(`  Direct Growth:  AMFI ${p.schemeCodeDirectGrowth} | ISIN: ${dbDirectGrowth?.isin} | NAV: ₹${dbDirectGrowth?.latestNav} (${dbDirectGrowth?.navDate?.toISOString().slice(0, 10)}) | Status: ${dbDirectGrowth?.portfolioStatus}`);
    console.log(`  Regular Growth: AMFI ${p.schemeCodeRegularGrowth} | ISIN: ${dbRegularGrowth?.isin} | NAV: ₹${dbRegularGrowth?.latestNav} (${dbRegularGrowth?.navDate?.toISOString().slice(0, 10)}) | Status: ${dbRegularGrowth?.portfolioStatus}`);

    // 2. File verification
    const filePath = path.join(disclosuresDir, p.file);
    const fileStats = fs.statSync(filePath);
    const sha = getSha256(filePath);

    console.log(`\nWorkbook Verification:`);
    console.log(`  File: ${p.file}`);
    console.log(`  Size: ${fileStats.size.toLocaleString()} bytes`);
    console.log(`  SHA-256: ${sha}`);
    console.log(`  Target Sheet: ${p.sheet}`);
    console.log(`  Source URL: ${p.sourceUrl}`);
    console.log(`  Reporting Date: ${p.reportingDateOfficial}`);

    // 3. Inspect sheet contents and extract holdings
    const wb = xlsx.readFile(filePath);
    const ws = wb.Sheets[p.sheet];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`  Sheet Rows: ${rows.length}`);

    // Extract holdings matching ISIN pattern
    const parsedHoldings = [];
    let sumHoldingsMktVal = 0;
    let sumHoldingsPct = 0;

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.length === 0) continue;

      let isin = null;
      for (let c = 0; c < row.length; c++) {
        const val = String(row[c] || '').trim();
        if (/^(IN[A-Z0-9]{10})$/.test(val)) {
          isin = val;
          break;
        }
      }

      if (isin) {
        let secName = 'Unknown';
        let industryOrRating = 'N/A';
        let qty = 0;
        let mktVal = 0;
        let pct = 0;
        let yieldVal = null;

        if (p.id === 1) { // Motilal Oswal FoF
          secName = String(row[1] || '').trim();
          industryOrRating = 'Mutual Fund Units / ETF';
          qty = Number(row[4]) || 0;
          mktVal = Number(row[5]) || 0;
          pct = Number(row[6]) || 0;
        } else if (p.id === 2) { // Tata Digital India
          secName = String(row[1] || '').trim();
          yieldVal = row[2] !== 'NA' && row[2] ? Number(row[2]) : null;
          industryOrRating = String(row[3] || '').trim();
          qty = Number(row[5]) || 0;
          mktVal = Number(row[6]) || 0;
          pct = Number(row[7]) || 0;
        } else if (p.id === 3) { // SBI Contra
          secName = String(row[2] || '').trim();
          industryOrRating = String(row[4] || '').trim();
          qty = Number(row[5]) || 0;
          mktVal = Number(row[6]) || 0;
          pct = Number(row[7]) || 0;
          yieldVal = Number(row[8]) || null;
        } else if (p.id === 4) { // Nippon India Corporate Bond
          secName = String(row[2] || '').trim();
          industryOrRating = String(row[3] || '').trim();
          qty = Number(row[4]) || 0;
          mktVal = Number(row[5]) || 0;
          pct = (Number(row[6]) || 0) * 100;
          yieldVal = Number(row[7]) || null;
        } else if (p.id === 5) { // Baroda BNP Paribas Aggressive Hybrid
          secName = String(row[1] || '').trim();
          industryOrRating = String(row[3] || '').trim();
          qty = Number(row[4]) || 0;
          mktVal = Number(row[5]) || 0;
          pct = (Number(row[6]) || 0) * 100;
          yieldVal = Number(row[7]) || null;
        }

        parsedHoldings.push({
          rowNumber: r + 1,
          isin,
          securityName: secName,
          industryOrRating,
          quantity: qty,
          marketValueLakhs: mktVal,
          portfolioPercentage: Math.round(pct * 10000) / 10000,
          yieldVal
        });

        sumHoldingsMktVal += mktVal;
        sumHoldingsPct += pct;
      }
    }

    console.log(`\nPortfolio Holdings Summary:`);
    console.log(`  Extracted Security Count: ${parsedHoldings.length}`);
    console.log(`  Investments Market Value: ₹${sumHoldingsMktVal.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Lakhs`);
    console.log(`  Official Scheme AUM:      ₹${p.expectedAumLakhs.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Lakhs (= ₹${p.expectedAumCrores} Crores)`);
    console.log(`  Securities % of AUM:      ${(sumHoldingsPct).toFixed(2)}%`);
    console.log(`  Cash & Net Current Assets: ₹${(p.expectedAumLakhs - sumHoldingsMktVal).toFixed(2)} Lakhs (${(100 - sumHoldingsPct).toFixed(2)}%)`);

    console.log(`\nTop 5 Disclosed Holdings:`);
    parsedHoldings.slice(0, 5).forEach((h, idx) => {
      console.log(`  ${idx + 1}. [${h.isin}] ${h.securityName.padEnd(35, ' ')} | ${h.industryOrRating.padEnd(20, ' ')} | Qty: ${h.quantity.toLocaleString().padStart(12, ' ')} | MktVal: ₹${h.marketValueLakhs.toFixed(2).padStart(11, ' ')}L (${h.portfolioPercentage.toFixed(2)}%)`);
    });

    auditOutput.push({
      pilotId: p.id,
      schemeName: p.name,
      broadCategory: p.broadCategory,
      amcCode: p.amcCode,
      reportingDateOfficial: p.reportingDateOfficial,
      sourceUrl: p.sourceUrl,
      workbookFile: p.file,
      fileSizeBytes: fileStats.size,
      fileSha256: sha,
      sheetName: p.sheet,
      columnMapping: p.columnMapping,
      officialAumLakhs: p.expectedAumLakhs,
      officialAumCrores: p.expectedAumCrores,
      extractedHoldingsCount: parsedHoldings.length,
      sumHoldingsMarketValueLakhs: Math.round(sumHoldingsMktVal * 100) / 100,
      sumHoldingsPercentage: Math.round(sumHoldingsPct * 100) / 100,
      cashAndNetCurrentAssetsLakhs: Math.round((p.expectedAumLakhs - sumHoldingsMktVal) * 100) / 100,
      cashAndNetCurrentAssetsPercentage: Math.round((100 - sumHoldingsPct) * 100) / 100,
      sampleHoldings: parsedHoldings.slice(0, 5),
      databaseVariants: {
        directGrowth: {
          schemeCode: p.schemeCodeDirectGrowth,
          isin: dbDirectGrowth?.isin,
          latestNav: dbDirectGrowth?.latestNav ? Number(dbDirectGrowth.latestNav) : null,
          navDate: dbDirectGrowth?.navDate?.toISOString().slice(0, 10),
          portfolioStatus: dbDirectGrowth?.portfolioStatus
        },
        regularGrowth: {
          schemeCode: p.schemeCodeRegularGrowth,
          isin: dbRegularGrowth?.isin,
          latestNav: dbRegularGrowth?.latestNav ? Number(dbRegularGrowth.latestNav) : null,
          navDate: dbRegularGrowth?.navDate?.toISOString().slice(0, 10),
          portfolioStatus: dbRegularGrowth?.portfolioStatus
        }
      }
    });
  }

  // Final verification that DB was NOT modified
  const postVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const postHoldingCount = await prisma.fundHolding.count();

  console.log(`\n================================================================================`);
  console.log('SAFETY & READ-ONLY INTEGRITY CHECK:');
  console.log(`  Verified Schemes: Pre = ${preVerifiedCount}, Post = ${postVerifiedCount} (${preVerifiedCount === postVerifiedCount ? 'UNMODIFIED ✓' : 'VIOLATION ✗'})`);
  console.log(`  Holdings Count:   Pre = ${preHoldingCount}, Post = ${postHoldingCount} (${preHoldingCount === postHoldingCount ? 'UNMODIFIED ✓' : 'VIOLATION ✗'})`);
  console.log('================================================================================\n');

  if (preVerifiedCount !== postVerifiedCount || preHoldingCount !== postHoldingCount) {
    throw new Error('Database integrity violation: records were modified during read-only pilot audit!');
  }

  const outPath = path.resolve(__dirname, '../data/backups/task24_five_pilot_detailed_audit.json');
  fs.writeFileSync(outPath, JSON.stringify(auditOutput, null, 2));
  console.log(`✓ Detailed 5-Scheme Pilot Audit saved to:\n  ${outPath}`);

  await prisma.$disconnect();
}

runDetailedPilotAudit().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
