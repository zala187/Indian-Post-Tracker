const path = require('path');
const xlsx = require('xlsx');

const file = path.resolve(__dirname, '../data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx');
const wb = xlsx.readFile(file);
console.log('SBI Sheet count:', wb.SheetNames.length);
console.log('SBI Sheet names:', wb.SheetNames.slice(0, 15));

// Check if any sheet has TER or Expense or Bluechip
wb.SheetNames.forEach(s => {
  if (/ter|expense|bluechip|large/i.test(s)) {
    console.log('Matching sheet:', s);
  }
});
