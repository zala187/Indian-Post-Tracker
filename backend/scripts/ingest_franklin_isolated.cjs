const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'Franklin Templeton October 2026 Isolated Ingestion');

const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

function normCompact(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/\([^)]*FORMERLY KNOWN AS[^)]*\)/gi, ' ')
    .replace(/\b(REGULAR|DIRECT|PLAN|GROWTH|IDCW|DIVIDEND|PAYOUT|REINVESTMENT|OPTION|BONUS|INSTITUTIONAL|INSTITUTION|SUPER)\b/g, ' ')
    .replace(/[^A-Z0-9]+/g, '')
    .trim();
}

function getFranklinCandidateKeys(rawName) {
  const keys = [normCompact(rawName)];
  const m = String(rawName || '').match(/Formerly known as\s+([^)]+)\)/i);
  if (m && m[1]) {
    keys.push(normCompact(m[1]));
  }
  return [...new Set(keys.filter(Boolean))];
}

function parseFranklinSheet(rows) {
  const schemeName = String(rows[0]?.[0] || '').trim();
  const period = String(rows[2]?.[0] || '').trim();
  if (!schemeName || !/October\s*30,\s*2026/i.test(period)) {
    return null;
  }

  const hdr = rows[3] || [];
  const colSector = hdr.findIndex(c => /Industry|Rating/i.test(String(c || '').trim()));
  const colQty = hdr.findIndex(c => /Quantity/i.test(String(c || '').trim()));
  const colMv = hdr.findIndex(c => /Market Value/i.test(String(c || '').trim()));
  const colPct = hdr.findIndex(c => /%\s*to\s*Net\s*Assets/i.test(String(c || '').trim()));
  if (colQty < 0 || colMv < 0 || colPct < 0) return null;

  let section = 'EQUITY';
  const holdings = [];

  for (let i = 4; i < rows.length; i++) {
    const r = rows[i] || [];
    const c0 = String(r[0] || '').trim();
    const c1 = String(r[1] || '').trim();
    const c2 = colSector >= 0 ? String(r[colSector] || '').trim() : '';
    const qty = Number(r[colQty]);
    const mvLakhs = Number(r[colMv]);
    const pctNav = Number(r[colPct]);

    if (/^Net Assets$/i.test(c0) || /^Notes/i.test(c0)) break;

    if (/Debt Instruments|Money Market Instruments|Government Securities|Treasury Bill|Securitised/i.test(c0)) {
      section = 'DEBT';
      continue;
    }
    if (/Equity & Equity Related/i.test(c0)) {
      section = 'EQUITY';
      continue;
    }
    if (/Mutual Fund Units|Foreign Mutual Fund Units|Exchange Traded/i.test(c0)) {
      section = 'MUTUAL_FUND_UNIT';
      continue;
    }

    // Valid ISO ISIN row
    if (/^[A-Z]{2}[A-Z0-9]{10}$/.test(c0) && Number.isFinite(mvLakhs) && Number.isFinite(pctNav)) {
      let assetType = section;
      if (c0.startsWith('INF') || !c0.startsWith('IN') || /ETF|Mutual Fund/i.test(c1)) assetType = 'MUTUAL_FUND_UNIT';
      else if (c0.startsWith('IN00')) assetType = 'DEBT';

      holdings.push({
        isin: c0,
        name: c1.slice(0, 490),
        sector: c2 && c2 !== 'NIL' && c2 !== '-' ? c2.slice(0, 140) : null,
        assetType,
        quantity: Number.isFinite(qty) ? qty : 0,
        marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(pctNav * 1000) / 1000,
      });
      continue;
    }

    // Call, Cash & Other Assets / TREPS / Reverse Repo
    if (Number.isFinite(mvLakhs) && Number.isFinite(pctNav) && !/^(Sub Total|Total|NIL)/i.test(c0)) {
      let synIsin = null;
      if (/TREPS|Clearing Corporation/i.test(c0)) synIsin = 'SYN-TREPS-MKT';
      else if (/Call,\s*Cash|Net Receivable|Other Assets/i.test(c0)) synIsin = 'SYN-NET-RECEIVABLES';
      else if (/Reverse Repo/i.test(c0)) synIsin = 'SYN-RBI-REV-REPO';

      if (synIsin) {
        holdings.push({
          isin: synIsin,
          name: c0.slice(0, 490),
          sector: 'Cash & Cash Equivalents',
          assetType: 'CASH_EQUIVALENT',
          quantity: Number.isFinite(qty) ? qty : 0,
          marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pctNav * 1000) / 1000,
        });
      }
    }
  }

  const dedup = new Map();
  for (const h of holdings) {
    if (!dedup.has(h.isin)) dedup.set(h.isin, { ...h });
    else {
      const ex = dedup.get(h.isin);
      ex.quantity += h.quantity;
      ex.marketValueInInr = Math.round((ex.marketValueInInr + h.marketValueInInr) * 100) / 100;
      ex.percentageOfNav = Math.round((ex.percentageOfNav + h.percentageOfNav) * 1000) / 1000;
    }
  }
  const dedupHoldings = Array.from(dedup.values());
  const weightSum = dedupHoldings.reduce((s, h) => s + h.percentageOfNav, 0);
  return { schemeName, holdings: dedupHoldings, weightSum };
}

(async () => {
  const filePath = path.resolve(__dirname, '../data/verified-disclosures/franklin/Monthly-Portfolio-ISIN-30-Oct-2026.xls');
  const fileName = path.basename(filePath);
  const buf = fs.readFileSync(filePath);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const wb = xlsx.read(buf, { type: 'buffer' });

  const dbFranklin = await prisma.mutualFund.findMany({
    where: { amc: { code: 'franklin-templeton-mf' } },
    select: { id: true, schemeCode: true, schemeName: true },
  });

  const dbByNorm = new Map();
  for (const f of dbFranklin) {
    const key = normCompact(f.schemeName);
    if (!dbByNorm.has(key)) dbByNorm.set(key, []);
    dbByNorm.get(key).push(f);
  }

  const portfolioDate = new Date('2026-10-31T00:00:00.000Z');
  let matchedSheets = 0;
  let verifiedSchemes = 0;
  let totalHoldings = 0;
  const unmatched = [];

  for (const sheetName of wb.SheetNames) {
    const rows = xlsx.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1 });
    const parsed = parseFranklinSheet(rows);
    if (!parsed) continue;

    if (parsed.holdings.length === 0 || Math.abs(parsed.weightSum - 100) > 5) {
      console.warn(`[SKIP_WEIGHT] ${sheetName} (${parsed.schemeName}): holdings=${parsed.holdings.length}, sum=${parsed.weightSum.toFixed(2)}%`);
      continue;
    }

    const candKeys = getFranklinCandidateKeys(parsed.schemeName);
    let matchingFunds = [];
    for (const k of candKeys) {
      if (dbByNorm.has(k)) {
        matchingFunds = dbByNorm.get(k);
        break;
      }
    }
    if (matchingFunds.length === 0) {
      unmatched.push(`${sheetName}: ${parsed.schemeName}`);
      continue;
    }

    matchedSheets++;
    const secMap = new Map();
    for (const h of parsed.holdings) {
      const sec = await prisma.security.upsert({
        where: { isin: h.isin },
        update: { name: h.name, assetType: h.assetType, sector: h.sector },
        create: { isin: h.isin, name: h.name, assetType: h.assetType, sector: h.sector },
      });
      secMap.set(h.isin, sec.id);
    }

    for (const fund of matchingFunds) {
      if (fund.schemeCode === '102441') continue; // Inactive option (NAV=0 since 2020-07-08)
      await prisma.$transaction(async (tx) => {
        await tx.fundHolding.deleteMany({
          where: { mutualFundId: fund.id, portfolioMonth: portfolioDate },
        });
        await tx.fundHolding.createMany({
          data: parsed.holdings.map((h) => ({
            mutualFundId: fund.id,
            securityId: secMap.get(h.isin),
            portfolioMonth: portfolioDate,
            quantity: h.quantity,
            marketValueInInr: h.marketValueInInr,
            percentageOfNav: h.percentageOfNav,
          })),
        });
        await tx.mutualFund.update({
          where: { id: fund.id },
          data: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
        });
        await tx.batchSyncLog.create({
          data: {
            mutualFund: { connect: { id: fund.id } },
            portfolioMonth: portfolioDate,
            syncType: 'MANUAL_ISOLATED',
            status: 'SUCCESS',
            recordsProcessed: parsed.holdings.length,
            source: `${fileName}#${sheetName} (sha256:${sha256.slice(0, 16)})`,
            errorMessage: null,
          },
        });
      }, { timeout: 30000 });

      verifiedSchemes++;
      totalHoldings += parsed.holdings.length;
    }
  }

  console.log(`\nDONE: Matched ${matchedSheets} Franklin sheets -> Verified ${verifiedSchemes} DB schemes, inserted ${totalHoldings} holdings (sha256=${sha256.slice(0, 16)}).`);
  if (unmatched.length) console.log(`Unmatched Franklin sheets (${unmatched.length}):`, unmatched);
  await prisma.$disconnect();
})();
