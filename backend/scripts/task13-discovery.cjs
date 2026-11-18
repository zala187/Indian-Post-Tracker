const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

function getSha256(filePath) {
  const buffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

async function main() {
  console.log('=== TASK 13: DISCOVERY OF CANDIDATES ===\n');

  // 1. Current Verified Schemes in DB
  const verified = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { schemeCode: true, schemeName: true, isin: true },
    orderBy: { schemeCode: 'asc' }
  });
  console.log(`Currently verified schemes in DB (${verified.length}):`);
  const verifiedCodes = new Set(verified.map(v => v.schemeCode));
  for (const v of verified) {
    console.log(`  - ${v.schemeCode}: ${v.schemeName} (${v.isin})`);
  }

  // 2. Inspect NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls
  const nimfPath = path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  console.log(`\nInspecting NIMF workbook: ${nimfPath}`);
  console.log(`SHA-256: ${getSha256(nimfPath)}`);
  
  const nimfWb = xlsx.readFile(nimfPath, { cellDates: true });
  console.log(`Total sheets in NIMF workbook: ${nimfWb.SheetNames.length}`);

  // Let's list all sheet names in NIMF workbook
  console.log(`\nAll Sheet Names in NIMF (${nimfWb.SheetNames.length}):`);
  console.log(nimfWb.SheetNames.join(', '));

  // Let's inspect the headers / titles in each sheet to map them to fund names
  console.log('\nAnalyzing sheets in NIMF:');
  const nimfSchemes = [];
  for (const sheetName of nimfWb.SheetNames) {
    const sheet = nimfWb.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    // look for fund name in first 10 rows
    let title = '';
    for (let r = 0; r < Math.min(10, data.length); r++) {
      const row = data[r] || [];
      const text = row.map(c => String(c || '').trim()).filter(Boolean).join(' | ');
      if (text.toLowerCase().includes('nippon india') || text.toLowerCase().includes('fund') || text.toLowerCase().includes('scheme')) {
        title = text;
        break;
      }
    }
    nimfSchemes.push({ sheetName, title, rowCount: data.length });
  }

  for (const s of nimfSchemes.slice(0, 30)) {
    console.log(`[${s.sheetName}] (${s.rowCount} rows): ${s.title}`);
  }

  // Let's also check other candidate files in verified-disclosures
  const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');
  const files = fs.readdirSync(disclosuresDir).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'));
  console.log('\nAll workbook files:');
  for (const f of files) {
    const fPath = path.join(disclosuresDir, f);
    const stat = fs.statSync(fPath);
    console.log(`  - ${f} (${(stat.size / 1024).toFixed(1)} KB, SHA: ${getSha256(fPath).substring(0, 12)}...)`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
