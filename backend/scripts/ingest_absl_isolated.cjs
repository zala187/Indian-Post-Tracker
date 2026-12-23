const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'Aditya Birla Sun Life October 2026 Isolated Ingestion');
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

function normCompact(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/\([^)]*(FORMERLY|ERSTWHILE)[^)]*\)/gi, ' ')
    .replace(/&/g, ' AND ')
    .replace(/\bFUND OF FUNDS?\b/g, ' FOF ')
    .replace(/\bBONDS\b/g, ' BOND ')
    .replace(/\bSEP\b/g, ' SEPTEMBER ')
    .replace(/\bAPR\b/g, ' APRIL ')
    .replace(/\b(REGULAR|DIRECT|PLAN|GROWTH|IDCW|DIVIDEND|PAYOUT|REINVESTMENT|OPTION|BONUS)\b/g, ' ')
    .replace(/[^A-Z0-9]+/g, '')
    .trim();
}

function getCandidateKeys(rawName) {
  const keys = [normCompact(rawName)];
  const m = String(rawName || '').match(/(?:FORMERLY KNOWN AS|ERSTWHILE)\s+([^)]+)\)/i);
  if (m && m[1]) keys.push(normCompact(m[1]));
  return [...new Set(keys.filter(Boolean))];
}

function parseAbslSheet(rows) {
  const schemeName = String(rows[0]?.[2] || rows[0]?.[1] || rows[0]?.[0] || '').trim();
  const period = (rows.slice(0, 5).map((r) => (r || []).join(' ')).join(' '));
  if (!schemeName || !/October\s*31\s*,\s*2026/i.test(period)) return null;

  const hdrIdx = rows.findIndex((r) => Array.isArray(r) && r.some((c) => /^ISIN$/i.test(String(c || '').trim())));
  if (hdrIdx === -1) return null;

  const hdr = rows[hdrIdx] || [];
  const nameCol = hdr.findIndex((c) => /Name of the Instrument/i.test(String(c || '').trim()));
  const isinCol = hdr.findIndex((c) => /^ISIN$/i.test(String(c || '').trim()));
  const indCol = hdr.findIndex((c) => /Industry|Rating/i.test(String(c || '').trim()));
  const qtyCol = hdr.findIndex((c) => /Quantity/i.test(String(c || '').trim()));
  const mvCol = hdr.findIndex((c) => /Market value/i.test(String(c || '').trim()));
  const pctCol = hdr.findIndex((c) => /%\s*to AUM/i.test(String(c || '').trim()));

  let section = 'EQUITY';
  const holdings = [];

  for (let i = hdrIdx + 1; i < rows.length; i++) {
    const r = rows[i] || [];
    const name = String(r[nameCol] || '').trim();
    const isin = isinCol !== -1 ? String(r[isinCol] || '').trim() : '';
    const sector = indCol !== -1 ? String(r[indCol] || '').trim() : '';
    const qty = qtyCol !== -1 ? Number(r[qtyCol]) : 0;
    const mvLakhs = mvCol !== -1 ? Number(r[mvCol]) : NaN;
    const pctFrac = pctCol !== -1 ? (r[pctCol] === '$' || r[pctCol] === '*' ? 0.00005 : Number(r[pctCol])) : NaN;

    if (/^GRAND TOTAL/i.test(name)) break;
    if (!isin && /Debt Instruments|Money Market Instruments|Government Securities|Treasury Bill/i.test(name)) { section = 'DEBT'; continue; }
    if (!isin && /Equity & Equity Related/i.test(name)) { section = 'EQUITY'; continue; }
    if (!isin && /Mutual Fund Units|Exchange Traded/i.test(name)) { section = 'MUTUAL_FUND_UNIT'; continue; }

    if (/^[A-Z]{2}[A-Z0-9]{10}$/.test(isin) && Number.isFinite(mvLakhs) && Number.isFinite(pctFrac)) {
      let assetType = section;
      if (isin.startsWith('INF') || !isin.startsWith('IN') || /ETF|Mutual Fund|CDMDF/i.test(name)) assetType = 'MUTUAL_FUND_UNIT';
      else if (isin.startsWith('IN00')) assetType = 'DEBT';

      holdings.push({
        isin,
        name: name.slice(0, 490),
        sector: sector && sector !== 'NIL' && sector !== '-' ? sector.slice(0, 140) : null,
        assetType,
        quantity: Number.isFinite(qty) ? qty : 0,
        marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(pctFrac * 100 * 1000) / 1000,
      });
      continue;
    }

    if (Number.isFinite(mvLakhs) && Number.isFinite(pctFrac) && !/^(Sub Total|Total)$/i.test(name)) {
      let synIsin = null;
      let assetType = 'CASH_EQUIVALENT';
      if (/Clearing Corporation|TREPS/i.test(name)) synIsin = 'SYN-TREPS-MKT';
      else if (/Net Receivable|Payable|Net Current Assets/i.test(name)) synIsin = 'SYN-NET-RECEIVABLES';
      else if (/Reverse Repo/i.test(name)) synIsin = 'SYN-RBI-REV-REPO';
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
  const filePath = path.resolve(__dirname, '../data/verified-disclosures/absl/extracted/31102026_ABSLMF_MonthlyDisclosure.xls');
  const fileName = path.basename(filePath);
  const buf = fs.readFileSync(filePath);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const wb = xlsx.read(buf, { type: 'buffer' });

  const dbAbsl = await prisma.mutualFund.findMany({
    where: { amc: { code: 'aditya-birla-sun-life-mf' } },
    select: { id: true, schemeCode: true, schemeName: true },
  });
  const dbByNorm = new Map();
  for (const f of dbAbsl) {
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
    const parsed = parseAbslSheet(rows);
    if (!parsed) continue;

    if (parsed.holdings.length === 0 || Math.abs(parsed.weightSum - 100) > 5) {
      console.warn(`[SKIP_WEIGHT] ${sheetName} (${parsed.schemeName}): holdings=${parsed.holdings.length}, sum=${parsed.weightSum.toFixed(2)}%`);
      continue;
    }

    let matchingFunds = [];
    for (const k of getCandidateKeys(parsed.schemeName)) {
      if (dbByNorm.has(k)) { matchingFunds = dbByNorm.get(k); break; }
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

  console.log(`\nDONE: Matched ${matchedSheets} ABSL sheets -> Verified ${verifiedSchemes} DB schemes, inserted ${totalHoldings} holdings (sha256=${sha256.slice(0, 16)}).`);
  if (unmatched.length) console.log(`Unmatched ABSL (${unmatched.length}):`, unmatched.slice(0, 15));
  await prisma.$disconnect();
})();
