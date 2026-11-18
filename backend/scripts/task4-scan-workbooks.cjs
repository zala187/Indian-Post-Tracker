const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

async function main() {
  console.log('=== TASK 4: SCANNING DISCLOSURE WORKBOOKS FOR CANDIDATE SCHEMES ===\n');

  // Load existing 30 verified scheme codes in DB
  const verifiedHoldings = await prisma.fundHolding.groupBy({
    by: ['mutualFundId']
  });
  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { id: { in: verifiedHoldings.map(h => h.mutualFundId) } },
    select: { id: true, schemeCode: true, schemeName: true }
  });
  const verifiedSchemeCodes = new Set(verifiedFunds.map(f => f.schemeCode));
  console.log('Currently verified schemes in DB:', verifiedSchemeCodes.size);

  const files = fs.readdirSync(disclosuresDir).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'));
  
  for (const file of files) {
    const filePath = path.join(disclosuresDir, file);
    try {
      const wb = xlsx.readFile(filePath);
      console.log(`\n======================================================`);
      console.log(`FILE: ${file} (Sheets: ${wb.SheetNames.length})`);
      console.log(`======================================================`);

      for (const sheetName of wb.SheetNames.slice(0, 10)) { // look at first 10 sheets
        const sheet = wb.Sheets[sheetName];
        if (!sheet) continue;
        const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
        if (data.length < 5) continue;

        // Search for scheme name and AMFI code in first 40 rows
        let potentialScheme = null;
        let reportingDate = null;
        for (let r = 0; r < Math.min(40, data.length); r++) {
          const rowStr = JSON.stringify(data[r] || '');
          if (/september\s+30,\s*2026/i.test(rowStr) || /30-sep-26/i.test(rowStr) || /30\/09\/2026/i.test(rowStr)) {
            reportingDate = rowStr.match(/(september\s+30,\s*2026|30-sep-26|30\/09\/2026)/i)?.[0];
          }
          // Check for AMFI code pattern (6 digits starting with 1)
          for (const cell of (data[r] || [])) {
            if (cell && (typeof cell === 'number' || typeof cell === 'string')) {
              const str = String(cell).trim();
              if (/^1\d{5}$/.test(str)) {
                potentialScheme = str;
              }
            }
          }
        }

        // Print header summary
        const row1to3 = data.slice(0, 5).map(r => (r || []).filter(c => c).join(' | ')).filter(s => s.length > 0);
        console.log(`  [Sheet: ${sheetName}] Rows: ${data.length} | Code found: ${potentialScheme || 'None'} | Date: ${reportingDate || 'Unknown'}`);
        if (row1to3.length > 0) {
          console.log(`    Header: ${row1to3[0].substring(0, 80)}`);
        }
      }
    } catch (err) {
      console.log(`Error reading ${file}:`, err.message);
    }
  }

  await prisma.$disconnect();
}

main().catch(console.error);
