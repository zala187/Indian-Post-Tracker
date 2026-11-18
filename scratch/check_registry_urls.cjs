const { AMC_STATUTORY_REGISTRY } = require('../backend/src/scraper/sourceRegistry.js');

const candidates = [
  'jm-financial-mf', 'canara-robeco-mf', 'bank-of-india-mf', 'taurus-mf',
  'trust-mf', 'old-bridge-mf', 'iti-mf', 'mirae-mf', 'quant-mf', 'edelweiss-mf',
  'shriram-mf', 'whiteoak-capital-mf', 'navi-mf', '360-one-mf', 'sundaram-mf', 'hsbc-mf'
];

for (const code of candidates) {
  const reg = AMC_STATUTORY_REGISTRY[code];
  if (reg) {
    console.log(`${code} -> ${reg.disclosureUrl}`);
  }
}
