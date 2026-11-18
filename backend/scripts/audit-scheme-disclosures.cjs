const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== AUDITING SCHEME-LEVEL DISCLOSURES IN LOCAL WORKBOOKS ===\n');

  // Let's inspect sheets in the major statutory workbooks on disk
  const filesDir = path.join(__dirname, '..', 'data', 'verified-disclosures');
  const files = fs.readdirSync(filesDir).filter(f => f.endsWith('.xls') || f.endsWith('.xlsx'));

  console.log('Workbooks found in verified-disclosures:');
  const workbookSheets = {};
  for (const f of files) {
    try {
      const wb = xlsx.readFile(path.join(filesDir, f), { bookSheets: true });
      workbookSheets[f] = wb.SheetNames;
      console.log(`  ${f}: ${wb.SheetNames.length} sheets`);
    } catch (e) {
      console.log(`  ${f}: error reading (${e.message})`);
    }
  }

  // Let's inspect which AMCs have actual workbooks on disk:
  // - Nippon: NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls (39 sheets)
  // - Baroda: 69_baroda_bnpparibas_2024_09.xls (33 sheets)
  // - SBI: 6_sbi_all_schemes_2024_09.xlsx (61 sheets)
  // - Tata: 71_tata_all_schemes_2024_09.xlsx (74 sheets)
  // - Groww: 78_groww_monthly_portfolio_2024_09.xlsx (6 sheets)
  // - PPFAS: 4 individual workbooks
  // - HDFC: 2 individual workbooks (Mid Cap, Large Cap)
  // - Motilal: 2 individual workbooks
  // - Capitalmind: 1 individual workbook
  // - ICICI: 1 individual workbook
  // - Monarch: 1 individual workbook

  // How many schemes in mutual_funds belong to these AMCs vs all other AMCs?
  const allFunds = await prisma.mutualFund.findMany({
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      amcId: true,
      portfolioStatus: true,
      amc: { select: { code: true, name: true } }
    }
  });

  const fundsByAmc = {};
  for (const f of allFunds) {
    const code = f.amc?.code || 'unknown';
    fundsByAmc[code] = (fundsByAmc[code] || 0) + 1;
  }

  console.log('\nFunds count by AMC for AMCs with local statutory workbooks:');
  const amcsWithWorkbooks = [
    'ppfas-mf', 'hdfc-mf', 'sbi-mf', 'nippon-mf', 'baroda-bnp-paribas-mf',
    'groww-mf', 'tata-mf', 'motilal-oswal-mf', 'capitalmind-mf', 'icici-prudential-mf', 'monarch-mf'
  ];

  let sumFundsInAmcsWithWorkbooks = 0;
  for (const amc of amcsWithWorkbooks) {
    console.log(`  ${amc}: ${fundsByAmc[amc] || 0} schemes in master`);
    sumFundsInAmcsWithWorkbooks += (fundsByAmc[amc] || 0);
  }
  console.log(`Total schemes under AMCs with local statutory workbooks: ${sumFundsInAmcsWithWorkbooks}`);

  await prisma.$disconnect();
}

main().catch(console.error);
