const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'UTI October 2026 Isolated Ingestion');

const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

function normScheme(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/\b(REGULAR|DIRECT|PLAN|GROWTH|IDCW|DIVIDEND|PAYOUT|REINVESTMENT|OPTION|BONUS)\b/g, ' ')
    .replace(/[^A-Z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normCompact(s) {
  return normScheme(s).replace(/\s+/g, '');
}

function parseUtiExposureWorkbook(filePath) {
  const buf = fs.readFileSync(filePath);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const wb = xlsx.read(buf, { type: 'buffer' });
  const rows = xlsx.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });

  const blocks = [];
  let cur = null;
  let section = 'EQUITY';
  let inFooter = false;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] || [];
    const c0 = String(r[0] || '').trim();
    const c1 = String(r[1] || '').trim();
    const qty = Number(r[2]);
    const mvLakhs = Number(r[3]);
    const pctRaw = r[4];
    const pctNav = pctRaw === '*' ? 0.005 : Number(pctRaw);
    const isin = String(r[7] || '').trim();

    if (/^SCHEME CODE\d+STARTS$/i.test(c0)) {
      cur = { schemeName: '', period: '', holdings: [] };
      section = 'EQUITY';
      inFooter = false;
      continue;
    }

    if (!cur) continue;

    if (/^SCHEME CODE\d+ENDS$/i.test(c0)) {
      if (cur.schemeName) blocks.push(cur);
      cur = null;
      continue;
    }

    if (/^SCHEME:\s*/i.test(c0)) {
      cur.schemeName = c0.replace(/^SCHEME:\s*/i, '').trim();
      continue;
    }

    if (/PORTFOLIO DISCLOSURE AS OF/i.test(c0)) {
      cur.period = c0;
      continue;
    }

    if (/^\(a\)Details of Default|^a1\) Exposure|^Notes\s*:/i.test(c0) || /^TOTAL\s*:\s*UTI/i.test(c0)) {
      inFooter = true;
      continue;
    }

    if (inFooter) continue;

    if (/DEBT INSTRUMENTS/i.test(c0)) { section = 'DEBT'; continue; }
    if (/MONEY MARKET INSTRUMENTS/i.test(c0)) { section = 'DEBT'; continue; }
    if (/EQUITY AND EQUITY RELATED/i.test(c0)) { section = 'EQUITY'; continue; }
    if (/SHORT TERM DEPOSITS/i.test(c0) || /^Others$/i.test(c0)) { section = 'CASH_EQUIVALENT'; continue; }

    if (/^TOTAL\s*:|^NAME OF THE INSTRUMENT/i.test(c0)) continue;

    // Valid ISO ISIN row (Indian IN... or International LU.../US.../IE.../etc.)
    if (/^[A-Z]{2}[A-Z0-9]{10}$/.test(isin) && Number.isFinite(mvLakhs) && mvLakhs !== 0) {
      let assetType = section === 'DEBT' ? 'DEBT' : 'EQUITY';
      if (isin.startsWith('INF') || !isin.startsWith('IN') || /^MF UNITS/i.test(c0)) assetType = 'MUTUAL_FUND_UNIT';
      else if (isin.startsWith('IN00') || /^(CD|CP|NCD|GSEC|SDL|T-BILL)\b/i.test(c0) || /^\d+\.\d+%/.test(c0)) assetType = 'DEBT';

      cur.holdings.push({
        isin,
        name: c0.slice(0, 490),
        sector: c1 && c1 !== '-' && c1 !== 'NIL' ? c1.slice(0, 140) : null,
        assetType,
        quantity: Number.isFinite(qty) ? qty : 0,
        marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
        percentageOfNav: Number.isFinite(pctNav) ? Math.round(pctNav * 1000) / 1000 : 0,
      });
      continue;
    }

    // Synthetic cash/TREPS/Net Current Assets/Bullion
    if (Number.isFinite(mvLakhs) && Number.isFinite(pctNav)) {
      let synIsin = null;
      let assetType = 'CASH_EQUIVALENT';
      if (/CLEARING CORPORATION|TREPS/i.test(c0)) synIsin = 'SYN-TREPS-MKT';
      else if (/NET CURRENT ASSETS|NET RECEIVABLE/i.test(c0)) synIsin = 'SYN-NET-RECEIVABLES';
      else if (/REVERSE REPO/i.test(c0)) synIsin = 'SYN-RBI-REV-REPO';
      else if (/\bGOLD\b/i.test(c0)) { synIsin = 'SYN-GOLD-BULLION'; assetType = 'MUTUAL_FUND_UNIT'; }
      else if (/\bSILVER\b/i.test(c0)) { synIsin = 'SYN-SILVER-BULLION'; assetType = 'MUTUAL_FUND_UNIT'; }

      if (synIsin) {
        cur.holdings.push({
          isin: synIsin,
          name: c0.slice(0, 490),
          sector: assetType === 'CASH_EQUIVALENT' ? 'Cash & Cash Equivalents' : 'Commodities',
          assetType,
          quantity: Number.isFinite(qty) ? qty : 0,
          marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pctNav * 1000) / 1000,
        });
      }
    }
  }

  return { sha256, blocks };
}

(async () => {
  const filePath = path.resolve(__dirname, '../data/verified-disclosures/uti/extracted/Sebi Exposure as on 31 Oct 2026_FINAL.xlsx');
  const fileName = path.basename(filePath);
  const { sha256, blocks } = parseUtiExposureWorkbook(filePath);
  console.log(`Parsed ${blocks.length} UTI scheme blocks (sha256=${sha256.slice(0, 16)})`);

  const dbUti = await prisma.mutualFund.findMany({
    where: { amc: { code: 'uti-mf' } },
    select: { id: true, schemeCode: true, schemeName: true },
  });

  // Group DB schemes by normalized base name
  const dbByNorm = new Map();
  for (const f of dbUti) {
    const key = normCompact(f.schemeName);
    if (!dbByNorm.has(key)) dbByNorm.set(key, []);
    dbByNorm.get(key).push(f);
  }

  const portfolioDate = new Date('2026-10-31T00:00:00.000Z');
  let matchedBlocks = 0;
  let verifiedSchemes = 0;
  let totalHoldings = 0;
  const unmatched = [];

  for (const blk of blocks) {
    // Deduplicate ISINs within scheme
    const dedup = new Map();
    for (const h of blk.holdings) {
      if (!dedup.has(h.isin)) dedup.set(h.isin, { ...h });
      else {
        const ex = dedup.get(h.isin);
        ex.quantity += h.quantity;
        ex.marketValueInInr = Math.round((ex.marketValueInInr + h.marketValueInInr) * 100) / 100;
        ex.percentageOfNav = Math.round((ex.percentageOfNav + h.percentageOfNav) * 1000) / 1000;
      }
    }
    const holdings = Array.from(dedup.values());
    const weightSum = holdings.reduce((s, h) => s + h.percentageOfNav, 0);

    if (holdings.length === 0 || Math.abs(weightSum - 100) > 5) {
      console.warn(`[SKIP_WEIGHT] ${blk.schemeName}: holdings=${holdings.length}, sum=${weightSum.toFixed(2)}%`);
      continue;
    }

    const key = normCompact(blk.schemeName);
    const matchingFunds = dbByNorm.get(key) || [];
    if (matchingFunds.length === 0) {
      unmatched.push(blk.schemeName);
      continue;
    }

    matchedBlocks++;

    // Upsert securities once per scheme block
    const secMap = new Map();
    for (const h of holdings) {
      const sec = await prisma.security.upsert({
        where: { isin: h.isin },
        update: { name: h.name, assetType: h.assetType, sector: h.sector },
        create: { isin: h.isin, name: h.name, assetType: h.assetType, sector: h.sector },
      });
      secMap.set(h.isin, sec.id);
    }

    for (const fund of matchingFunds) {
      await prisma.$transaction(async (tx) => {
        await tx.fundHolding.deleteMany({
          where: { mutualFundId: fund.id, portfolioMonth: portfolioDate },
        });
        await tx.fundHolding.createMany({
          data: holdings.map((h) => ({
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
            recordsProcessed: holdings.length,
            source: `${fileName} (sha256:${sha256.slice(0, 16)})`,
            errorMessage: null,
          },
        });
      }, { timeout: 30000 });

      verifiedSchemes++;
      totalHoldings += holdings.length;
    }
  }

  console.log(`\nDONE: Matched ${matchedBlocks}/${blocks.length} UTI scheme blocks -> Verified ${verifiedSchemes} DB schemes, inserted ${totalHoldings} holdings.`);
  if (unmatched.length) {
    console.log(`Unmatched UTI blocks (${unmatched.length}):`, unmatched.slice(0, 20));
  }
  await prisma.$disconnect();
})();
