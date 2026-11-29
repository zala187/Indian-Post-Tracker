const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'Bajaj Finserv October 2026 Isolated Ingestion');
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

function normCompact(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/\([^)]*(FORMERLY|ERSTWHILE)[^)]*\)/gi, ' ')
    .replace(/&/g, ' AND ')
    .replace(/\bFUND OF FUNDS?\b/g, ' FOF ')
    .replace(/\b(REGULAR|DIRECT|PLAN|GROWTH|IDCW|DIVIDEND|PAYOUT|REINVESTMENT|OPTION|BONUS)\b/g, ' ')
    .replace(/[^A-Z0-9]+/g, '')
    .trim();
}

function parseBajajSheet(rows) {
  const schemeName = String(rows[0]?.[1] || rows[0]?.[0] || '').trim();
  const period = String(rows[2]?.[1] || rows[2]?.[0] || '').trim();
  if (!schemeName || !/October\s*31,\s*2026/i.test(period)) return null;

  let section = 'EQUITY';
  let inDerivatives = false;
  const holdings = [];

  for (let i = 4; i < rows.length; i++) {
    const r = rows[i] || [];
    const c0 = String(r[0] || '').trim();
    const c1 = String(r[1] || '').trim();
    const c2 = String(r[2] || '').trim();
    const c3 = String(r[3] || '').trim();
    const qty = Number(r[4]);
    const mvLakhs = Number(r[5]);
    const pctFrac = r[6] === '$' || r[6] === '*' ? 0.00005 : Number(r[6]);

    if (/^Notes$/i.test(c1) || /^GRAND TOTAL$/i.test(c1)) break;

    if (!c2 && /^Derivatives/i.test(c1)) { inDerivatives = true; section = 'CASH_EQUIVALENT'; continue; }
    if (!c2 && /Debt Instruments|Money Market Instruments|Treasury Bill/i.test(c1)) { inDerivatives = false; section = 'DEBT'; continue; }
    if (!c2 && /Equity & Equity related/i.test(c1)) { inDerivatives = false; section = 'EQUITY'; continue; }
    if (!c2 && /Reverse Repo \/ TREPS/i.test(c1)) { inDerivatives = false; section = 'CASH_EQUIVALENT'; continue; }
    if (!c2 && /Mutual Fund Units|Exchange Traded/i.test(c1)) { inDerivatives = false; section = 'MUTUAL_FUND_UNIT'; continue; }

    if (inDerivatives && !c2 && /^Total$/i.test(c1) && Number.isFinite(mvLakhs) && Number.isFinite(pctFrac)) {
      holdings.push({
        isin: 'SYN-DERIV-FUTURES',
        name: 'Derivatives (Index / Stock Futures & Options Net Exposure)',
        sector: 'Derivatives',
        assetType: 'CASH_EQUIVALENT',
        quantity: 0,
        marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(pctFrac * 100 * 1000) / 1000,
      });
      inDerivatives = false;
      continue;
    }
    if (inDerivatives) continue;

    if (/^[A-Z]{2}[A-Z0-9]{10}$/.test(c2) && Number.isFinite(mvLakhs) && Number.isFinite(pctFrac)) {
      let assetType = section;
      if (c2.startsWith('INF') || !c2.startsWith('IN') || /ETF|Mutual Fund/i.test(c1)) assetType = 'MUTUAL_FUND_UNIT';
      else if (c2.startsWith('IN00')) assetType = 'DEBT';

      holdings.push({
        isin: c2,
        name: c1.slice(0, 490),
        sector: c3 && c3 !== 'NIL' && c3 !== '-' ? c3.slice(0, 140) : null,
        assetType,
        quantity: Number.isFinite(qty) ? qty : 0,
        marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(pctFrac * 100 * 1000) / 1000,
      });
      continue;
    }

    if (Number.isFinite(mvLakhs) && Number.isFinite(pctFrac) && !/^(Sub Total|Total)$/i.test(c1)) {
      let synIsin = null;
      let assetType = 'CASH_EQUIVALENT';
      if (/Clearing Corporation|TREPS/i.test(c1) || /^TRP_/i.test(c0)) synIsin = 'SYN-TREPS-MKT';
      else if (/Net Receivables|Payables/i.test(c1)) synIsin = 'SYN-NET-RECEIVABLES';
      else if (/Reverse Repo|Repo in Corporate Debt|AMC Repo Clearing|ARCL/i.test(c1 + ' ' + c0)) synIsin = 'SYN-RBI-REV-REPO';
      else if (/\bGOLD\b/i.test(c1)) { synIsin = 'SYN-GOLD-BULLION'; assetType = 'MUTUAL_FUND_UNIT'; }
      else if (/\bSILVER\b/i.test(c1)) { synIsin = 'SYN-SILVER-BULLION'; assetType = 'MUTUAL_FUND_UNIT'; }

      if (synIsin) {
        holdings.push({
          isin: synIsin,
          name: c1.slice(0, 490),
          sector: assetType === 'CASH_EQUIVALENT' ? 'Cash & Cash Equivalents' : 'Commodities',
          assetType,
          quantity: Number.isFinite(qty) ? qty : 0,
          marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pctFrac * 100 * 1000) / 1000,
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
  const filePath = path.resolve(__dirname, '../data/verified-disclosures/bajaj/bajaj_oct_2026.xls');
  const fileName = path.basename(filePath);
  const buf = fs.readFileSync(filePath);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const wb = xlsx.read(buf, { type: 'buffer' });

  const dbBajaj = await prisma.mutualFund.findMany({
    where: { amc: { code: 'bajaj-finserv-mf' } },
    select: { id: true, schemeCode: true, schemeName: true },
  });
  const dbByNorm = new Map();
  for (const f of dbBajaj) {
    const k = normCompact(f.schemeName);
    if (!dbByNorm.has(k)) dbByNorm.set(k, []);
    dbByNorm.get(k).push(f);
  }

  const portfolioDate = new Date('2026-10-31T00:00:00.000Z');
  let matchedSheets = 0;
  let verifiedSchemes = 0;
  let totalHoldings = 0;
  const unmatched = [];

  for (const sheetName of wb.SheetNames) {
    if (sheetName === 'Index') continue;
    const rows = xlsx.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1 });
    const parsed = parseBajajSheet(rows);
    if (!parsed) continue;

    if (parsed.holdings.length === 0 || Math.abs(parsed.weightSum - 100) > 5) {
      console.warn(`[SKIP_WEIGHT] ${sheetName} (${parsed.schemeName}): holdings=${parsed.holdings.length}, sum=${parsed.weightSum.toFixed(2)}%`);
      continue;
    }

    const matchingFunds = dbByNorm.get(normCompact(parsed.schemeName)) || [];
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
      await prisma.$transaction(async (tx) => {
        await tx.fundHolding.deleteMany({ where: { mutualFundId: fund.id, portfolioMonth: portfolioDate } });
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
        await tx.mutualFund.update({ where: { id: fund.id }, data: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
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

  console.log(`\nDONE: Matched ${matchedSheets}/${wb.SheetNames.length} Bajaj sheets -> Verified ${verifiedSchemes} DB schemes, inserted ${totalHoldings} holdings (sha256=${sha256.slice(0, 16)}).`);
  if (unmatched.length) console.log(`Unmatched Bajaj (${unmatched.length}):`, unmatched);
  await prisma.$disconnect();
})();
