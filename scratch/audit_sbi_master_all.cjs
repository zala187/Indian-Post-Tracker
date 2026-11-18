const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const wbPath = path.resolve('backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx');
  const wb = xlsx.readFile(wbPath);

  // Extract all benchmarks from all sheets of 6_sbi_all_schemes_2024_09.xlsx
  const sheetBenchmarks = {};
  for (const sName of wb.SheetNames) {
    if (sName === 'Index') continue;
    const ws = wb.Sheets[sName];
    const range = xlsx.utils.decode_range(ws['!ref'] || 'A1:Z500');
    let bm = null;
    let cellRefFound = null;
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const ref = xlsx.utils.encode_cell({ r, c });
        const cell = ws[ref];
        if (cell && cell.v && typeof cell.v === 'string' && cell.v.toLowerCase().includes('benchmark name')) {
          bm = cell.v.replace(/^Benchmark Name\s*:\s*/i, '').trim();
          cellRefFound = ref;
          break;
        }
      }
      if (bm) break;
    }
    if (bm) sheetBenchmarks[sName] = { bm, cell: cellRefFound };
  }

  console.log(`Found benchmarks in ${Object.keys(sheetBenchmarks).length} SBI sheets.`);

  const sbiFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'sbi-mf' }, benchmark: { not: null } },
    select: { schemeCode: true, schemeName: true, benchmark: true }
  });

  console.log(`Auditing ${sbiFunds.length} SBI funds against 2024 master workbook...`);
  console.log('Sample sheets with benchmarks:', Object.entries(sheetBenchmarks).slice(0, 5));

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
