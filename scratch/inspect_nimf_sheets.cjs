const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const nimfPath = path.resolve('backend/data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
const wb = xlsx.readFile(nimfPath);
console.log('Sheets in NIMF file (' + wb.SheetNames.length + '):', wb.SheetNames.slice(0, 10));
