const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx');
const ws = wb.Sheets['SFEF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

for (let r = 10; r <= 33; r++) {
  const row = rows[r];
  if (!row || !row[2]) continue;
  console.log(`Row ${r}: Name: ${row[2]} | Col 5: ${row[5]} | Col 6: ${row[6]} | Col 7: ${row[7]}`);
}
console.log('Row 37 (CCD):', rows[37][2], 'Col 5:', rows[37][5], 'Col 6:', rows[37][6], 'Col 7:', rows[37][7]);
console.log('Row 41 (Foreign):', rows[41][2], 'Col 5:', rows[41][5], 'Col 6:', rows[41][6], 'Col 7:', rows[41][7]);
console.log('Row 42 (Foreign):', rows[42][2], 'Col 5:', rows[42][5], 'Col 6:', rows[42][6], 'Col 7:', rows[42][7]);
console.log('Row 67 (T-Bill):', rows[67][1], 'Col 4:', rows[67][4], 'Col 5:', rows[67][5], 'Col 6:', rows[67][6]);
console.log('Row 84 (TREPS):', rows[84][2], 'Col 5:', rows[84][5], 'Col 6:', rows[84][6], 'Col 7:', rows[84][7]);
console.log('Row 88 (Margin):', rows[88][2], 'Col 5:', rows[88][5], 'Col 6:', rows[88][6], 'Col 7:', rows[88][7]);
console.log('Row 89 (NCA):', rows[89][2], 'Col 5:', rows[89][5], 'Col 6:', rows[89][6], 'Col 7:', rows[89][7]);
