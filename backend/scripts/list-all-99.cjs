const fs = require('fs');
const path = require('path');

const json500 = require('../data/backups/task24_proposed_first_500.json');

const candidates99 = json500.schemes.filter(s => 
  ['sbi-mf', 'tata-mf', 'nippon-mf', 'baroda-bnp-paribas-mf'].includes(s.amcCode) &&
  s.portfolioStatus !== 'PORTFOLIO_VERIFIED'
);

const amcs = ['baroda-bnp-paribas-mf', 'sbi-mf', 'tata-mf', 'nippon-mf'];

for (const a of amcs) {
  const list = candidates99.filter(s => s.amcCode === a);
  console.log(`\n======================================================================`);
  console.log(`AMC: ${a} (${list.length} schemes)`);
  console.log(`======================================================================`);
  list.forEach((s, idx) => {
    console.log(`${(idx + 1).toString().padStart(2)}. AMFI: ${s.schemeCode.padEnd(8)} | Plan: ${s.planType.padEnd(8)} | Option: ${s.optionType.padEnd(8)} | Name: ${s.schemeName}`);
  });
}
