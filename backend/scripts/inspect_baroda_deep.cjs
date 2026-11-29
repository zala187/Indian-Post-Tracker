const xlsx = require('xlsx');

// 1. Inspect Baroda Children's Fund (T0ME41)
console.log('=== 1. BARODA CHILDREN FUND (T0ME41) ===');
const barodaWb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const barodaWs = barodaWb.Sheets['T0ME41'];
const barodaRows = xlsx.utils.sheet_to_json(barodaWs, { header: 1 });
console.log('Header Row 0:', barodaRows[0]);
console.log('Date Row 2:', barodaRows[2]);
console.log('Col Names Row 3:', barodaRows[3]);
for (let r = 4; r < barodaRows.length; r++) {
  const row = barodaRows[r];
  if (!row || row.length === 0) continue;
  const col0 = String(row[0] || '').trim();
  const col1 = String(row[1] || '').trim();
  if (col0.includes('TOTAL') || col0.includes('Total') || col1.includes('Total') || col0.includes('Receivables') || col0.includes('TREPS')) {
    console.log(`  Row ${r}:`, row.filter(x => x !== undefined && x !== null));
  }
}

// 2. Inspect Baroda FoF 1 (T0ME43)
console.log('\n=== 2. BARODA INCOME PLUS ARBITRAGE FOF (T0ME43) ===');
const bWs43 = barodaWb.Sheets['T0ME43'];
const bRows43 = xlsx.utils.sheet_to_json(bWs43, { header: 1 });
for (let r = 0; r < bRows43.length; r++) {
  const row = bRows43[r];
  if (row && row.some(c => c !== undefined && c !== null)) {
    console.log(`  Row ${r}:`, row.filter(x => x !== undefined && x !== null));
  }
}

// 3. Inspect Baroda FoF 2 (T0ME44)
console.log('\n=== 3. BARODA MULTI ASSET ACTIVE FOF (T0ME44) ===');
const bWs44 = barodaWb.Sheets['T0ME44'];
const bRows44 = xlsx.utils.sheet_to_json(bWs44, { header: 1 });
for (let r = 0; r < bRows44.length; r++) {
  const row = bRows44[r];
  if (row && row.some(c => c !== undefined && c !== null)) {
    console.log(`  Row ${r}:`, row.filter(x => x !== undefined && x !== null));
  }
}
