const { AMC_STATUTORY_REGISTRY } = require('../backend/src/scraper/sourceRegistry.js');

const unverifiedCodes = [
  'dsp-mf', 'quantum-mf', 'samco-mf', 'edelweiss-mf', 'invesco-mf', 'bank-of-india-mf',
  'jm-financial-mf', 'iti-mf', 'trust-mf', '360-one-mf', 'shriram-mf', 'taurus-mf',
  'whiteoak-capital-mf', 'navi-mf', 'canara-robeco-mf', 'lic-mf', 'pgim-india-mf', 'union-mf', 'quant-mf'
];

for (const code of unverifiedCodes) {
  const reg = AMC_STATUTORY_REGISTRY[code];
  if (reg) {
    console.log(`\n=== ${code} ===`);
    console.log(`Name: ${reg.name}`);
    console.log(`Portfolio URL: ${reg.portfolioUrl}`);
    console.log(`Format: ${reg.format}`);
    console.log(`Frequency: ${reg.frequency}`);
    console.log(`Direct Download: ${reg.directDownload}`);
  } else {
    console.log(`\n=== ${code} NOT in registry ===`);
  }
}
