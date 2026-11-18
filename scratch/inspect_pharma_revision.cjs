const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

// 1. Sept 2024 workbook
const wb2024 = xlsx.readFile(path.resolve('backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx'));
const ws2024 = wb2024.Sheets['Tata Scheme Risk o Meter'];
console.log('2024 Row 25:');
console.log('B25 (Scheme):', ws2024['B25'] ? ws2024['B25'].v : null);
console.log('D25:', ws2024['D25'] ? ws2024['D25'].v : null);
console.log('F25 (Benchmark):', ws2024['F25'] ? ws2024['F25'].v : null);

// 2. Oct 2026 workbook
const wb2026 = xlsx.readFile(path.resolve('backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx'));
const ws2026 = wb2026.Sheets['Tata Scheme Risk-o-Meter'];
console.log('\n2026 Row 30:');
console.log('A30 (Sr No):', ws2026['A30'] ? ws2026['A30'].v : null);
console.log('B30 (Scheme):', ws2026['B30'] ? ws2026['B30'].v : null);
console.log('D30 (Benchmark):', ws2026['D30'] ? ws2026['D30'].v : null);
