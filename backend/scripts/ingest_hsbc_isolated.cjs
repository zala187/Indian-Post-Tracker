const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const axios = require(path.resolve(__dirname, '../node_modules/axios'));
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'HSBC October 2026 Isolated Ingestion');
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

const HSBC_OCTOBER_URLS = [
  ['HSBC Aggressive Hybrid Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-aggressive-hybrid-fund-31-oct-2026'],
  ['HSBC Arbitrage Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-arbitrage-fund-31-oct-2026'],
  ['HSBC Asia Pacific (Ex Japan) Dividend Yield Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-asia-pacific-ex-japan-div-yieldfund-31-oct-2026'],
  ['HSBC Balanced Advantage Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-balanced-advantage-fund-31-oct-2026'],
  ['HSBC Brazil Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-brazil-fund-31-oct-2026'],
  ['HSBC Business Cycles Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-business-cycles-fund-31-oct-2026'],
  ['HSBC ELSS Tax Saver Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-elss-tax-saver-fund-31-oct-2026'],
  ['HSBC Equity Savings Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-equity-savings-fund-31-oct-2026'],
  ['HSBC Flexi Cap Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-flexi-cap-fund-31-oct-2026'],
  ['HSBC Aggressive Hybrid Active FOF', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-aggressive-hybrid-active-fof-31-oct-2026'],
  ['HSBC Multi Asset Active FOF', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-multi-asset-active-fof-31-oct-2026'],
  ['HSBC Infrastructure Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-infrastructure-fund-31-oct-2026'],
  ['HSBC Focused Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-focused-fund-31-oct-2026'],
  ['HSBC Global Emerging Markets Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-global-emerging-markets-fund-31-oct-2026'],
  ['HSBC Large Cap Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-large-cap-fund-31-oct-2026'],
  ['HSBC Large & Mid Cap Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-large-mid-cap-fund-31-oct-2026'],
  ['HSBC Mid Cap Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-midcap-fund-31-oct-2026'],
  ['HSBC Nifty Next 50 Index Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-nifty-next-50-index-fund-31-oct-2026'],
  ['HSBC Nifty 50 Index Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-nifty-50-index-fund-31-oct-2026'],
  ['HSBC Small Cap Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-small-cap-fund-31-oct-2026'],
  ['HSBC Value Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-value-fund-31-oct-2026'],
  ['HSBC Multi Cap Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-multi-cap-fund-31-oct-2026'],
  ['HSBC Consumption Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-consumption-fund-31-oct-2026'],
  ['HSBC Multi Asset Allocation Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-multi-asset-allocation-fund-31-oct-2026'],
  ['HSBC India Export Opportunities Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-india-export-opportunities-fund-31-oct-2026'],
  ['HSBC Financial Services Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-financial-services-fund-31-oct-2026'],
  ['HSBC Banking and PSU Debt Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-banking-and-psu-debt-fund-31-oct-2026'],
  ['HSBC Conservative Hybrid Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-conservative-hybrid-fund-31-oct-2026'],
  ['HSBC Corporate Bond Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-corporate-bond-fund-31-oct-2026'],
  ['HSBC Credit Risk Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-credit-risk-fund-31-oct-2026'],
  ['HSBC CRISIL IBX 50:50 Gilt Plus SDL Apr 2028 Index Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-crl-ibx-50-50-sdl-apr-2028-index-fund-31-oct-2026'],
  ['HSBC CRISIL IBX Gilt June 2027 Index Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-crisil-ibx-gilt-june-2027-index-fund-31-oct-2026'],
  ['HSBC Dynamic Term Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-dynamic-term-fund-31-oct-2026'],
  ['HSBC Gilt Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-gilt-fund-31-oct-2026'],
  ['HSBC Liquid Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-liquid-fund-31-oct-2026'],
  ['HSBC Ultra Short to Short Term Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-ultra-short-to-short-term-fund-31-oct-2026'],
  ['HSBC Medium Term Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-medium-term-fund-31-oct-2026'],
  ['HSBC Medium to Long Term Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-medium-to-long-term-fund-31-oct-2026'],
  ['HSBC Money Market Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-money-market-fund-31-oct-2026'],
  ['HSBC Overnight Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-overnight-fund-31-oct-2026'],
  ['HSBC Short Term Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-short-term-fund-31-oct-2026'],
  ['HSBC Ultra Short Term Fund', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-ultra-short-term-fund-31-oct-2026'],
  ['HSBC Income Plus Arbitrage Active FOF', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-income-plus-arbitrage-active-fof-31-oct-2026'],
  ['HSBC Gold ETF', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-gold-etf-31-oct-2026'],
  ['HSBC Gold ETF FOF', 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/-/media/files/attachments/india/mutual-funds/portfolios/document-31102026/hsbc-gold-etf-fof-31-oct-2026'],
];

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

function parseHsbcWorkbook(buffer) {
  const wb = xlsx.read(buffer, { type: 'buffer' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const headerText = String(rows[0]?.[0] || '');
  if (!/HSBC Mutual Fund/i.test(headerText) || !/October\s*31,\s*2026/i.test(headerText)) {
    return null;
  }
  const lines = headerText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const schemeName = lines[1] || '';

  const hdr = rows[1] || [];
  const isinCol = hdr.findIndex((c) => /^ISIN$/i.test(String(c || '').trim()));
  const indCol = hdr.findIndex((c) => /Rating|Industr/i.test(String(c || '').trim()));
  const qtyCol = hdr.findIndex((c) => /Quantity/i.test(String(c || '').trim()));
  const mvCol = hdr.findIndex((c) => /Market Value/i.test(String(c || '').trim()));
  const pctCol = hdr.findIndex((c) => /Percentage to Net Assets/i.test(String(c || '').trim()));

  let section = 'EQUITY';
  const holdings = [];
  let benchmark = null;

  for (let i = 2; i < rows.length; i++) {
    const r = rows[i] || [];
    const name = String(r[0] || '').trim();
    const isin = isinCol !== -1 ? String(r[isinCol] || '').trim() : '';
    const sector = indCol !== -1 ? String(r[indCol] || '').trim() : '';
    const qty = qtyCol !== -1 ? Number(r[qtyCol]) : 0;
    const mvLakhs = mvCol !== -1 ? Number(r[mvCol]) : NaN;
    const pctFrac = pctCol !== -1 ? (r[pctCol] === '$' || r[pctCol] === '*' ? 0.00005 : Number(r[pctCol])) : NaN;

    const lineStr = r.join(' ');
    const bm = lineStr.match(/Scheme Benchmark\s*:\s*([^\n\r]+)/i);
    if (bm) benchmark = bm[1].trim();

    if (/^Total Net Assets/i.test(name)) continue;
    if (/^Aggregate value of investments/i.test(name)) break;

    if (!isin && /Debt Instruments|Money Market Instruments|Government Securities|Treasury Bill/i.test(name)) { section = 'DEBT'; continue; }
    if (!isin && /Equity & Equity Related/i.test(name)) { section = 'EQUITY'; continue; }
    if (!isin && /Mutual Fund Units|Exchange Traded/i.test(name)) { section = 'MUTUAL_FUND_UNIT'; continue; }

    if (/^[A-Z]{2}[A-Z0-9]{10}$/.test(isin) && Number.isFinite(mvLakhs) && Number.isFinite(pctFrac)) {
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
        percentageOfNav: Math.round(pctFrac * 100 * 1000) / 1000,
      });
      continue;
    }

    if (Number.isFinite(mvLakhs) && Number.isFinite(pctFrac) && !/^(Total|Sub Total)$/i.test(name)) {
      let synIsin = null;
      let assetType = 'CASH_EQUIVALENT';
      if (/^Treps$/i.test(name) || /Clearing Corporation/i.test(name)) synIsin = 'SYN-TREPS-MKT';
      else if (/Net Current Assets|Net Receivable/i.test(name)) synIsin = 'SYN-NET-RECEIVABLES';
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
  return { schemeName, holdings: dedupHoldings, weightSum, benchmark };
}

(async () => {
  const outDir = path.resolve(__dirname, '../data/verified-disclosures/hsbc');
  fs.mkdirSync(outDir, { recursive: true });

  const dbHsbc = await prisma.mutualFund.findMany({
    where: { amc: { code: 'hsbc-mf' } },
    select: { id: true, schemeCode: true, schemeName: true, benchmark: true },
  });
  const dbByNorm = new Map();
  for (const f of dbHsbc) {
    const k = normCompact(f.schemeName);
    if (!dbByNorm.has(k)) dbByNorm.set(k, []);
    dbByNorm.get(k).push(f);
  }

  const portfolioDate = new Date('2026-10-31T00:00:00.000Z');
  let matchedFiles = 0;
  let verifiedSchemes = 0;
  let totalHoldings = 0;

  for (const [label, url] of HSBC_OCTOBER_URLS) {
    try {
      const slug = path.basename(url);
      const localPath = path.join(outDir, `${slug}.xlsx`);
      let buf;
      if (fs.existsSync(localPath)) {
        buf = fs.readFileSync(localPath);
      } else {
        const resp = await axios.get(url, {
          responseType: 'arraybuffer',
          timeout: 30000,
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
        });
        buf = resp.data;
        fs.writeFileSync(localPath, buf);
      }
      const sha256 = crypto.createHash('sha256').update(buf).digest('hex');

      const parsed = parseHsbcWorkbook(buf);
      if (!parsed) {
        console.warn(`[SKIP_HEADER] ${label}`);
        continue;
      }

      if (parsed.holdings.length === 0 || Math.abs(parsed.weightSum - 100) > 5) {
        console.warn(`[SKIP_WEIGHT] ${label} (${parsed.schemeName}): holdings=${parsed.holdings.length}, sum=${parsed.weightSum.toFixed(2)}%`);
        continue;
      }

      const matchingFunds =
        dbByNorm.get(normCompact(parsed.schemeName)) ||
        dbByNorm.get(normCompact(label)) ||
        [];
      if (matchingFunds.length === 0) {
        console.warn(`[UNMATCHED] ${label} / ${parsed.schemeName}`);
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
            data: {
              portfolioStatus: 'PORTFOLIO_VERIFIED',
              ...( !fund.benchmark && parsed.benchmark ? { benchmark: parsed.benchmark.slice(0, 250) } : {} ),
            },
          });
          await tx.batchSyncLog.create({
            data: {
              mutualFund: { connect: { id: fund.id } },
              portfolioMonth: portfolioDate,
              syncType: 'MANUAL_ISOLATED',
              status: 'SUCCESS',
              recordsProcessed: parsed.holdings.length,
              source: `${slug}.xlsx (sha256:${sha256.slice(0, 16)})`,
              errorMessage: null,
            },
          });
        }, { timeout: 30000 });

        verifiedSchemes++;
        totalHoldings += parsed.holdings.length;
      }
    } catch (e) {
      console.warn(`[ERR] ${label}: ${e.message}`);
    }
  }

  console.log(`\nDONE: Matched ${matchedFiles}/45 HSBC files -> Verified ${verifiedSchemes} DB schemes, inserted ${totalHoldings} holdings.`);
  await prisma.$disconnect();
})();
