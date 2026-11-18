const fs = require('fs');
const path = require('path');

const buf = fs.readFileSync(path.resolve('backend/data/evidence-closure-task25g/tata_quant_merger_notice.pdf'));
console.log('Size:', buf.length);
console.log('Header:', buf.subarray(0, 100).toString('latin1'));
console.log('Trailer:', buf.subarray(buf.length - 300).toString('latin1'));

// Check for font encoding or ToUnicode
const str = buf.toString('latin1');
const matches = str.match(/\/Type\s*\/[A-Za-z0-9]+/g);
console.log('PDF Types found:', matches ? matches.slice(0, 10) : 'none');
