const xlsx = require('xlsx');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const dir = path.resolve(__dirname, '../data/verified-disclosures');

async function inspectWorkbook(fileName, amcCode) {
  const filePath = path.join(dir, fileName);
  const wb = xlsx.readFile(filePath);
  console.log(`\n======================================================`);
  console.log(`ANALYZING WORKBOOK: ${fileName} (${wb.SheetNames.length} sheets)`);
  console.log(`======================================================`);

  let validCount = 0;
  let matches = [];

  for (const sheetName of wb.SheetNames) {
    if (sheetName.toLowerCase() === 'index' || sheetName.toLowerCase().includes('dividend')) continue;

    const sheet = wb.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: true });
    if (!rows || rows.length < 5) continue;

    // Search header rows for scheme name and date
    let schemeName = null;
    let dateStr = null;
    let aumCr = null;
    let isSeptember2026 = false;

    // Scan first 10 rows
    for (let r = 0; r < Math.min(rows.length, 10); r++) {
      const row = rows[r];
      if (!row) continue;
      for (const cell of row) {
        if (!cell) continue;
        const s = String(cell).trim();
        if (s.toLowerCase().includes('portfolio statement as on') || s.toLowerCase().includes('portfolio as on')) {
          dateStr = s;
          if (s.includes('September 30, 2026') || s.includes('30-SEP-2026') || s.includes('September 30,2026') || s.includes('30-Sep-2026')) {
            isSeptember2026 = true;
          }
        }
        if (!schemeName && (s.includes('Fund') || s.includes('Scheme') || s.includes('ETF')) && !s.toLowerCase().includes('portfolio') && !s.toLowerCase().includes('monthly') && s.length > 5) {
          schemeName = s.split('(')[0].trim();
        }
      }
    }

    // Scan bottom 15 rows for Grand Total / AUM
    for (let r = Math.max(0, rows.length - 15); r < rows.length; r++) {
      const row = rows[r];
      if (!row) continue;
      const rowStr = JSON.stringify(row);
      if (rowStr.includes('GRAND TOTAL') || rowStr.includes('Grand Total') || rowStr.includes('Total Net Assets') || rowStr.includes('TOTAL')) {
        for (const cell of row) {
          const val = parseFloat(cell);
          if (!isNaN(val) && val > 10 && val !== 100 && val !== 1) {
            aumCr = val > 10000 ? val / 100 : val; // Convert Lakhs to Cr if > 10,000
            break;
          }
        }
      }
    }

    if (isSeptember2026) {
      validCount++;
      matches.push({
        sheetName,
        schemeName,
        dateStr,
        aumCr,
        totalRows: rows.length
      });
    }
  }

  console.log(`Found ${validCount} sheets with valid September 30, 2026 disclosures in ${fileName}`);
  console.log(`Sample of first 10 valid sheets:`);
  for (const m of matches.slice(0, 10)) {
    console.log(`- Sheet: ${m.sheetName.padEnd(8)} | Scheme: "${m.schemeName}" | AUM: ₹${m.aumCr ? m.aumCr.toFixed(2) : 'N/A'} Cr | Rows: ${m.totalRows}`);
  }
  return matches;
}

async function main() {
  const nipponMatches = await inspectWorkbook('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', 'nippon-mf');
  const barodaMatches = await inspectWorkbook('69_baroda_bnpparibas_2024_09.xls', 'baroda-bnp-paribas-mf');
  const growwMatches = await inspectWorkbook('78_groww_monthly_portfolio_2024_09.xlsx', 'groww-mf');
  const monarchMatches = await inspectWorkbook('93_monarch_overnight_2024_09.xls', 'monarch-mf');

  console.log(`\n======================================================`);
  console.log(`TOTAL DISCOVERED SEPTEMBER 2026 SHEETS ON DISK:`);
  console.log(`- Nippon (NIMF):   ${nipponMatches.length} valid sheets`);
  console.log(`- Baroda (69):     ${barodaMatches.length} valid sheets`);
  console.log(`- Groww (78):      ${growwMatches.length} valid sheets`);
  console.log(`- Monarch (93):    ${monarchMatches.length} valid sheets`);
  console.log(`- TOTAL:           ${nipponMatches.length + barodaMatches.length + growwMatches.length + monarchMatches.length} sheets`);
  console.log(`======================================================`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
