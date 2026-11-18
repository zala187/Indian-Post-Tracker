const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

// 1. Inspect Baroda Index sheet
const barodaWb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));
console.log('Baroda Sheet Names:', barodaWb.SheetNames.slice(0, 10));

if (barodaWb.SheetNames.includes('Index')) {
  const ws = barodaWb.Sheets['Index'];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log('\n--- Baroda Index Sheet (first 25 rows) ---');
  rows.slice(0, 25).forEach((r, idx) => {
    if (r.length > 0) console.log(`Row ${idx}: ${r.slice(0, 8).join(' | ')}`);
  });
}

// 2. Inspect Nippon NIMF workbook sheets
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
console.log('\nNippon NIMF Sheet count:', nimfWb.SheetNames.length);
console.log('Nippon NIMF First 10 Sheet Names:', nimfWb.SheetNames.slice(0, 10));

// Check if there is an Index or Summary or Scheme Details sheet in NIMF
nimfWb.SheetNames.forEach(s => {
  if (/index|summary|scheme|meta|detail/i.test(s)) {
    console.log('Found interesting sheet in NIMF:', s);
  }
});
