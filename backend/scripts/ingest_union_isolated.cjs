const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'Union October 2026 Isolated Ingestion');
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

function parseUnionSheet(rows) {
  let schemeName = '';
  let headerIdx = -1;
  let colName = -1, colIsin = -1, colSector = -1, colQty = -1, colMv = -1, colPct = -1;

  for (let i = 0; i < Math.min(25, rows.length); i++) {
    const r = rows[i] || [];
    const joined = r.map(c => String(c || '').trim()).join(' ');
    const m = joined.match(/MONTHLY PORTFOLIO STATEMENT OF\s+(.+?)\s+AS ON\s+OCTOBER\s*31,?\s*2026/i);
    if (m) schemeName = m[1].trim();
    const m2 = joined.match(/PORTFOLIO STATEMENT OF\s+(.+?)\s+AS ON\s+OCTOBER\s*31,?\s*2026/i);
    if (!schemeName && m2) schemeName = m2[1].trim();

    for (let j = 0; j < r.length; j++) {
      const cell = String(r[j] || '').replace(/\s+/g, ' ').trim();
      if (/^Name of the Instrument$/i.test(cell)) colName = j;
      else if (/^ISIN$/i.test(cell)) colIsin = j;
      else if (/Rating|Industry/i.test(cell)) colSector = j;
      else if (/^Quantity$/i.test(cell)) colQty = j;
      else if (/Market\s*value/i.test(cell)) colMv = j;
      else if (/^%\s*to\s*NAV$/i.test(cell)) colPct = j;
    }
    if (colName >= 0 && colIsin >= 0 && colPct >= 0) {
      headerIdx = i;
      break;
    }
  }

  if (!schemeName || headerIdx < 0) return null;

  // Detect whether % to NAV is decimal (GRAND TOTAL ~ 1) or percentage (GRAND TOTAL ~ 100)
  let pctScale = 1;
  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i] || [];
    const name = String(r[colName] || '').trim();
    if (/^GRAND TOTAL$/i.test(name)) {
      const gt = Number(r[colPct]);
      if (Number.isFinite(gt) && gt > 0.5 && gt <= 1.5) pctScale = 100;
      break;
    }
  }

  let section = 'EQUITY';
  let inDerivatives = false;
  const holdings = [];

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i] || [];
    const c0 = String(r[0] || '').trim();
    const c1 = String(r[1] || '').trim();
    const name = String(r[colName] || '').replace(/\s+/g, ' ').trim();
    const isin = String(r[colIsin] || '').trim();
    const sector = colSector >= 0 ? String(r[colSector] || '').replace(/\s+/g, ' ').trim() : '';
    const qty = colQty >= 0 ? Number(r[colQty]) : 0;
    const mvLakhs = colMv >= 0 ? Number(r[colMv]) : 0;
    const rawPct = r[colPct];
    const pctVal = (rawPct === '$' || rawPct === '*' || rawPct === '~') ? 0.005 : Number(rawPct) * pctScale;

    if (/^GRAND TOTAL/i.test(name) || /^Notes$/i.test(name)) break;
    if (!name && !isin) continue;

    const hasNumericMvPct = typeof r[colMv] === 'number' && typeof r[colPct] === 'number';

    if (!isin && !hasNumericMvPct && /^Derivatives/i.test(name)) { inDerivatives = true; section = 'CASH_EQUIVALENT'; continue; }
    if (!isin && !hasNumericMvPct && /Debt Instruments|Money Market Instruments|Treasury Bill|Government Securities/i.test(name)) { inDerivatives = false; section = 'DEBT'; continue; }
    if (!isin && !hasNumericMvPct && /Equity & Equity related/i.test(name)) { inDerivatives = false; section = 'EQUITY'; continue; }
    if (!isin && !hasNumericMvPct && /Reverse Repo|TREPS|Cash & Cash/i.test(name)) { inDerivatives = false; section = 'CASH_EQUIVALENT'; continue; }
    if (!isin && !hasNumericMvPct && /Mutual Fund Units|Exchange Traded/i.test(name)) { inDerivatives = false; section = 'MUTUAL_FUND_UNIT'; continue; }

    if (inDerivatives && !isin && /^(Sub Total|Total|Derivatives Total)$/i.test(name) && Number.isFinite(mvLakhs) && Number.isFinite(pctVal) && pctVal !== 0) {
      holdings.push({
        isin: 'SYN-DERIV-FUTURES',
        name: 'Derivatives (Index / Stock Futures & Options Net Exposure)',
        sector: 'Derivatives',
        assetType: 'CASH_EQUIVALENT',
        quantity: 0,
        marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(pctVal * 1000) / 1000,
      });
      inDerivatives = false;
      continue;
    }
    if (inDerivatives) continue;

    if (/^[A-Z]{2}[A-Z0-9]{10}$/.test(isin) && Number.isFinite(mvLakhs) && Number.isFinite(pctVal)) {
      let assetType = section;
      if (isin.startsWith('INF') || !isin.startsWith('IN') || /ETF|Mutual Fund/i.test(name)) assetType = 'MUTUAL_FUND_UNIT';
      else if (isin.startsWith('IN00')) assetType = 'DEBT';

      holdings.push({
        isin,
        name: name.slice(0, 490),
        sector: sector && sector !== 'NIL' && sector !== '-' ? sector.slice(0, 140) : null,
        assetType,
        quantity: Number.isFinite(qty) ? qty : 0,
        marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(pctVal * 1000) / 1000,
      });
      continue;
    }

    if (Number.isFinite(mvLakhs) && Number.isFinite(pctVal) && !/^(Sub Total|Total|Derivatives Total)$/i.test(name) && !/^NIL$/i.test(String(r[colMv] || '').trim())) {
      let synIsin = null;
      let assetType = 'CASH_EQUIVALENT';
      if (/Clearing Corporation|TREPS|Tri-Party Repo/i.test(name) || /^TRP_/i.test(c1)) synIsin = 'SYN-TREPS-MKT';
      else if (/Net Receivable|Payable|Cash & Cash Equivalents|Margin/i.test(name)) synIsin = 'SYN-NET-RECEIVABLES';
      else if (/Reverse Repo|Repo in Corporate Debt|AMC Repo Clearing|ARCL/i.test(name + ' ' + c1)) synIsin = 'SYN-RBI-REV-REPO';
      else if (/\bGOLD\b/i.test(name)) { synIsin = 'SYN-GOLD-BULLION'; assetType = 'MUTUAL_FUND_UNIT'; }
      else if (/\bSILVER\b/i.test(name)) { synIsin = 'SYN-SILVER-BULLION'; assetType = 'MUTUAL_FUND_UNIT'; }

      if (synIsin) {
        holdings.push({
          isin: synIsin,
          name: name.slice(0, 490),
          sector: assetType === 'CASH_EQUIVALENT' ? 'Cash & Cash Equivalents' : 'Commodities',
          assetType,
          quantity: Number.isFinite(qty) ? qty : 0,
          marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pctVal * 1000) / 1000,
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
  let dedupHoldings = Array.from(dedup.values());
  let weightSum = dedupHoldings.reduce((s, h) => s + h.percentageOfNav, 0);
  if (Math.abs(weightSum - 100) > 5 && dedup.has('SYN-DERIV-FUTURES')) {
    const withoutDeriv = dedupHoldings.filter(h => h.isin !== 'SYN-DERIV-FUTURES');
    const sumWithoutDeriv = withoutDeriv.reduce((s, h) => s + h.percentageOfNav, 0);
    if (Math.abs(sumWithoutDeriv - 100) <= 5) {
      dedupHoldings = withoutDeriv;
      weightSum = sumWithoutDeriv;
    }
  }
  return { schemeName, holdings: dedupHoldings, weightSum };
}

(async () => {
  const dir = path.resolve(__dirname, '../data/verified-disclosures/union');
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));

  const dbUnion = await prisma.mutualFund.findMany({
    where: { amc: { code: 'union-mf' } },
    select: { id: true, schemeCode: true, schemeName: true },
  });
  const dbByNorm = new Map();
  for (const f of dbUnion) {
    const k = normCompact(f.schemeName);
    if (!dbByNorm.has(k)) dbByNorm.set(k, []);
    dbByNorm.get(k).push(f);
  }

  const portfolioDate = new Date('2026-10-31T00:00:00.000Z');
  let matchedFiles = 0;
  let verifiedSchemes = 0;
  let totalHoldings = 0;
  const unmatched = [];
  const skippedWeight = [];

  for (const item of manifest) {
    const filePath = path.join(dir, item.file);
    const buf = fs.readFileSync(filePath);
    const wb = xlsx.read(buf, { type: 'buffer' });
    for (const sheetName of wb.SheetNames) {
      const rows = xlsx.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: '' });
      const parsed = parseUnionSheet(rows);
      if (!parsed) continue;

      if (parsed.holdings.length === 0 || Math.abs(parsed.weightSum - 100) > 5) {
        skippedWeight.push(`${item.file}#${sheetName} (${parsed.schemeName}): holdings=${parsed.holdings.length}, sum=${parsed.weightSum.toFixed(2)}%`);
        continue;
      }

      const matchingFunds = dbByNorm.get(normCompact(parsed.schemeName)) || [];
      if (matchingFunds.length === 0) {
        unmatched.push(`${item.file}#${sheetName}: ${parsed.schemeName}`);
        continue;
      }

      matchedFiles++;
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
              source: `${item.file}#${sheetName} (sha256:${item.sha256.slice(0, 16)})`,
              errorMessage: null,
            },
          });
        }, { timeout: 30000 });
        verifiedSchemes++;
        totalHoldings += parsed.holdings.length;
      }
    }
  }

  console.log(`\nDONE: Matched ${matchedFiles}/${manifest.length} Union files -> Verified ${verifiedSchemes} DB schemes, inserted ${totalHoldings} holdings.`);
  if (skippedWeight.length) console.log(`Skipped weight (${skippedWeight.length}):`, skippedWeight);
  if (unmatched.length) console.log(`Unmatched Union (${unmatched.length}):`, unmatched);
  await prisma.$disconnect();
})();
