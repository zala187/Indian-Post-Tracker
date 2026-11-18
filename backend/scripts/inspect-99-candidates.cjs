const fs = require('fs');
const path = require('path');

const json500 = require('../data/backups/task24_proposed_first_500.json');

const candidates99 = json500.schemes.filter(s => 
  ['sbi-mf', 'tata-mf', 'nippon-mf', 'baroda-bnp-paribas-mf'].includes(s.amcCode) &&
  s.portfolioStatus !== 'PORTFOLIO_VERIFIED'
);

console.log(`Total 99 candidates count: ${candidates99.length}`);
const byAmc = {};
candidates99.forEach(s => {
  byAmc[s.amcCode] = (byAmc[s.amcCode] || 0) + 1;
});
console.log('Breakdown by AMC:', byAmc);

console.log('\nSample candidates:');
candidates99.slice(0, 10).forEach((s, idx) => {
  console.log(`${idx + 1}. AMFI: ${s.schemeCode} | ${s.amcCode} | ${s.planType} | ${s.optionType} | ${s.schemeName}`);
});
