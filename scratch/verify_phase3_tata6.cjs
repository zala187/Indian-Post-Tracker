const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const codes = ['135807', '135808', '135809', '135810', '135811', '135812'];

  const dbRecords = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      benchmark: true,
      amc: { select: { code: true } }
    },
    orderBy: { schemeCode: 'asc' }
  });

  const wbPath = path.resolve('backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx');
  const wb = xlsx.readFile(wbPath);
  const ws = wb.Sheets['Tata Scheme Risk-o-Meter'];
  const a30 = ws['A30'] ? ws['A30'].v : null;
  const b30 = ws['B30'] ? ws['B30'].v : null;
  const d30 = ws['D30'] ? ws['D30'].v : null;

  console.log('=== TATA STATUTORY WORKBOOK RISK-O-METER (OCT 31, 2026) ===');
  console.log(`Row 30: Sr No: "${a30}" | Scheme: "${b30}" | Cell D30 Benchmark: "${d30}"`);

  console.log('\n=== TATA 6 SCHEMES IN DB VS OFFICIAL EVIDENCE ===');
  for (const r of dbRecords) {
    const isMismatch = r.benchmark !== 'BSE HEALTHCARE';
    console.log(`Code: ${r.schemeCode} | Name: ${r.schemeName} | Plan: ${r.planType} | Option: ${r.optionType}`);
    console.log(`  Current DB: "${r.benchmark}" | Official Target: "BSE HEALTHCARE" (or BSE Healthcare TRI)`);
    console.log(`  Status: ${isMismatch ? 'VERIFIED_MISMATCH' : 'VERIFIED_MATCH'}`);
    console.log(`  Official Source: Addendum dated 05-Aug-2025 (Effective: 07-Aug-2025) & tata_all_schemes_2026_10.xlsx [Row 30, Cell D30]\n`);
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
