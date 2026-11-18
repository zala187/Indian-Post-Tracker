const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, 'ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const ws = wb.Sheets['BAF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Inspecting rows in sheet BAF...');

let currentSection = 'Header';
const sections = {};
let totalWeight = 0;
let validIsinCount = 0;
const holdings = [];

for (let i = 4; i < rows.length; i++) {
  const row = rows[i];
  if (!row || row.length === 0) continue;

  const col1 = String(row[1] || '').trim();
  const isin = String(row[2] || '').trim();
  const industry = String(row[4] || '').trim();
  const qty = row[5];
  const marketVal = row[6];
  const weight = row[7];

  // Check if section header
  if (col1 && (!isin || isin === '') && (!qty || qty === '') && isNaN(Number(qty))) {
    currentSection = col1;
    if (!sections[currentSection]) sections[currentSection] = { count: 0, weight: 0 };
    continue;
  }

  // Check if total or note
  if (col1.toLowerCase().includes('total') || col1.toLowerCase().includes('nav') || col1.toLowerCase().includes('net assets')) {
    console.log(`Summary row at ${i}:`, col1, marketVal, weight);
    continue;
  }

  // Check if holding
  if (isin && isin.length > 5) {
    const numWeight = (typeof weight === 'number') ? (weight < 1 ? weight * 100 : weight) : parseFloat(weight);
    if (!isNaN(numWeight)) {
      totalWeight += numWeight;
    }
    validIsinCount++;
    if (!sections[currentSection]) sections[currentSection] = { count: 0, weight: 0 };
    sections[currentSection].count++;
    sections[currentSection].weight += (isNaN(numWeight) ? 0 : numWeight);

    holdings.push({
      rowIdx: i,
      section: currentSection,
      name: col1,
      isin,
      industry,
      quantity: qty,
      marketValueLakhs: marketVal,
      weightPct: numWeight
    });
  }
}

console.log('\nSections detected and breakdown:');
for (const [s, data] of Object.entries(sections)) {
  console.log(`- "${s}": ${data.count} holdings | Weight: ${data.weight.toFixed(3)}%`);
}

console.log(`\nTotal Valid Holdings: ${holdings.length}`);
console.log(`Total Portfolio Weight Sum: ${totalWeight.toFixed(3)}%`);
console.log(`Valid ISINs Count: ${validIsinCount}`);

console.log('\nFirst 5 holdings:');
holdings.slice(0, 5).forEach(h => console.log(h));

console.log('\nSample debt/cash holdings:');
holdings.filter(h => !h.isin.startsWith('INE')).slice(0, 10).forEach(h => console.log(h));
