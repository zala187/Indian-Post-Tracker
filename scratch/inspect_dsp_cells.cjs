const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const wbPath = path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx');
const wb = xlsx.readFile(wbPath);

console.log('Worksheet count:', wb.SheetNames.length);
console.log('Sheet Names:', wb.SheetNames);

for (const name of wb.SheetNames.slice(0, 10)) {
  const ws = wb.Sheets[name];
  console.log(`\n--- Sheet: ${name} ---`);
  console.log('A1:', ws['A1'] ? ws['A1'].v : undefined);
  console.log('B1:', ws['B1'] ? ws['B1'].v : undefined);
  console.log('C1:', ws['C1'] ? ws['C1'].v : undefined);
  console.log('A2:', ws['A2'] ? ws['A2'].v : undefined);
  console.log('B2:', ws['B2'] ? ws['B2'].v : undefined);
  console.log('A3:', ws['A3'] ? ws['A3'].v : undefined);
  console.log('B3:', ws['B3'] ? ws['B3'].v : undefined);
}
