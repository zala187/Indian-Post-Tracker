const path = require('path');
require(path.resolve(__dirname, '../node_modules/dotenv')).config({ path: path.resolve(__dirname, '../.env') });
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const { assertTestDatabase } = require(path.resolve(__dirname, '../src/utils/testDatabaseGuard.cjs'));

const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
assertTestDatabase(TEST_DB_URL, 'Official Benchmark & RiskLevel Enrichment');
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

function normCompact(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/\b(REGULAR|DIRECT|PLAN|GROWTH|IDCW|DIVIDEND|PAYOUT|REINVESTMENT|OPTION|BONUS)\b/g, ' ')
    .replace(/[^A-Z0-9]+/g, '')
    .trim();
}

(async () => {
  let updatedBenchmark = 0;
  let updatedRisk = 0;
  let updatedTurnover = 0;

  // 1. UTI Riskometer & Benchmark (Oct 31, 2026)
  const utiWb = xlsx.readFile(path.resolve(__dirname, '../data/verified-disclosures/uti/extracted/Risk-o-meter_Funds and Benchmark_Oct2026.xlsx'));
  const utiRows = xlsx.utils.sheet_to_json(utiWb.Sheets['Risk-o-meter_Oct 31 2026'], { header: 1 });
  const utiMap = new Map();
  for (let i = 1; i < utiRows.length; i++) {
    const r = utiRows[i] || [];
    const name = String(r[2] || '').trim();
    const risk = String(r[3] || '').trim();
    const bench = String(r[5] || '').trim();
    if (name && (risk || bench)) {
      utiMap.set(normCompact(name), { risk: risk || null, bench: bench || null });
    }
  }

  const dbUti = await prisma.mutualFund.findMany({ where: { amc: { code: 'uti-mf' } } });
  for (const f of dbUti) {
    const info = utiMap.get(normCompact(f.schemeName));
    if (!info) continue;
    const data = {};
    if (!f.benchmark && info.bench) { data.benchmark = info.bench.slice(0, 250); updatedBenchmark++; }
    if (!f.riskLevel && info.risk) { data.riskLevel = info.risk.slice(0, 50); updatedRisk++; }
    if (Object.keys(data).length) {
      await prisma.mutualFund.update({ where: { id: f.id }, data });
    }
  }

  // 2. Axis Benchmark & Turnover Ratio (Oct 31, 2026)
  const axisWb = xlsx.readFile(path.resolve(__dirname, '../data/verified-disclosures/axis/Final_Monthly_Portfolio_31_10_2026.xlsx'));
  const axisMap = new Map();
  for (const sheet of axisWb.SheetNames) {
    if (sheet === 'Index') continue;
    const rows = xlsx.utils.sheet_to_json(axisWb.Sheets[sheet], { header: 1 });
    const schemeName = String(rows[0]?.[1] || rows[0]?.[0] || '').trim();
    if (!schemeName) continue;
    let bench = null;
    let turnover = null;
    for (let i = Math.max(0, rows.length - 40); i < rows.length; i++) {
      const line = (rows[i] || []).join(' ');
      const bm = line.match(/Benchmark Name\s*-\s*([^\n\r]+)/i);
      if (bm) bench = bm[1].trim();
      const tm = line.match(/portfolio turnover ratio is\s*([\d.]+)\s*times/i);
      if (tm) turnover = parseFloat(tm[1]) * 100; // store as % (e.g. 0.01 times = 1.00%)
    }
    if (bench || Number.isFinite(turnover)) {
      axisMap.set(normCompact(schemeName), { bench, turnover });
    }
  }

  const dbAxis = await prisma.mutualFund.findMany({ where: { amc: { code: 'axis-mf' } } });
  for (const f of dbAxis) {
    const info = axisMap.get(normCompact(f.schemeName));
    if (!info) continue;
    const data = {};
    if (!f.benchmark && info.bench) { data.benchmark = info.bench.slice(0, 250); updatedBenchmark++; }
    if (f.turnoverRatio === null && Number.isFinite(info.turnover) && info.turnover < 9999) {
      data.turnoverRatio = Math.round(info.turnover * 100) / 100;
      updatedTurnover++;
    }
    if (Object.keys(data).length) {
      await prisma.mutualFund.update({ where: { id: f.id }, data });
    }
  }

  console.log(`Enriched mf_tracker_task4_isolated: benchmark=${updatedBenchmark}, riskLevel=${updatedRisk}, turnoverRatio=${updatedTurnover}`);
  await prisma.$disconnect();
})();
