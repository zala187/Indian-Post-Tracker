const fs = require('fs');
const path = require('path');
const pdf = require('../backend/node_modules/pdf-parse');

const file = path.resolve('backend/data/evidence-closure-task25g/ppfas_liquid_sid.pdf');
const dataBuffer = fs.readFileSync(file);

pdf(dataBuffer).then(data => {
  console.log('PPFAS Liquid SID pages:', data.numpages);
  const text = data.text;
  const lines = text.split('\n');
  lines.forEach((l, idx) => {
    if (l.toLowerCase().includes('benchmark') && (l.toLowerCase().includes('crisil') || l.toLowerCase().includes('liquid debt'))) {
      console.log(`Line ${idx + 1}: ${l}`);
    }
  });
}).catch(console.error);
