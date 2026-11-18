const path = require('path');
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));

const sbiFile = path.resolve(__dirname, '../data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx');
const tataFile = path.resolve(__dirname, '../data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');

console.log('--- Inspecting SBI file ---');
const wbSbi = xlsx.readFile(sbiFile);
console.log('SBI Sheet names sample:', wbSbi.SheetNames.slice(0, 10));
for (const sName of ['SMEEF', 'SBLUECHIP', 'SLF']) {
  if (wbSbi.Sheets[sName]) {
    const rows = xlsx.utils.sheet_to_json(wbSbi.Sheets[sName], { header: 1 });
    console.log(`Sheet ${sName}:`);
    for (let r = 0; r < 8; r++) {
      if (rows[r] && rows[r].length > 0) {
        console.log(`  R${r}:`, rows[r].filter(c => c !== null && c !== undefined && c !== ''));
      }
    }
  }
}

console.log('\n--- Inspecting Tata file ---');
const wbTata = xlsx.readFile(tataFile);
console.log('Tata Sheet names sample:', wbTata.SheetNames.slice(0, 10));
for (const sName of wbTata.SheetNames.slice(2, 6)) {
  const rows = xlsx.utils.sheet_to_json(wbTata.Sheets[sName], { header: 1 });
  console.log(`Sheet ${sName}:`);
  for (let r = 0; r < 8; r++) {
    if (rows[r] && rows[r].length > 0) {
      console.log(`  R${r}:`, rows[r].filter(c => c !== null && c !== undefined && c !== ''));
    }
  }
}
