const fs = require('fs');
const path = require('path');
const xlsx = require('../node_modules/xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function inspectPpfas() {
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '122639' },
    include: {
      holdings: { include: { security: true }, orderBy: { id: 'asc' } },
      syncLogs: { orderBy: { id: 'desc' } }
    }
  });

  console.log('PPFAS Scheme Code:', fund.schemeCode);
  console.log('Scheme Name:', fund.schemeName);
  console.log('aumCrores in DB:', fund.aumCrores);
  console.log('Holdings count in DB:', fund.holdings.length);

  const mvalSumInr = fund.holdings.reduce((s, h) => s + Number(h.marketValueInInr), 0);
  console.log('Sum of holdings marketValueInInr (INR):', mvalSumInr);
  console.log('Sum of holdings marketValueInInr (Lakhs):', (mvalSumInr / 100000).toFixed(2));
  console.log('Sum of holdings marketValueInInr (Crores):', (mvalSumInr / 10000000).toFixed(2));

  // Check the Excel workbook
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
  console.log('\nChecking workbook:', wbPath);
  if (fs.existsSync(wbPath)) {
    const wb = xlsx.readFile(wbPath);
    console.log('Sheets:', wb.SheetNames);
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    console.log('First 5 rows:');
    for (let i = 0; i < 5; i++) console.log(`  Row ${i}:`, JSON.stringify(rows[i]));
    
    // Find grand total or AUM in sheet
    console.log('Rows containing AUM or Grand Total:');
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i] || [];
      const text = r.join(' ');
      if (text.toLowerCase().includes('grand total') || text.toLowerCase().includes('net asset') || text.toLowerCase().includes('aum')) {
        console.log(`  Row ${i}:`, JSON.stringify(r));
      }
    }
  }

  // Check sync logs for 122639
  console.log('\nSync Logs for 122639:');
  fund.syncLogs.forEach(l => {
    console.log(`  ID: ${l.id} | Type: ${l.syncType} | Source: ${l.source} | Records: ${l.recordsProcessed} | Date: ${l.completedAt}`);
  });

  await prisma.$disconnect();
}

inspectPpfas().catch(e => {
  console.error(e);
  process.exit(1);
});
