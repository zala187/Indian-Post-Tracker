const fs = require('fs');

const buf = fs.readFileSync('backend/data/evidence-task6/tata_money_market_sid.pdf');
const str = buf.toString('latin1');

// Parse Object 10
const idx = str.search(/\b10\s+0\s+obj\b/);
const end = str.indexOf('endobj', idx);
const obj10 = str.substring(idx, end);

const map = {};
const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
let m;
while ((m = bfcharRegex.exec(obj10)) !== null) {
  map[m[1].toLowerCase()] = String.fromCharCode(parseInt(m[2], 16));
}

console.log(`Object 10 mapped characters: ${Object.keys(map).length}`);

// Test decoding of Stream 10:
// [<0036>6.000000<002C>-0.160156<0027>-8.000000<0003>10.000000<0010>-17.000000<0003>20.000000<0037>76.000000<0024>62.000000<0037>76.000000<0024>52.000000<0003>-10.000000<0030>3.000000<0032>-13.000000<0031>12.000000<0028>-0.992188<003C>32.000000]
const sampleHexes = ['0036', '002c', '0027', '0003', '0010', '0003', '0037', '0024', '0037', '0024', '0003', '0030', '0032', '0031', '0028', '003c'];
console.log('Decoded word:', sampleHexes.map(h => map[h] || '?').join(''));
