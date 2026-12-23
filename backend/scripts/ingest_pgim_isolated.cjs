const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const axios = require(path.resolve(__dirname, '../node_modules/axios'));
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'PGIM India October 2026 Isolated Ingestion');
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

const PGIM_TITLES = [
  'PGIM INDIA SMALL CAP FUND Oct 2026',
  'PGIM INDIA RETIREMENT FUND Oct 2026',
  'PGIM INDIA MULTI CAP FUND Oct 2026',
  'PGIM INDIA MULTI ASSET ALLOCATION FUND Oct 2026',
  'PGIM INDIA MIDCAP FUND Oct 2026',
  'PGIM INDIA LARGE CAP FUND Oct 2026',
  'PGIM INDIA LARGE AND MIDCAP FUND Oct 2026',
  'PGIM INDIA HEALTHCARE FUND Oct 2026',
  'PGIM INDIA FLEXI CAP FUND Oct 2026',
  'PGIM INDIA EQUITY SAVINGS FUND Oct 2026',
  'PGIM INDIA ELSS TAX SAVER FUND Oct 2026',
  'PGIM INDIA BALANCED ADVANTAGE FUND Oct 2026',
  'PGIM INDIA ARBITRAGE FUND Oct 2026',
  'PGIM INDIA AGGRESSIVE HYBRID EQUITY FUND Oct 2026',
  'PGIM INDIA DYNAMIC TERM FUND Oct 2026',
  'PGIM INDIA ULTRA SHORT TERM FUND Oct 2026',
  'PGIM INDIA OVERNIGHT FUND Oct 2026',
  'PGIM INDIA MONEY MARKET FUND Oct 2026',
  'PGIM INDIA LIQUID FUND Oct 2026',
  'PGIM INDIA GILT FUND Oct 2026',
  'PGIM INDIA CRISIL IBX GILT INDEX - APR 2028 Oct 2026',
  'PGIM INDIA CORPORATE BOND FUND Oct 2026',
  'PGIM INDIA GLOBAL SELECT REAL ESTATE SEC. FOF Oct 2026',
  'PGIM INDIA GLOBAL EQUITY OPPORTUNITIES FUND OF FUND Oct 2026',
  'PGIM INDIA EMERGING MARKETS EQUITY FUND OF FUND Oct 2026',
];

function normCompact(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/\([^)]*FORMERLY KNOWN AS[^)]*\)/gi, ' ')
    .replace(/\bSEC\.?\b/g, ' SECURITIES ')
    .replace(/\bFUND OF FUNDS?\b/g, ' FOF ')
    .replace(/\b(REGULAR|DIRECT|PLAN|GROWTH|IDCW|DIVIDEND|PAYOUT|REINVESTMENT|OPTION|BONUS|FUND)\b/g, ' ')
    .replace(/[^A-Z0-9]+/g, '')
    .trim();
}

function parsePgimWorkbook(buffer) {
  const wb = xlsx.read(buffer, { type: 'buffer' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const schemeName = String(rows[0]?.[0] || '').trim();
  const hdrIdx = rows.findIndex((r) => Array.isArray(r) && r.some((c) => /Market\/Fair Value/i.test(String(c || ''))));
  if (!schemeName || hdrIdx === -1) return null;

  const periodOk = rows.slice(0, hdrIdx + 1).some((r) => /October\s*31\s*,\s*2026/i.test((r || []).join(' ')));
  if (!periodOk) return null;

  const hdr = rows[hdrIdx] || [];
  const isinCol = hdr.findIndex((c) => /^ISIN$/i.test(String(c || '').trim()));
  const indCol = hdr.findIndex((c) => /Industry|Rating/i.test(String(c || '').trim()));
  const qtyCol = hdr.findIndex((c) => /Quantity/i.test(String(c || '').trim()));
  const mvCol = hdr.findIndex((c) => /Market\/Fair Value/i.test(String(c || '').trim()));
  const pctCol = hdr.findIndex((c) => /%\s*to Net Assets/i.test(String(c || '').trim()));

  let section = 'EQUITY';
  let inDerivatives = false;
  const holdings = [];

  for (let i = hdrIdx + 1; i < rows.length; i++) {
    const r = rows[i] || [];
    const name = String(r[0] || '').trim();
    const isin = isinCol !== -1 ? String(r[isinCol] || '').trim() : '';
    const sector = indCol !== -1 ? String(r[indCol] || '').trim() : '';
    const qty = qtyCol !== -1 ? Number(r[qtyCol]) : 0;
    const mvLakhs = mvCol !== -1 ? Number(r[mvCol]) : NaN;
    const pctNav = pctCol !== -1 ? (r[pctCol] === '$' || r[pctCol] === '*' ? 0.005 : Number(r[pctCol])) : NaN;

    if (/^GRAND TOTAL$/i.test(name) || /^Notes\s*:/i.test(name)) break;
    if (!isin && /^Derivatives/i.test(name)) { inDerivatives = true; section = 'CASH_EQUIVALENT'; continue; }
    if (!isin && /Debt Instruments|Money Market Instruments|Government Securities|Treasury Bill/i.test(name)) { inDerivatives = false; section = 'DEBT'; continue; }
    if (!isin && /Equity & Equity related/i.test(name)) { inDerivatives = false; section = 'EQUITY'; continue; }
    if (!isin && /Mutual Fund Units|Exchange Traded|Margin Mutual/i.test(name)) { inDerivatives = false; section = 'MUTUAL_FUND_UNIT'; continue; }
    if (!isin && /Treps \/ Reverse Repo/i.test(name)) { inDerivatives = false; section = 'CASH_EQUIVALENT'; continue; }

    if (inDerivatives && !isin && /^TOTAL$/i.test(name) && Number.isFinite(mvLakhs) && Number.isFinite(pctNav)) {
      holdings.push({
        isin: 'SYN-DERIV-FUTURES',
        name: 'Derivatives (Index / Stock Futures Net Exposure)',
        sector: 'Derivatives',
        assetType: 'CASH_EQUIVALENT',
        quantity: 0,
        marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(pctNav * 1000) / 1000,
      });
      inDerivatives = false;
      continue;
    }
    if (inDerivatives) continue;

    if (/^[A-Z]{2}[A-Z0-9]{10}$/.test(isin) && Number.isFinite(mvLakhs) && Number.isFinite(pctNav)) {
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
        percentageOfNav: Math.round(pctNav * 1000) / 1000,
      });
      continue;
    }

    if (Number.isFinite(mvLakhs) && Number.isFinite(pctNav) && !/^(Sub Total|TOTAL)$/i.test(name)) {
      let synIsin = null;
      if (/Clearing Corporation|TREPS/i.test(name)) synIsin = 'SYN-TREPS-MKT';
      else if (/Net Receivables|Net Current Assets/i.test(name)) synIsin = 'SYN-NET-RECEIVABLES';
      else if (/Reverse Repo/i.test(name)) synIsin = 'SYN-RBI-REV-REPO';

      if (synIsin) {
        holdings.push({
          isin: synIsin,
          name: name.slice(0, 490),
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
  const outDir = path.resolve(__dirname, '../data/verified-disclosures/pgim');
  fs.mkdirSync(outDir, { recursive: true });

  const dbPgim = await prisma.mutualFund.findMany({
    where: { amc: { code: 'pgim-india-mf' } },
    select: { id: true, schemeCode: true, schemeName: true },
  });
  const dbByNorm = new Map();
  for (const f of dbPgim) {
    const k = normCompact(f.schemeName);
    if (!dbByNorm.has(k)) dbByNorm.set(k, []);
    dbByNorm.get(k).push(f);
  }

  const portfolioDate = new Date('2026-10-31T00:00:00.000Z');
  let matchedFiles = 0;
  let verifiedSchemes = 0;
  let totalHoldings = 0;

  for (const title of PGIM_TITLES) {
    try {
      const url = `https://www.pgimindia.com/api/v1/brochure/about-us/image/${encodeURIComponent(title)}.xlsx`;
      const fileName = `${title.replace(/[^a-zA-Z0-9._-]+/g, '_')}.xlsx`;
      const localPath = path.join(outDir, fileName);
      let buf;
      if (fs.existsSync(localPath)) {
        buf = fs.readFileSync(localPath);
      } else {
        const resp = await axios.get(url, { responseType: 'arraybuffer', timeout: 20000 });
        buf = resp.data;
        fs.writeFileSync(localPath, buf);
      }
      const sha256 = crypto.createHash('sha256').update(buf).digest('hex');

      const parsed = parsePgimWorkbook(buf);
      if (!parsed) {
        console.warn(`[SKIP_HEADER] ${title}`);
        continue;
      }
      if (parsed.holdings.length === 0 || Math.abs(parsed.weightSum - 100) > 5) {
        console.warn(`[SKIP_WEIGHT] ${parsed.schemeName}: holdings=${parsed.holdings.length}, sum=${parsed.weightSum.toFixed(2)}%`);
        continue;
      }

      const cleanTitle = title.replace(/\s+Oct\s+2026$/i, '');
      const matchingFunds =
        dbByNorm.get(normCompact(parsed.schemeName)) ||
        dbByNorm.get(normCompact(cleanTitle)) ||
        [];
      if (matchingFunds.length === 0) {
        console.warn(`[UNMATCHED] ${parsed.schemeName}`);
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
              source: `${fileName} (sha256:${sha256.slice(0, 16)})`,
              errorMessage: null,
            },
          });
        }, { timeout: 30000 });
        verifiedSchemes++;
        totalHoldings += parsed.holdings.length;
      }
    } catch (e) {
      console.warn(`[ERR] ${title}: ${e.message}`);
    }
  }

  console.log(`\nDONE: Matched ${matchedFiles}/25 PGIM files -> Verified ${verifiedSchemes} DB schemes, inserted ${totalHoldings} holdings.`);
  await prisma.$disconnect();
})();
