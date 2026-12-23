const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/49_zerodha_nifty50etf_2026_10.xlsx');
const ws = wb.Sheets['ZEN50'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

for (let i = 0; i < data.length; i++) {
  const row = data[i];
  if (row && row.some(cell => cell !== null && cell !== undefined && cell !== '')) {
    const txt = row.filter(x => x !== null && x !== undefined).join(' | ');
    if (i < 20 || i > 45 || txt.includes('Total') || txt.includes('Net') || txt.includes('TREPS') || txt.includes('Cash') || txt.includes('Grand')) {
      console.log(`Row ${i}: ${txt}`);
    }
  }
}
