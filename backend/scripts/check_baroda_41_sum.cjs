const xlsx = require('xlsx');

const barodaWb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const ws41 = barodaWb.Sheets['T0ME41'];
const rows41 = xlsx.utils.sheet_to_json(ws41, { header: 1 });

let sumVal = 0;
let sumPct = 0;
for (let r = 6; r <= 66; r++) {
  const row = rows41[r];
  if (!row || !row[2]) continue;
  sumVal += parseFloat(row[5]);
  sumPct += parseFloat(row[6]);
}
console.log('Equities sumVal:', sumVal, 'sumPct:', sumPct);
console.log('Row 73 (G-Sec): val =', rows41[73][5], 'pct =', rows41[73][6]);
console.log('Row 79 (TREPS): val =', rows41[79][5], 'pct =', rows41[79][6]);
console.log('Row 84 (NCA): val =', rows41[84][1], 'pct =', rows41[84][2]);

const grandVal = sumVal + parseFloat(rows41[73][5]) + parseFloat(rows41[79][5]) + parseFloat(rows41[84][1]);
const grandPct = sumPct + parseFloat(rows41[73][6]) + parseFloat(rows41[79][6]) + parseFloat(rows41[84][2]);

console.log('Grand total val:', grandVal, 'Grand total pct:', grandPct);
