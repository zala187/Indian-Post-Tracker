const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const axios = require(path.resolve(__dirname, '../node_modules/axios'));
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'Angel One October 2026 Isolated Ingestion');

const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

const ANGEL_ONE_OCTOBER_FILES = [
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October-2026-Angel-One-Gold-ETF-FOF.xlsx',
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October-2026-Angel-One-Gold-ETF.xlsx',
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October-2026-Angel-One-Nifty-1D-Rate-Liquid-ETF-GROWTH.xlsx',
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October-2026-Angel-One-Silver-ETF.xlsx',
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October-2026-Angel-One-Nifty-50-Index-Fund.xlsx',
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October-2026-Angel-One-Nifty-50-ETF.xlsx',
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October2026-Angel-One-Silver-ETF-FOF.xlsx',
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October-2026-Angel-One-Nifty-Total-Market-ETF.xlsx',
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October-2026-Angel-One-Nifty-Total-Market-Momentum-Quality-50-Index-Fund.xlsx',
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October-2026-Angel-One-Nifty-Total-Market-Momentum-Quality-50-ETF.xlsx',
  'https://cms.angelonemf.com/amc-cms/wp-content/uploads/formidable/20/Monthly-Portfolio-October-2026-Angel-One-Nifty-Total-Market-Index-Fund.xlsx',
];

function normName(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .replace(/GROWTH$/, '')
    .trim();
}

function parseAngelOneWorkbook(buffer) {
  const wb = xlsx.read(buffer, { type: 'buffer' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const amcHeader = String(rows[0]?.[0] || '');
  const schemeHeader = String(rows[1]?.[0] || '').trim();
  const periodHeader = String(rows[2]?.[0] || '').trim();

  if (!/ANGEL ONE MUTUAL FUND/i.test(amcHeader)) {
    throw new Error(`Unexpected AMC header: "${amcHeader}"`);
  }
  if (!/October\s*2026/i.test(periodHeader)) {
    throw new Error(`Unexpected reporting period: "${periodHeader}"`);
  }

  let section = 'EQUITY';
  const holdings = [];
  let grandTotalPct = null;

  for (let i = 4; i < rows.length; i++) {
    const r = rows[i] || [];
    const col0 = String(r[0] || '').trim();
    const col1 = String(r[1] || '').trim();
    const col2 = String(r[2] || '').trim();
    const qty = Number(r[3]);
    const mvLakhs = Number(r[4]);
    const pctFrac = Number(r[5]);

    if (/^Notes\s*:/i.test(col0)) break;

    if (!col0 && /DEBT INSTRUMENTS/i.test(col1)) { section = 'DEBT'; continue; }
    if (!col0 && /MONEY MARKET INSTRUMENTS/i.test(col1)) { section = 'CASH_EQUIVALENT'; continue; }
    if (!col0 && /EQUITY & EQUITY RELATED/i.test(col1)) { section = 'EQUITY'; continue; }
    if (!col0 && /OTHERS/i.test(col1)) { section = 'OTHERS'; continue; }

    if (!col0 && /^Grand Total$/i.test(col1)) {
      grandTotalPct = Number.isFinite(pctFrac) ? pctFrac * 100 : null;
      continue;
    }

    // Valid ISIN row
    if (/^IN[A-Z0-9]{10}$/.test(col0) && Number.isFinite(mvLakhs) && Number.isFinite(pctFrac)) {
      let assetType = section === 'DEBT' ? 'DEBT' : 'EQUITY';
      if (col0.startsWith('INF') || /ETF|Mutual Fund/i.test(col1)) assetType = 'MUTUAL_FUND_UNIT';
      if (col0.startsWith('IN00')) assetType = 'DEBT';

      holdings.push({
        isin: col0,
        name: col1.slice(0, 490),
        sector: col2 && col2 !== 'NIL' ? col2.slice(0, 140) : null,
        assetType,
        quantity: Number.isFinite(qty) ? qty : 0,
        marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(pctFrac * 100 * 1000) / 1000,
      });
      continue;
    }

    // Cash equivalents / TREPS / Reverse Repo / Net Receivable / Gold-Silver physical
    if (!col0 && col1 && !/^(Sub Total|Total|NIL|\(a\)|\(b\)|\(c\)|\(d\)|TREPS|Reverse Repo Instrument|Cash & Cash Equivalents|Real Est|Infra Inv|Preference)/i.test(col1)) {
      if (Number.isFinite(mvLakhs) && Number.isFinite(pctFrac)) {
        let synIsin = null;
        let assetType = 'CASH_EQUIVALENT';
        if (/Clearing Corporation|TREPS/i.test(col1)) synIsin = 'SYN-TREPS-MKT';
        else if (/Net Receivable/i.test(col1)) synIsin = 'SYN-NET-RECEIVABLES';
        else if (/Reverse Repo/i.test(col1)) synIsin = 'SYN-RBI-REV-REPO';
        else if (/Gold/i.test(col1)) { synIsin = 'SYN-GOLD-BULLION'; assetType = 'MUTUAL_FUND_UNIT'; }
        else if (/Silver/i.test(col1)) { synIsin = 'SYN-SILVER-BULLION'; assetType = 'MUTUAL_FUND_UNIT'; }

        if (synIsin) {
          holdings.push({
            isin: synIsin,
            name: col1.slice(0, 490),
            sector: assetType === 'CASH_EQUIVALENT' ? 'Cash & Cash Equivalents' : 'Commodities',
            assetType,
            quantity: Number.isFinite(qty) ? qty : 0,
            marketValueInInr: Math.round(mvLakhs * 100000 * 100) / 100,
            percentageOfNav: Math.round(pctFrac * 100 * 1000) / 1000,
          });
        }
      }
    }
  }

  // Aggregate duplicate ISINs within the same scheme workbook
  const dedupMap = new Map();
  for (const h of holdings) {
    if (!dedupMap.has(h.isin)) {
      dedupMap.set(h.isin, { ...h });
    } else {
      const existing = dedupMap.get(h.isin);
      existing.quantity += h.quantity;
      existing.marketValueInInr = Math.round((existing.marketValueInInr + h.marketValueInInr) * 100) / 100;
      existing.percentageOfNav = Math.round((existing.percentageOfNav + h.percentageOfNav) * 1000) / 1000;
    }
  }
  const dedupHoldings = Array.from(dedupMap.values());
  const weightSum = dedupHoldings.reduce((acc, h) => acc + h.percentageOfNav, 0);
  return { schemeHeader, periodHeader, holdings: dedupHoldings, weightSum, grandTotalPct };
}

(async () => {
  const outDir = path.resolve(__dirname, '../data/verified-disclosures/angel-one');
  fs.mkdirSync(outDir, { recursive: true });

  const dbSchemes = await prisma.mutualFund.findMany({
    where: { amc: { code: 'angel-one-mf' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true },
  });

  const portfolioDate = new Date('2026-10-31T00:00:00.000Z');
  let verifiedSchemes = 0;
  let totalHoldingsInserted = 0;

  for (const url of ANGEL_ONE_OCTOBER_FILES) {
    const fileName = path.basename(url);
    const localPath = path.join(outDir, fileName);
    const resp = await axios.get(url, { responseType: 'arraybuffer', timeout: 25000 });
    fs.writeFileSync(localPath, resp.data);
    const sha256 = crypto.createHash('sha256').update(resp.data).digest('hex');

    const parsed = parseAngelOneWorkbook(resp.data);
    const targetNorm = normName(parsed.schemeHeader);

    const matchingFunds = dbSchemes.filter((f) => {
      return normName(f.schemeName) === targetNorm;
    });

    if (matchingFunds.length === 0) {
      console.warn(`[WARN] No DB scheme matched "${parsed.schemeHeader}" (${fileName})`);
      continue;
    }

    if (parsed.holdings.length === 0 || Math.abs(parsed.weightSum - 100) > 2.5) {
      console.warn(`[WARN] Weight validation failed for ${fileName}: holdings=${parsed.holdings.length}, sum=${parsed.weightSum.toFixed(3)}%`);
      continue;
    }

    // Upsert securities first (outside transaction) so tx is fast and atomic
    const secIdByIsin = new Map();
    for (const h of parsed.holdings) {
      const sec = await prisma.security.upsert({
        where: { isin: h.isin },
        update: { name: h.name, assetType: h.assetType, sector: h.sector },
        create: { isin: h.isin, name: h.name, assetType: h.assetType, sector: h.sector },
      });
      secIdByIsin.set(h.isin, sec.id);
    }

    for (const fund of matchingFunds) {
      await prisma.$transaction(async (tx) => {
        await tx.fundHolding.deleteMany({
          where: { mutualFundId: fund.id, portfolioMonth: portfolioDate },
        });

        await tx.fundHolding.createMany({
          data: parsed.holdings.map((h) => ({
            mutualFundId: fund.id,
            securityId: secIdByIsin.get(h.isin),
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
            source: `${fileName} (sha256:${sha256.slice(0, 16)})`,
            errorMessage: null,
          },
        });
      });

      verifiedSchemes++;
      totalHoldingsInserted += parsed.holdings.length;
    }

    console.log(`[INGESTED] ${parsed.schemeHeader} -> ${matchingFunds.map((f) => f.schemeCode).join(', ')} | holdings=${parsed.holdings.length} | sum=${parsed.weightSum.toFixed(2)}% | sha256=${sha256.slice(0, 12)}`);
  }

  console.log(`\nDONE: Verified ${verifiedSchemes} Angel One schemes, inserted ${totalHoldingsInserted} holdings into mf_tracker_task4_isolated.`);
  await prisma.$disconnect();
})();
