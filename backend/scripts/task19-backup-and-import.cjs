const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');
const xlsx = require('../node_modules/xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');
const backupDir = path.resolve(__dirname, '../data/backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

function getSha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
}

function parseNipponSheet(filePath, sheetName) {
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  const holdings = [];

  for (let r = 4; r < rows.length; r++) {
    const row = rows[r] || [];
    const text1 = String(row[1] || '').trim();
    const text2 = String(row[2] || '').trim();

    if (text1 && (text1.startsWith('IN') || text1.startsWith('SYN-'))) {
      const isin = text1;
      const name = text2;
      const industry = String(row[3] || '').trim();
      const quantity = typeof row[4] === 'number' ? row[4] : null;
      const mvalLakhs = typeof row[5] === 'number' ? row[5] : null;
      let pct = null;
      if (typeof row[6] === 'number') {
        pct = row[6] * 100;
      }
      if (mvalLakhs !== null && pct !== null) {
        holdings.push({
          rowIdx: r,
          isin,
          name,
          sector: industry,
          assetType: 'EQUITY',
          quantity,
          marketValueInInr: Math.round(mvalLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pct * 1000) / 1000,
          rawPct: pct
        });
      }
    } else if (text2.includes('Triparty Repo') && !text2.includes('Subtotal') && !text2.includes('Total')) {
      const mvalLakhs = typeof row[5] === 'number' ? row[5] : null;
      let pct = typeof row[6] === 'number' ? row[6] * 100 : null;
      if (mvalLakhs !== null && pct !== null) {
        holdings.push({
          rowIdx: r,
          isin: 'SYN-RBI-REV-REPO',
          name: 'Triparty Repo/ Reverse Repo Instrument',
          sector: 'Money Market',
          assetType: 'CASH_EQUIVALENT',
          quantity: null,
          marketValueInInr: Math.round(mvalLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pct * 1000) / 1000,
          rawPct: pct
        });
      }
    } else if (String(row[0] || '').includes('CCILMGN') || text2.includes('Cash Margin - CCIL')) {
      const mvalLakhs = typeof row[5] === 'number' ? row[5] : null;
      let pct = typeof row[6] === 'number' ? row[6] * 100 : null;
      if (mvalLakhs !== null && pct !== null && mvalLakhs > 0) {
        holdings.push({
          rowIdx: r,
          isin: 'SYN-CASHMARGINCC',
          name: 'Cash Margin - CCIL',
          sector: 'Others',
          assetType: 'CASH_EQUIVALENT',
          quantity: null,
          marketValueInInr: Math.round(mvalLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pct * 1000) / 1000,
          rawPct: pct
        });
      }
    }
  }
  return holdings;
}

function parseBarodaSheet(filePath, sheetName) {
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  const holdings = [];

  for (let r = 4; r < rows.length; r++) {
    const row = rows[r] || [];
    const name = String(row[1] || '').trim();
    const isin = String(row[3] || '').trim();
    const industry = String(row[4] || '').trim();
    const quantity = typeof row[5] === 'number' ? row[5] : null;
    const mvalLakhs = typeof row[6] === 'number' ? row[6] : null;
    let pct = typeof row[7] === 'number' ? row[7] * 100 : null;

    if (isin && isin.startsWith('IN')) {
      if (mvalLakhs !== null && pct !== null) {
        holdings.push({
          rowIdx: r,
          isin,
          name,
          sector: industry,
          assetType: 'EQUITY',
          quantity,
          marketValueInInr: Math.round(mvalLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pct * 1000) / 1000,
          rawPct: pct
        });
      }
    } else if (name.includes('TREPS') || name.includes('Reverse Repo') || name.includes('Triparty')) {
      if (mvalLakhs !== null && pct !== null) {
        holdings.push({
          rowIdx: r,
          isin: 'SYN-BARODA-TREPS',
          name: name || 'TREPS / Reverse Repo Investments',
          sector: 'Money Market',
          assetType: 'CASH_EQUIVALENT',
          quantity: null,
          marketValueInInr: Math.round(mvalLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pct * 1000) / 1000,
          rawPct: pct
        });
      }
    }
  }
  return holdings;
}

const IMPORT_CONFIGS = [
  {
    amfiCode: '152033',
    name: 'Nippon India Innovation Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'IT',
    type: 'NIPPON',
    url: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx',
    portfolioDate: new Date('2026-09-30T00:00:00.000Z'),
    reportedAumCrores: 2923.04
  },
  {
    amfiCode: '153693',
    name: 'Nippon India MNC Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'MC',
    type: 'NIPPON',
    url: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx',
    portfolioDate: new Date('2026-09-30T00:00:00.000Z'),
    reportedAumCrores: 400.73
  },
  {
    amfiCode: '150187',
    name: 'BARODA BNP PARIBAS LARGE CAP FUND',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME04',
    type: 'BARODA',
    url: 'https://www.barodabnpparibasmf.in/downloads/monthly-portfolio-scheme',
    portfolioDate: new Date('2026-09-30T00:00:00.000Z'),
    reportedAumCrores: 2465.19
  },
  {
    amfiCode: '150264',
    name: 'Baroda BNP Paribas Focused Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME20',
    type: 'BARODA',
    url: 'https://www.barodabnpparibasmf.in/downloads/monthly-portfolio-scheme',
    portfolioDate: new Date('2026-09-30T00:00:00.000Z'),
    reportedAumCrores: 520.41
  },
  {
    amfiCode: '150387',
    name: 'Baroda BNP Paribas Flexi Cap Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME25',
    type: 'BARODA',
    url: 'https://www.barodabnpparibasmf.in/downloads/monthly-portfolio-scheme',
    portfolioDate: new Date('2026-09-30T00:00:00.000Z'),
    reportedAumCrores: 1185.41
  }
];

async function run() {
  console.log('================================================================================');
  console.log('TASK 19: PRE-IMPORT BACKUP & ATOMIC INGESTION OF 5 APPROVED SCHEMES');
  console.log('================================================================================\n');

  // STEP 1: PRE-IMPORT BACKUP
  console.log('--- STEP 1: CREATING RESTORABLE PRE-IMPORT BACKUPS ---');
  const preSchemes = await prisma.mutualFund.count();
  const preVerified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const preHoldings = await prisma.fundHolding.count();
  const preSecurities = await prisma.security.count();
  const preSyncLogs = await prisma.batchSyncLog.count();

  console.log(`Pre-import Baseline:`);
  console.log(`  Total Schemes: ${preSchemes}`);
  console.log(`  Verified Schemes: ${preVerified}`);
  console.log(`  Holdings: ${preHoldings}`);
  console.log(`  Securities: ${preSecurities}`);
  console.log(`  Sync Logs: ${preSyncLogs}`);

  const jsonBackupPath = path.join(backupDir, 'task19_pre_import_backup.json');
  console.log(`Exporting JSON snapshot to: ${jsonBackupPath}...`);
  const allVerifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: { holdings: { include: { security: true } }, syncLogs: true }
  });
  fs.writeFileSync(jsonBackupPath, JSON.stringify(allVerifiedFunds, null, 2));
  const jsonSize = fs.statSync(jsonBackupPath).size;
  console.log(`JSON Backup completed successfully (${jsonSize.toLocaleString()} bytes).`);

  const sqlBackupPath = path.join(backupDir, 'task19_pre_import_backup.sql');
  console.log(`Exporting SQL dump to: ${sqlBackupPath}...`);
  try {
    execSync(`pg_dump -U postgres -h localhost -p 5432 -d mf_tracker_v2 -f "${sqlBackupPath}"`, {
      env: { ...process.env, PGPASSWORD: '<admin_password>' }
    });
    const sqlSize = fs.statSync(sqlBackupPath).size;
    console.log(`SQL Dump completed successfully (${sqlSize.toLocaleString()} bytes).`);
  } catch (err) {
    console.warn('Note: pg_dump CLI warning/fallback:', err.message);
  }

  // STEP 2: INGESTION OF 5 APPROVED SCHEMES
  console.log('\n--- STEP 2: ATOMIC INGESTION OF 5 APPROVED SCHEMES ---');
  const importResults = [];

  for (const cfg of IMPORT_CONFIGS) {
    console.log(`\nProcessing [${cfg.amfiCode}] ${cfg.name}...`);
    const filePath = path.join(baseDataDir, cfg.file);
    const sha256 = getSha256(filePath);

    const dbFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: cfg.amfiCode }
    });

    if (!dbFund) {
      throw new Error(`Scheme ${cfg.amfiCode} not found in database!`);
    }

    let holdings = [];
    if (cfg.type === 'NIPPON') {
      holdings = parseNipponSheet(filePath, cfg.sheet);
    } else if (cfg.type === 'BARODA') {
      holdings = parseBarodaSheet(filePath, cfg.sheet);
    }

    console.log(`Parsed ${holdings.length} holdings from sheet "${cfg.sheet}".`);

    const startTime = Date.now();

    // Atomic transaction for this fund
    await prisma.$transaction(async (tx) => {
      // 1. Ensure all securities exist
      for (const h of holdings) {
        let sec = await tx.security.findUnique({ where: { isin: h.isin } });
        if (!sec) {
          sec = await tx.security.create({
            data: {
              isin: h.isin,
              name: h.name,
              assetType: h.assetType,
              sector: h.sector || 'Unclassified'
            }
          });
        }
        h.securityId = sec.id;
      }

      // 2. Delete any old holdings for this fund if any (should be 0)
      await tx.fundHolding.deleteMany({
        where: { mutualFundId: dbFund.id, portfolioMonth: cfg.portfolioDate }
      });

      // 3. Insert new holdings
      for (const h of holdings) {
        await tx.fundHolding.create({
          data: {
            mutualFundId: dbFund.id,
            securityId: h.securityId,
            portfolioMonth: cfg.portfolioDate,
            quantity: h.quantity !== null ? h.quantity : undefined,
            marketValueInInr: h.marketValueInInr,
            percentageOfNav: h.percentageOfNav
          }
        });
      }

      // 4. Update fund status and AUM
      await tx.mutualFund.update({
        where: { id: dbFund.id },
        data: {
          portfolioStatus: 'PORTFOLIO_VERIFIED',
          aumCrores: cfg.reportedAumCrores
        }
      });

      // 5. Create BatchSyncLog
      const durationMs = Date.now() - startTime;
      await tx.batchSyncLog.create({
        data: {
          mutualFundId: dbFund.id,
          portfolioMonth: cfg.portfolioDate,
          syncType: 'TASK19_DISCLOSURE_IMPORT',
          recordsProcessed: holdings.length,
          source: `${cfg.file} [Sheet: ${cfg.sheet}] SHA256:${sha256.substring(0, 16)}`,
          status: 'COMPLETED',
          executionTimeMs: durationMs,
          startedAt: new Date(startTime),
          completedAt: new Date()
        }
      });
    });

    console.log(`Successfully ingested [${cfg.amfiCode}] with ${holdings.length} holdings.`);
    importResults.push({
      amfiCode: cfg.amfiCode,
      name: cfg.name,
      holdingsCount: holdings.length,
      pctSum: holdings.reduce((s, h) => s + h.rawPct, 0),
      mvalSum: holdings.reduce((s, h) => s + h.marketValueInInr, 0)
    });
  }

  // STEP 3: POST-IMPORT INTEGRITY VERIFICATION
  console.log('\n--- STEP 3: POST-IMPORT INTEGRITY AUDIT ---');
  const postSchemes = await prisma.mutualFund.count();
  const postVerified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const postHoldings = await prisma.fundHolding.count();
  const postSecurities = await prisma.security.count();
  const postSyncLogs = await prisma.batchSyncLog.count();

  console.log(`Post-import Counts:`);
  console.log(`  Total Schemes: ${postSchemes} (Expected: 14,430)`);
  console.log(`  Portfolio Verified: ${postVerified} (Expected: 30)`);
  console.log(`  Portfolio Unavailable: ${postSchemes - postVerified} (Expected: 14,400)`);
  console.log(`  Total Holdings: ${postHoldings} (Expected: 2,109)`);
  console.log(`  Unique Securities: ${postSecurities}`);
  console.log(`  Batch Sync Logs: ${postSyncLogs} (Expected: 57)`);

  console.log('\nIngested Schemes Detail:');
  importResults.forEach(r => {
    console.log(`  [${r.amfiCode}] ${r.name} | Holdings: ${r.holdingsCount} | Raw % Sum: ${r.pctSum.toFixed(4)}% | Stored INR: ₹${(r.mvalSum / 1e7).toFixed(2)} Cr`);
  });

  await prisma.$disconnect();
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
