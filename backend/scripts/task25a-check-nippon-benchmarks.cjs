const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));

// Let's inspect the sheets for Nippon
const nipponFunds = [
  { id: 8, amfi: 118668, name: 'Growth Fund', sheet: 'GF' },
  { id: 1643, amfi: 118692, name: 'Vision Fund', sheet: 'GS' },
  { id: 1735, amfi: 118678, name: 'Low Duration', sheet: 'LD' },
  { id: 1835, amfi: 118632, name: 'Small Cap', sheet: 'SC' },
  { id: 2487, amfi: 152033, name: 'Flexi Cap', sheet: 'FC' },
  { id: 2812, amfi: 118778, name: 'Multi Cap', sheet: 'EO' },
  { id: 2889, amfi: 118784, name: 'Large Cap', sheet: 'LC' },
  { id: 3324, amfi: 118650, name: 'Liquid', sheet: 'LF' },
  { id: 3397, amfi: 118589, name: 'Corporate Bond', sheet: 'IP' },
  { id: 3404, amfi: 118759, name: 'Money Market', sheet: 'MM' },
  { id: 3410, amfi: 118763, name: 'Short Term', sheet: 'ST' },
  { id: 3639, amfi: 118724, name: 'Arbitrage', sheet: 'AB' },
  { id: 3649, amfi: 153693, name: 'Multi Asset', sheet: 'MA' }
];

nipponFunds.forEach(nf => {
  // Check if sheet exists
  if (!nimfWb.Sheets[nf.sheet]) {
    console.log(`Sheet ${nf.sheet} not found!`);
    return;
  }
  const ws = nimfWb.Sheets[nf.sheet];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  let bmk = 'NOT FOUND';
  for (let i = rows.length - 1; i >= 0; i--) {
    const line = (rows[i] || []).join(' ');
    const m = line.match(/BENCHMARK NAME\s*-\s*([^|\n\r]+)/i);
    if (m) {
      bmk = m[1].trim();
      break;
    }
  }
  console.log(`Nippon ${nf.id} (${nf.sheet} - ${nf.name}): Benchmark = "${bmk}"`);
});
