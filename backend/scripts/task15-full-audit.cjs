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

const SCHEME_SOURCES = {
  '118589': { file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'BF', expHoldings: 36, targetDate: '2026-09-30' },
  '118632': { file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'EA', expHoldings: 72, targetDate: '2026-09-30' },
  '118650': { file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'EO', expHoldings: 123, targetDate: '2026-09-30' },
  '118668': { file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'GF', expHoldings: 101, targetDate: '2026-09-30' },
  '118724': { file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'ME', expHoldings: 48, targetDate: '2026-09-30' },
  '118759': { file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'PH', expHoldings: 39, targetDate: '2026-09-30' },
  '118763': { file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'PS', expHoldings: 87, targetDate: '2026-09-30' },
  '118778': { file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SC', expHoldings: 259, targetDate: '2026-09-30' },
  '118989': { file: 'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx', sheet: null, expHoldings: 81, targetDate: '2026-09-30' },
  '119018': { file: 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx', sheet: null, expHoldings: 49, targetDate: '2026-09-30' },
  '119133': { file: '78_groww_monthly_portfolio_2024_09.xlsx', sheet: 'IB01', expHoldings: 47, targetDate: '2026-09-30' },
  '119598': { file: 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx', sheet: null, expHoldings: 59, targetDate: '2026-09-30' },
  '119721': { file: 'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SLMF', expHoldings: 90, targetDate: '2026-09-30' },
  '119727': { file: 'sbi-focused-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SFEF', expHoldings: 31, targetDate: '2026-09-30' },
  '122639': { file: 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: null, expHoldings: 102, targetDate: '2026-09-30' },
  '143269': { file: 'PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPLF', expHoldings: 44, targetDate: '2026-09-30' },
  '147481': { file: 'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPTSF', expHoldings: 50, targetDate: '2026-09-30' },
  '148958': { file: 'PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPCHF', expHoldings: 80, targetDate: '2026-09-30' },
  '150212': { file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME02', expHoldings: 79, targetDate: '2026-09-30' },
  '153738': { file: '62_capitalmind_cmflexi_2024_09.xlsx', sheet: 'CMFLEXI_30th September 2026', expHoldings: 33, targetDate: '2026-09-30' }
};

async function main() {
  console.log('='.repeat(90));
  console.log('TASK 15 — COMPLETE FORENSIC AUDIT OF ALL 20 PORTFOLIO-VERIFIED SCHEMES');
  console.log('Database: mf_tracker_v2 | Timestamp:', new Date().toISOString());
  console.log('='.repeat(90));

  // 1. Load AMFI NAVAll.txt master lines
  const navAllContent = fs.readFileSync(path.join(baseDataDir, 'NAVAll.txt'), 'utf8');
  const navMap = {};
  navAllContent.split('\n').forEach(line => {
    if (line.includes(';')) {
      const parts = line.split(';');
      navMap[parts[0]?.trim()] = {
        code: parts[0]?.trim(),
        isin: parts[1]?.trim(),
        name: parts[3]?.trim(),
        plan: parts[4]?.trim(),
        option: parts[5]?.trim(),
        nav: parts[6]?.trim(),
        date: parts[7]?.trim()
      };
    }
  });

  // 2. Load all 20 verified funds from database
  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      amc: true,
      holdings: {
        include: { security: true }
      },
      syncLogs: {
        orderBy: { id: 'desc' },
        take: 1
      }
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`\nLoaded ${funds.length} verified funds from database.\n`);

  const auditResults = [];

  for (let i = 0; i < funds.length; i++) {
    const f = funds[i];
    const srcConfig = SCHEME_SOURCES[f.schemeCode];
    if (!srcConfig) {
      throw new Error(`Missing source configuration for scheme ${f.schemeCode}`);
    }

    const filePath = path.join(baseDataDir, srcConfig.file);
    const fileExists = fs.existsSync(filePath);
    const fileSha = fileExists ? getSha256(filePath) : 'MISSING';

    const nav = navMap[f.schemeCode];
    const isinMatch = nav && f.isin === nav.isin;
    const planMatch = nav && f.planType.toLowerCase() === (nav.plan || '').toLowerCase().replace(' plan', '');
    const optionMatch = nav && f.optionType.toLowerCase() === (nav.option || '').toLowerCase().replace(' option', '');

    // Check holdings
    const holdingsCount = f.holdings.length;
    const countMatch = holdingsCount === srcConfig.expHoldings;

    // Check unique ISINs
    const isins = f.holdings.map(h => h.security.isin);
    const uniqueIsins = new Set(isins);
    const noDupes = isins.length === uniqueIsins.size;

    // Sum % and Market Value
    const sumPct = f.holdings.reduce((sum, h) => sum + Number(h.percentageOfNav), 0);
    const sumValInr = f.holdings.reduce((sum, h) => sum + Number(h.marketValueInInr), 0);
    const aumCrores = sumValInr / 1e7;

    // Check portfolioMonth on holdings
    const months = f.holdings.map(h => h.portfolioMonth.toISOString().slice(0, 10));
    const allMatchingMonth = months.every(m => m === srcConfig.targetDate);

    // Asset classification counts
    const assetCounts = {};
    f.holdings.forEach(h => {
      assetCounts[h.security.assetType] = (assetCounts[h.security.assetType] || 0) + 1;
    });

    // Check for repo misclassified as equity
    const misclassified = f.holdings.filter(h => {
      const n = (h.security.name || '').toLowerCase();
      return (n.includes('treps') || n.includes('repo') || n.includes('cash margin') || n.includes('net current')) && h.security.assetType === 'EQUITY';
    });

    // Confirm all holdings belong to f.id
    const correctParent = f.holdings.every(h => h.mutualFundId === f.id);

    // Latest BatchSyncLog
    const log = f.syncLogs[0];

    const pass = (
      isinMatch &&
      countMatch &&
      noDupes &&
      allMatchingMonth &&
      misclassified.length === 0 &&
      correctParent &&
      fileExists
    );

    const verdict = pass ? 'PASS' : 'FAIL';

    auditResults.push({
      idx: i + 1,
      schemeCode: f.schemeCode,
      schemeName: f.schemeName,
      amcName: f.amc.name,
      isin: f.isin,
      navAllName: nav?.name,
      file: srcConfig.file,
      sheet: srcConfig.sheet,
      fileSha: fileSha.slice(0, 16) + '...',
      holdingsCount,
      expHoldings: srcConfig.expHoldings,
      sumPct: sumPct.toFixed(4) + '%',
      aumCrores: aumCrores.toFixed(2),
      targetDate: srcConfig.targetDate,
      assetCounts,
      misclassified: misclassified.length,
      logId: log?.id,
      verdict
    });

    console.log(`[${i + 1}/20] [${f.schemeCode}] ${f.schemeName} (${f.amc.name}):`);
    console.log(`      ISIN: ${f.isin} (AMFI Match: ${isinMatch}) | File: ${srcConfig.file} (${srcConfig.sheet || 'default'})`);
    console.log(`      Holdings: ${holdingsCount}/${srcConfig.expHoldings} (Match: ${countMatch}) | Dupes: ${!noDupes ? 'YES' : '0'}`);
    console.log(`      Sum %: ${sumPct.toFixed(4)}% | AUM: ₹${aumCrores.toFixed(2)} Cr | Date: ${srcConfig.targetDate}`);
    console.log(`      Assets: ${JSON.stringify(assetCounts)} | Misclassified: ${misclassified.length}`);
    console.log(`      VERDICT: ${verdict}\n`);
  }

  // Summary counts
  const totalHoldings = auditResults.reduce((s, r) => s + r.holdingsCount, 0);
  const totalPassed = auditResults.filter(r => r.verdict === 'PASS').length;
  const totalFailed = auditResults.filter(r => r.verdict === 'FAIL').length;

  console.log('='.repeat(90));
  console.log(`AUDIT COMPLETE: Total Verified Schemes: ${auditResults.length} | Total Holdings: ${totalHoldings}`);
  console.log(`PASSED: ${totalPassed} / 20 | FAILED: ${totalFailed} / 20`);
  console.log('='.repeat(90));
}

main().catch(console.error).finally(() => prisma.$disconnect());
