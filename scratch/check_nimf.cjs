const path = require('path');
const fs = require('fs');

const nimfPath = path.resolve('backend/data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
console.log('NIMF file exists:', fs.existsSync(nimfPath));
if (fs.existsSync(nimfPath)) {
  const stat = fs.statSync(nimfPath);
  console.log('NIMF file size:', stat.size);
}
