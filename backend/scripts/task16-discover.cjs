const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

// Read NAVAll.txt for lookup
const navAllContent = fs.readFileSync(path.join(baseDataDir, 'NAVAll.txt'), 'utf8');
const navMap = {};
navAllContent.split('\n').forEach(line => {
  if (line.includes(';')) {
    const parts = line.split(';');
    // Scheme Code;ISIN Div Payout/ ISIN Growth;ISIN Div Reinvestment;Scheme Name;Plan;Option;Net Asset Value;Date
    navMap[parts[0]?.trim()] = {
      code: parts[0]?.trim(),
      isin: parts[1]?.trim(),
      name: parts[3]?.trim(),
      plan: parts[4]?.trim(),
      option: parts[5]?.trim(),
      nav: parts[6]?.trim(),
      date: parts[7]?.trim()
    };
  }
});

function findInNavAll(query) {
  const matches = [];
  for (const code of Object.keys(navMap)) {
    const item = navMap[code];
    if (item.name.toLowerCase().includes(query.toLowerCase())) {
      matches.push(item);
    }
  }
  return matches;
}

async function inspectGrowwSheets() {
  console.log('\n--- GROWW WORKBOOK SHEETS ---');
  const filePath = path.join(baseDataDir, '78_groww_monthly_portfolio_2024_09.xlsx');
  const wb = xlsx.readFile(filePath);
  console.log(`Total sheets in Groww: ${wb.SheetNames.length}`);
  
  for (const sName of wb.SheetNames.slice(0, 15)) {
    const s = wb.Sheets[sName];
    const data = xlsx.utils.sheet_to_json(s, { header: 1 });
    const title = (data[0] || []).filter(Boolean).join(' | ');
    const date = (data[1] || []).filter(Boolean).join(' | ');
    console.log(`[${sName}] (${data.length} rows): ${title} --- ${date}`);
  }
}

async function inspectBarodaSheets() {
  console.log('\n--- BARODA BNP PARIBAS WORKBOOK SHEETS ---');
  const filePath = path.join(baseDataDir, '69_baroda_bnpparibas_2024_09.xls');
  const wb = xlsx.readFile(filePath);
  console.log(`Total sheets in Baroda: ${wb.SheetNames.length}`);
  
  // Sheet Index
  const idxSheet = wb.Sheets['Index'];
  if (idxSheet) {
    const idxData = xlsx.utils.sheet_to_json(idxSheet, { header: 1 });
    for (const r of idxData.slice(1, 25)) {
      console.log(`Index: ${r.filter(Boolean).join(' | ')}`);
    }
  }
}

async function inspectNipponSheets() {
  console.log('\n--- NIPPON WORKBOOK SHEETS ---');
  const filePath = path.join(baseDataDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  const wb = xlsx.readFile(filePath);
  
  // Check sheets: LE, SE, GS, TS, QP, NE, SH, NF
  const checkSheets = ['LE', 'SE', 'GS', 'TS', 'QP', 'NE', 'SH', 'NF'];
  for (const sName of checkSheets) {
    const s = wb.Sheets[sName];
    const data = xlsx.utils.sheet_to_json(s, { header: 1 });
    const title = (data[0] || []).filter(Boolean).join(' | ');
    const date = (data[1] || []).filter(Boolean).join(' | ');
    console.log(`[${sName}] (${data.length} rows): ${title} --- ${date}`);
  }
}

async function main() {
  await inspectGrowwSheets();
  await inspectBarodaSheets();
  await inspectNipponSheets();
}

main().catch(console.error).finally(() => prisma.$disconnect());
