const fs = require('fs');
const path = require('path');

const dir1 = path.resolve('backend/data/verified-disclosures');
const dir2 = path.resolve('backend/data/evidence-closure-task25g');

console.log('--- FILES IN VERIFIED DISCLOSURES ---');
fs.readdirSync(dir1).forEach(f => console.log('  ', f));

console.log('\n--- FILES IN EVIDENCE CLOSURE TASK25G ---');
fs.readdirSync(dir2).forEach(f => console.log('  ', f));
