const fs = require('fs');

const d = JSON.parse(fs.readFileSync('scratch/full_431_detailed_mapping.json', 'utf8'));

const all431 = [...d.tata, ...d.dsp, ...d.quantum, ...d.sbi];
console.log('Total in 431 mapping:', all431.length);

const codes = all431.map(x => x.schemeCode);
const uniqueCodes = new Set(codes);
console.log('Unique scheme codes:', uniqueCodes.size);

if (codes.length !== uniqueCodes.size) {
  const counts = {};
  codes.forEach(c => counts[c] = (counts[c] || 0) + 1);
  console.log('Duplicates in 431:', Object.entries(counts).filter(([c, n]) => n > 1));
} else {
  console.log('Zero duplicate scheme codes among the 431 additions!');
}
