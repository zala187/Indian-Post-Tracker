const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const dir = path.resolve(__dirname, '../data/verified-disclosures');

const additional15 = [
  // SBI: 1 scheme
  { code: '119835', amc: 'sbi-mf', file: '6_sbi_all_schemes_2024_09.xlsx', sheet: 'SCF' },
  // Nippon India: 11 schemes
  { code: '118632', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'EA' },
  { code: '100878', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SH' },
  { code: '100868', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'NE' },
  { code: '100888', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'BA' },
  { code: '100890', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'PA' },
  { code: '100880', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'LC' },
  { code: '100896', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'FA' },
  { code: '100862', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'ST' },
  { code: '100866', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'CP' },
  { code: '100874', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'FR' },
  { code: '100894', amc: 'nippon-mf', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'ON' },
  // Baroda BNP Paribas: 5 schemes
  { code: '150260', amc: 'baroda-bnp-paribas-mf', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME19' },
  { code: '150258', amc: 'baroda-bnp-paribas-mf', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME19' },
  { code: '150272', amc: 'baroda-bnp-paribas-mf', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME18' },
  { code: '150282', amc: 'baroda-bnp-paribas-mf', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME32' },
  { code: '150284', amc: 'baroda-bnp-paribas-mf', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME33' },
];

async function main() {
  console.log(`Checking 15 additional schemes...`);
  const workbooks = {};
  for (const s of additional15) {
    if (!workbooks[s.file]) {
      workbooks[s.file] = xlsx.readFile(path.join(dir, s.file));
    }
    const wb = workbooks[s.file];
    const ws = wb.Sheets[s.sheet];
    const f = await prisma.mutualFund.findUnique({ where: { schemeCode: s.code }, include: { amc: true } });
    console.log(`AMFI: ${s.code.padEnd(8)} | AMC: ${f?.amc?.code.padEnd(22)} | Sheet: ${s.sheet.padEnd(8)} (Exists: ${!!ws}) | Plan: ${f?.planType.padEnd(8)} | Status: ${f?.portfolioStatus.padEnd(22)} | Name: ${f?.schemeName}`);
  }
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
