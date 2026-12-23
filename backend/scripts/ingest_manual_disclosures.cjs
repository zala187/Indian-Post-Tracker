const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'Idempotent Manual Disclosure Batch Ingestion');
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

function normCompact(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/\([^)]*(FORMERLY|ERSTWHILE|AN OPEN|A CLOSE|AN INTERVAL)[^)]*\)/gi, ' ')
    .replace(/&/g, ' AND ')
    .replace(/\bFUND OF FUNDS?\b/g, ' FOF ')
    .replace(/\b(REGULAR|DIRECT|PLAN|GROWTH|IDCW|DIVIDEND|PAYOUT|REINVESTMENT|OPTION|BONUS)\b/g, ' ')
    .replace(/[^A-Z0-9]+/g, '')
    .trim();
}

function parseGenericSheet(rows, sheetName, fileName) {
  let schemeName = '';
  let hasOct2026 = false;
  let headerIdx = -1;
  let colIsin = -1, colName = -1, colSector = -1, colQty = -1, colMv = -1, colPct = -1;

  for (let i = 0; i < Math.min(35, rows.length); i++) {
    const r = rows[i] || [];
    const joined = r.map(c => String(c || '').trim()).join(' ');
    if (/31[-/. ]?Oct(?:ober)?[-/. ,]*2026|October\s*31,?\s*2026/i.test(joined)) hasOct2026 = true;
    for (let j = 0; j < r.length; j++) {
      const cell = String(r[j] || '').replace(/\s+/g, ' ').trim();
      if (/^ISIN$/i.test(cell)) colIsin = j;
      else if (/Name of.*Instrument/i.test(cell)) colName = j;
      else if (/Industry|Rating/i.test(cell)) colSector = j;
      else if (/^Quantity$/i.test(cell)) colQty = j;
      else if (/Market.*Value/i.test(cell)) colMv = j;
      else if (/%\s*to\s*(NAV|Net\s*Assets)/i.test(cell)) colPct = j;
    }
    if (colIsin >= 0 && colName >= 0 && colPct >= 0) { headerIdx = i; break; }
  }
  if (!hasOct2026 || headerIdx < 0) return null;

  for (let i = 0; i < headerIdx; i++) {
    const line = (rows[i] || []).map(c => String(c || '').trim()).filter(Boolean)[0] || '';
    if (line && !/Mutual Fund$|Portfolio|Riskometer|Statement|Potential Risk/i.test(line)) {
      schemeName = line.replace(/\s*\((An open|A close|An interval)[\s\S]*$/i, '').trim();
      break;
    }
  }
  if (!schemeName) schemeName = sheetName || path.basename(fileName, path.extname(fileName));

  let pctScale = 1;
  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i] || [];
    const name = String(r[colName] || '').trim();
    if (/^GRAND[_ ]TOTAL/i.test(name)) {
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
    const isin = String(r[colIsin] || '').trim();
    const name = String(r[colName] || '').replace(/\s+/g, ' ').trim();
    const sector = colSector >= 0 ? String(r[colSector] || '').replace(/\s+/g, ' ').trim() : '';
    const qty = colQty >= 0 ? Number(r[colQty]) : 0;
    const mvLakhs = colMv >= 0 ? Number(r[colMv]) : 0;
    const rawPct = r[colPct];
    const pctVal = (rawPct === '$' || rawPct === '*' || rawPct === '~') ? 0.005 : Number(rawPct) * pctScale;

    if (/^(GRAND[_ ]TOTAL|Notes|Benchmark Riskometer|Scheme performance)/i.test(name)) break;
    if (!name && !isin) continue;

    const hasNum = colMv >= 0 && typeof r[colMv] === 'number' && typeof r[colPct] === 'number';
    if (!isin && !hasNum && /^Derivatives/i.test(name)) { inDerivatives = true; section = 'CASH_EQUIVALENT'; continue; }
    if (!isin && !hasNum && /Debt Instruments|Money Market|Treasury Bill|Government Securities/i.test(name)) { inDerivatives = false; section = 'DEBT'; continue; }
    if (!isin && !hasNum && /Equity & Equity related/i.test(name)) { inDerivatives = false; section = 'EQUITY'; continue; }
    if (!isin && !hasNum && /TREPS|Reverse Repo|Cash & Cash/i.test(name)) { inDerivatives = false; section = 'CASH_EQUIVALENT'; continue; }
    if (!isin && !hasNum && /Mutual Fund Units|Exchange Traded/i.test(name)) { inDerivatives = false; section = 'MUTUAL_FUND_UNIT'; continue; }

    if (inDerivatives && !isin && /^(Sub Total|Subtotal|Total|Derivatives Total)$/i.test(name) && Number.isFinite(mvLakhs) && Number.isFinite(pctVal) && pctVal !== 0) {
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

    if (/^[A-Z]{2}[A-Z0-9]{10}$/.test(isin) && !/^INTREP|^INR0/i.test(isin) && Number.isFinite(mvLakhs) && Number.isFinite(pctVal)) {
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

    if (Number.isFinite(mvLakhs) && Number.isFinite(pctVal) && !/^(Sub Total|Subtotal|Total|Derivatives Total)$/i.test(name)) {
      let synIsin = null;
      let assetType = 'CASH_EQUIVALENT';
      if (/Clearing Corporation|TREPS|Tri-Party Repo/i.test(name) || /^INTREP/i.test(isin)) synIsin = 'SYN-TREPS-MKT';
      else if (/Net Receivable|Payable|Cash & Cash|Margin|Other Current Assets|Net Current Assets|Fixed Deposit/i.test(name)) synIsin = 'SYN-NET-RECEIVABLES';
      else if (/Reverse Repo|Repo in Corporate Debt|AMC Repo Clearing|ARCL|^REPO\b/i.test(name) || /^INR0/i.test(isin)) synIsin = 'SYN-RBI-REV-REPO';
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
  const amcCode = process.argv[2];
  if (!amcCode) {
    console.log('Usage: node backend/scripts/ingest_manual_disclosures.cjs <amc-code>');
    console.log('Reads all .xls/.xlsx files from backend/data/verified-disclosures/<amc-code>/');
    await prisma.$disconnect();
    process.exit(0);
  }
  const baseDir = path.resolve(__dirname, '../data/verified-disclosures');
  const candidates = [path.join(baseDir, amcCode), path.join(baseDir, amcCode.replace(/-mf$/, ''))];
  const dir = candidates.find(c => fs.existsSync(c));
  if (!dir) {
    console.error('Directory not found:', candidates.join(' or '));
    await prisma.$disconnect();
    process.exit(1);
  }
  const files = fs.readdirSync(dir).filter(f => /\.(xls|xlsx)$/i.test(f));
  const dbFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: amcCode } },
    select: { id: true, schemeCode: true, schemeName: true },
  });
  const dbByNorm = new Map();
  for (const f of dbFunds) {
    const k = normCompact(f.schemeName);
    if (!dbByNorm.has(k)) dbByNorm.set(k, []);
    dbByNorm.get(k).push(f);
  }

  const portfolioDate = new Date('2026-10-31T00:00:00.000Z');
  let verifiedSchemes = 0, totalHoldings = 0;

  for (const file of files) {
    const buf = fs.readFileSync(path.join(dir, file));
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    const wb = xlsx.read(buf, { type: 'buffer' });
    for (const sheetName of wb.SheetNames) {
      const rows = xlsx.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: '' });
      const parsed = parseGenericSheet(rows, sheetName, file);
      if (!parsed || parsed.holdings.length === 0 || Math.abs(parsed.weightSum - 100) > 5) continue;
      const matchingFunds = dbByNorm.get(normCompact(parsed.schemeName)) || [];
      if (!matchingFunds.length) continue;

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
              source: `${file}#${sheetName} (sha256:${sha256.slice(0, 16)})`,
              errorMessage: null,
            },
          });
        }, { timeout: 30000 });
        verifiedSchemes++;
        totalHoldings += parsed.holdings.length;
      }
    }
  }
  console.log(`DONE (${amcCode}): Verified ${verifiedSchemes} DB schemes, inserted ${totalHoldings} holdings from ${files.length} files.`);
  await prisma.$disconnect();
})();
