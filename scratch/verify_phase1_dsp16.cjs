const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const wbPath = path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx');
  const wb = xlsx.readFile(wbPath);

  // Group A: DSP Constant Maturity Gilt
  const groupACodes = ['131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300'];
  // Group B: DSP Short Term Fund
  const groupBCodes = ['119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303'];
  const all16Codes = [...groupACodes, ...groupBCodes];

  const dbRecords = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: all16Codes } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      benchmark: true,
      category: true
    }
  });

  // Verify cells from workbook
  const wsCM = wb.Sheets['CONSTANT MATURITY'];
  const cmB1 = wsCM['B1'] ? wsCM['B1'].v : null;
  const cmB40 = wsCM['B40'] ? wsCM['B40'].v : null;

  const wsShort = wb.Sheets['SHORT'];
  const shortB1 = wsShort['B1'] ? wsShort['B1'].v : null;
  const shortB130 = wsShort['B130'] ? wsShort['B130'].v : null;

  // Sibling sheets to verify where the wrong DB benchmark came from:
  const wsGilt = wb.Sheets['GILT'];
  const giltB63 = wsGilt['B63'] ? wsGilt['B63'].v : null;

  const wsUltra = wb.Sheets['ULTRA'];
  const ultraB169 = wsUltra['B169'] ? wsUltra['B169'].v : null;

  console.log('=== WORKBOOK BENCHMARK CELLS ===');
  console.log(`[CONSTANT MATURITY] B1: "${cmB1}" | B40: "${cmB40}"`);
  console.log(`[SHORT] B1: "${shortB1}" | B130: "${shortB130}"`);
  console.log(`[GILT] Sibling B63: "${giltB63}"`);
  console.log(`[ULTRA] Sibling B169: "${ultraB169}"`);

  console.log('\n=== GROUP A: DSP CONSTANT MATURITY GILT FUND (8 SCHEMES) ===');
  for (const code of groupACodes) {
    const rec = dbRecords.find(r => r.schemeCode === code);
    const expected = 'CRISIL 10 Yr Gilt Index';
    const inheritanceReason = rec.benchmark === 'CRISIL Dynamic Gilt Index' ? 'Inherited from sibling sheet [GILT] (DSP Gilt Fund)' : 'Unknown';
    console.log(`Code: ${code} | Name: ${rec.schemeName} | Plan: ${rec.planType} | Option: ${rec.optionType}`);
    console.log(`  Current DB: "${rec.benchmark}" | Official Target: "${expected}"`);
    console.log(`  Sheet: [CONSTANT MATURITY] Cell: B40 | Cause: ${inheritanceReason}\n`);
  }

  console.log('\n=== GROUP B: DSP SHORT TERM FUND (8 SCHEMES) ===');
  for (const code of groupBCodes) {
    const rec = dbRecords.find(r => r.schemeCode === code);
    const expected = 'CRISIL Short Duration Debt A-II Index';
    const inheritanceReason = rec.benchmark === 'CRISIL Ultra Short Duration Debt A-I Index' ? 'Inherited from sibling sheet [ULTRA] (DSP Ultra Short Term Fund)' : 'Unknown';
    console.log(`Code: ${code} | Name: ${rec.schemeName} | Plan: ${rec.planType} | Option: ${rec.optionType}`);
    console.log(`  Current DB: "${rec.benchmark}" | Official Target: "${expected}"`);
    console.log(`  Sheet: [SHORT] Cell: B130 | Cause: ${inheritanceReason}\n`);
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
