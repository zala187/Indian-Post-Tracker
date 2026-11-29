const xlsx = require('xlsx');
const path = require('path');

const dir = path.join(__dirname, '../data/verified-disclosures');

console.log('=== INSPECTING GROWW IB49 & IB67 ===');
const growwWb = xlsx.readFile(path.join(dir, '78_groww_monthly_portfolio_2024_09.xlsx'));
for (const s of ['IB49', 'IB67']) {
  const ws = growwWb.Sheets[s];
  console.log(`\nSheet ${s}:`);
  for (let r = 1; r <= 15; r++) {
    const row = [];
    for (let c = 0; c < 8; c++) {
      const cell = ws[xlsx.utils.encode_cell({r: r-1, c})];
      if (cell && cell.v !== undefined) row.push(cell.v);
    }
    if (row.length) console.log(`  Row ${r}:`, row.slice(0, 5).join(' | '));
  }
}

console.log('\n=== INSPECTING TATA TCORPBF ===');
const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
const tataWs = tataWb.Sheets['TCORPBF'];
console.log('Sheet TCORPBF:');
for (let r = 1; r <= 15; r++) {
  const row = [];
  for (let c = 0; c < 8; c++) {
    const cell = tataWs[xlsx.utils.encode_cell({r: r-1, c})];
    if (cell && cell.v !== undefined) row.push(cell.v);
  }
  if (row.length) console.log(`  Row ${r}:`, row.slice(0, 5).join(' | '));
}
