const fs = require('fs');

const positions = JSON.parse(fs.readFileSync('task24c1e_final_handover/position_level_extraction_217.json', 'utf8'));
const cash = positions.filter(p => p.assignedCategory === 'CASH_AND_EQUIVALENTS');
console.log('Cash count:', cash.length);
let sumMv = 0;
cash.forEach(c => {
  sumMv += c.marketValueLakhs;
  console.log(`Row ${c.excelRow}: "${c.instrumentDescription}" | MV: ${c.marketValueLakhs} | Weight: ${c.disclosedWeight}`);
});
console.log('Total Cash & Equivalents MV sum:', sumMv);

// Now let's calculate what 247,949.03 could be:
const totalCash = sumMv; // 270956.63398879
console.log('totalCash:', totalCash);
console.log('totalCash minus 20403.74 (Cash Margin Derivatives):', totalCash - 20403.74);
console.log('totalCash minus Row 267 (-10157.57):', totalCash - (-10157.570407610052));
console.log('Row 262 (TREPS) + Row 252 (Reverse Repo) - Row 267 abs:', 210710.75 + 49999.71 - 10157.57);
console.log('270956.63398879 - 247949.03:', 270956.63398879 - 247949.03);
