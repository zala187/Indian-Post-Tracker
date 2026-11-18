const fs = require('fs');
const xlsx = require('xlsx');

console.log('======================================================================');
console.log('TASK 23C-OPTION-MAPPING: FORENSIC VERIFICATION SCRIPT');
console.log('======================================================================\n');

// 1. Workbook Sheet [YR54]
const wb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const ws = wb.Sheets['YR54'];

console.log('--- 1. WORKBOOK SHEET [YR54] ROWS 101 TO 106 ---');
for (let r = 101; r <= 106; r++) {
  const cellB = ws[`B${r}`] ? ws[`B${r}`].v : '';
  const cellD = ws[`D${r}`] ? ws[`D${r}`].v : '';
  const cellE = ws[`E${r}`] ? ws[`E${r}`].v : '';
  console.log(`Row ${r}: B="${cellB}" | D (Aug 31, 2026)="${cellD}" | E (Sep 30, 2026)="${cellE}"`);
}

// 2. NAVAll.txt (AMFI Master)
console.log('\n--- 2. AMFI MASTER (NAVAll.txt) ---');
const navAllLines = fs.readFileSync('backend/data/verified-disclosures/NAVAll.txt', 'utf8').split('\n');
const targetCodes = ['148471', '148472', '148474', '148475'];
const amfiMaster = {};

navAllLines.forEach((line, idx) => {
  const parts = line.trim().split(';');
  if (parts.length >= 6 && targetCodes.includes(parts[0])) {
    amfiMaster[parts[0]] = {
      lineNo: idx + 1,
      schemeCode: parts[0],
      isinGrowth: parts[1],
      isinReinvest: parts[2],
      schemeName: parts[3],
      planType: parts[4],
      optionType: parts[5],
      nav: parts[6],
      navDate: parts[7]
    };
    console.log(`Line ${idx + 1}: Code=${parts[0]} | ISIN=${parts[1]} | Name="${parts[3]}" | Plan="${parts[4]}" | Option="${parts[5]}" | NAV=${parts[6]} | Date=${parts[7]}`);
  }
});

// 3. Database pre-backup (task23_pre_backup.json)
console.log('\n--- 3. DATABASE RECORDS (task23_pre_backup.json) ---');
const backup = JSON.parse(fs.readFileSync('backend/data/backups/task23_pre_backup.json', 'utf8'));
const dbFunds = backup.affectedFunds.filter(f => targetCodes.includes(f.schemeCode));
dbFunds.sort((a,b) => a.schemeCode.localeCompare(b.schemeCode));

dbFunds.forEach(f => {
  console.log(`Code=${f.schemeCode} | ISIN=${f.isin} | Plan=${f.planType} | Option=${f.optionType} | latestNav=${f.latestNav} | navDate=${f.navDate} | AUM=${f.aumCrores}`);
});
