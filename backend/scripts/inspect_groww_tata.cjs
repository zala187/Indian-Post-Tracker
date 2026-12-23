const xlsx = require('xlsx');

console.log('=== Inspecting Groww 78_groww_monthly_portfolio_2024_09.xlsx ===');
const wbGroww = xlsx.readFile('backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
console.log('Groww Sheet names:', wbGroww.SheetNames);

const wsIB49 = wbGroww.Sheets['IB49'];
if (wsIB49) {
  const data = xlsx.utils.sheet_to_json(wsIB49, { header: 1 });
  console.log(`IB49 total rows: ${data.length}`);
  for (let i = 0; i < 15; i++) {
    if (data[i]) console.log(`Row ${i}:`, JSON.stringify(data[i].slice(0, 8)));
  }
}

console.log('\n=== Inspecting Tata 71_tata_all_schemes_2024_09.xlsx TCORPBF ===');
const wbTata = xlsx.readFile('backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');
const wsTata = wbTata.Sheets['TCORPBF'];
if (wsTata) {
  const data = xlsx.utils.sheet_to_json(wsTata, { header: 1 });
  console.log(`TCORPBF total rows: ${data.length}`);
  for (let i = 0; i < 15; i++) {
    if (data[i]) console.log(`Row ${i}:`, JSON.stringify(data[i].slice(0, 8)));
  }
}
