const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { parseHoldingsFromSheet } = require('./task24e-proposed-import-script.cjs');
const xlsx = require('xlsx');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const manifest = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../data/backups/task24d_import_manifest.json'))).manifest;
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

async function main() {
  const fund = await prisma.mutualFund.findUnique({ where: { id: 4966 } });
  console.log('Fund 4966:', fund);

  // Find which scheme in manifest has fund 4966
  const schemeMeta = manifest.find(s => s.amfiCode === fund.schemeCode);
  console.log('Scheme Meta:', schemeMeta);

  // Parse holdings for this sheet
  const wbFile = path.join(disclosuresDir, schemeMeta.workbook);
  const wb = xlsx.readFile(wbFile);
  const ws = wb.Sheets[schemeMeta.sheet];

  const holdings = parseHoldingsFromSheet(ws, schemeMeta.amcCode);
  console.log(`Parsed ${holdings.length} holdings for sheet ${schemeMeta.sheet}`);

  // Count ISINs in this sheet
  const isinCounts = {};
  for (const h of holdings) {
    isinCounts[h.isin] = (isinCounts[h.isin] || 0) + 1;
  }

  const duplicates = Object.entries(isinCounts).filter(([isin, count]) => count > 1);
  console.log('Duplicate ISINs within this sheet:', duplicates);

  for (const [isin] of duplicates) {
    const dupRows = holdings.filter(h => h.isin === isin);
    console.log(`Duplicate ISIN ${isin} rows:`, dupRows);
  }

  await prisma.$disconnect();
}

main().catch(console.error);
