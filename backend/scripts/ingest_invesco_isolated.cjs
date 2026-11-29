const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const axios = require(path.resolve(__dirname, '../node_modules/axios'));
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'Invesco October 2026 Isolated Ingestion');
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

function normCompact(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/\([^)]*FORMERLY KNOWN AS[^)]*\)/gi, ' ')
    .replace(/\b(REGULAR|DIRECT|PLAN|GROWTH|IDCW|DIVIDEND|PAYOUT|REINVESTMENT|OPTION|BONUS)\b/g, ' ')
    .replace(/[^A-Z0-9]+/g, '')
    .trim();
}

function parseInvescoWorkbook(buffer) {
  const wb = xlsx.read(buffer, { type: 'buffer' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const amcHeader = String(rows[0]?.[1] || rows[0]?.[0] || '');
  const period = String(rows[1]?.[1] || rows[1]?.[0] || '');
  const rawScheme = String(rows[2]?.[1] || rows[2]?.[0] || '').split(/\r?\n/)[0].trim();

  if (!/INVESCO MUTUAL FUND/i.test(amcHeader) || !/October\s*31,\s*2026/i.test(period) || !rawScheme) {
    return null;
  }

  let section = 'EQUITY';
  let inDerivatives = false;
  const holdings = [];

  // Detect column indices dynamically from header row (rows[4] or rows[3])
  const hdr = rows[4] || rows[3] || [];
  let isinCol = hdr.findIndex((c) => /^ISIN$/i.test(String(c || '').trim()));
  let qtyCol = hdr.findIndex((c) => /Quantity/i.test(String(c || '').trim()));
  let mvCol = hdr.findIndex((c) => /Market\/Fair Value/i.test(String(c || '').trim()));
  let pctCol = hdr.findIndex((c) => /%\s*to Net Assets/i.test(String(c || '').trim()));
  let indCol = hdr.findIndex((c) => /Industry/i.test(String(c || '').trim()));
  if (mvCol === -1) mvCol = 5;
  if (pctCol === -1) pctCol = 6;
  if (qtyCol === -1) qtyCol = mvCol - 1;

  for (let i = 5; i < rows.length; i++) {
    const r = rows[i] || [];
    const c0 = String(r[0] || '').trim();
    const c1 = String(r[1] || '').trim();
    const c2 = isinCol !== -1 ? String(r[isinCol] || '').trim() : ''; // ISIN
    const c3 = indCol !== -1 ? String(r[indCol] || '').trim() : ''; // Industry / Rating
    const qty = Number(r[qtyCol]);
    const mvLakhs = Number(r[mvCol]);
    const pctRaw = r[pctCol];
    const pctNav = pctRaw === '$' || pctRaw === '*' ? 0.005 : Number(pctRaw);

    if (/^GRAND TOTAL$/i.test(c1) || /^Notes\s*:/i.test(c1)) break;

    if (!c2 && /^Derivatives/i.test(c1)) { inDerivatives = true; section = 'CASH_EQUIVALENT'; continue; }
    if (!c2 && /Debt Instruments|Money Market Instruments|Government Securities|Treasury Bill/i.test(c1)) { inDerivatives = false; section = 'DEBT'; continue; }
    if (!c2 && /Equity & Equity related/i.test(c1)) { inDerivatives = false; section = 'EQUITY'; continue; }
    if (!c2 && /Mutual Fund Units/i.test(c1)) { inDerivatives = false; section = 'MUTUAL_FUND_UNIT'; continue; }
    if (!c2 && /TREPS \/ Reverse Repo/i.test(c1)) { inDerivatives = false; section = 'CASH_EQUIVALENT'; continue; }

    if (inDerivatives && !c2 && /^Total$/i.test(c1) && Number.isFinite(mvLakhs) && Number.isFinite(pctNav)) {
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

    if (/^[A-Z]{2}[A-Z0-9]{10}$/.test(c2) && Number.isFinite(mvLakhs) && Number.isFinite(pctNav)) {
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
        percentageOfNav: Math.round(pctNav * 1000) / 1000,
      });
      continue;
    }

    if (Number.isFinite(mvLakhs) && Number.isFinite(pctNav) && !/^(Sub Total|Total)/i.test(c1)) {
      let synIsin = null;
      let assetType = 'CASH_EQUIVALENT';
      if (/Triparty Repo|TREPS|Clearing Corporation/i.test(c1) || /^TRP_/i.test(c0)) synIsin = 'SYN-TREPS-MKT';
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
  return { schemeName: rawScheme, holdings: dedupHoldings, weightSum };
}

(async () => {
  const outDir = path.resolve(__dirname, '../data/verified-disclosures/invesco');
  fs.mkdirSync(outDir, { recursive: true });

  const slugs = ['equity', 'fixed-income', 'fund-of-funds', 'exchange-traded-fund', 'hybrid', 'fixed-maturity-plans', 'index-funds'];
  const items = [];
  for (const s of slugs) {
    const r = await axios.get(`https://www.invescomutualfund.com/api/CompleteMonthlyHoldings?year=2026&classification=${s}`, { timeout: 15000 });
    const arr = Array.isArray(r.data) ? r.data : [];
    for (const it of arr) {
      if (it.OctUrl) items.push(it);
    }
  }
  console.log(`Found ${items.length} Invesco October 2026 scheme files.`);

  const dbInvesco = await prisma.mutualFund.findMany({
    where: { amc: { code: 'invesco-mf' } },
    select: { id: true, schemeCode: true, schemeName: true },
  });
  const dbByNorm = new Map();
  for (const f of dbInvesco) {
    const k = normCompact(f.schemeName);
    if (!dbByNorm.has(k)) dbByNorm.set(k, []);
    dbByNorm.get(k).push(f);
  }

  const portfolioDate = new Date('2026-10-31T00:00:00.000Z');
  let matchedFiles = 0;
  let verifiedSchemes = 0;
  let totalHoldings = 0;

  for (const it of items) {
    try {
      const fileName = path.basename(it.OctUrl.split('?')[0]);
      const localPath = path.join(outDir, fileName);
      let fileBuf;
      if (fs.existsSync(localPath)) {
        fileBuf = fs.readFileSync(localPath);
      } else {
        const resp = await axios.get(it.OctUrl, { responseType: 'arraybuffer', timeout: 20000 });
        fileBuf = resp.data;
        fs.writeFileSync(localPath, fileBuf);
      }
      const sha256 = crypto.createHash('sha256').update(fileBuf).digest('hex');

      const parsed = parseInvescoWorkbook(fileBuf);
      if (!parsed) {
        console.warn(`[SKIP_HEADER] ${it.Name} (${fileName})`);
        continue;
      }

      if (parsed.holdings.length === 0 || Math.abs(parsed.weightSum - 100) > 5) {
        console.warn(`[SKIP_WEIGHT] ${parsed.schemeName}: holdings=${parsed.holdings.length}, sum=${parsed.weightSum.toFixed(2)}%`);
        continue;
      }

      const matchingFunds = dbByNorm.get(normCompact(parsed.schemeName)) || dbByNorm.get(normCompact(it.Name)) || [];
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
              source: `${fileName} (sha256:${sha256.slice(0, 16)})`,
              errorMessage: null,
            },
          });
        }, { timeout: 30000 });

        verifiedSchemes++;
        totalHoldings += parsed.holdings.length;
      }
    } catch (e) {
      console.warn(`[ERR] ${it.Name}: ${e.message}`);
    }
  }

  console.log(`\nDONE: Matched ${matchedFiles}/${items.length} Invesco files -> Verified ${verifiedSchemes} DB schemes, inserted ${totalHoldings} holdings.`);
  await prisma.$disconnect();
})();
