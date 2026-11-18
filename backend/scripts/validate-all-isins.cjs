const fs = require('fs');
const list = require('./task3-all-644-securities.json');

function validateISO6166(isin) {
  if (!isin || typeof isin !== 'string' || isin.length !== 12) {
    return { valid: false, reason: 'Length is not 12' };
  }
  if (!/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isin)) {
    return { valid: false, reason: 'Invalid format (must be 2 letters, 9 alnum, 1 digit)' };
  }

  const base11 = isin.slice(0, 11);
  const actualCheckDigit = parseInt(isin[11], 10);

  let numStr = '';
  for (let i = 0; i < base11.length; i++) {
    const c = base11.charCodeAt(i);
    if (c >= 65 && c <= 90) {
      numStr += (c - 55).toString();
    } else {
      numStr += base11[i];
    }
  }

  let sum = 0;
  for (let i = numStr.length - 1, step = 0; i >= 0; i--, step++) {
    let d = parseInt(numStr[i], 10);
    const mult = (step % 2 === 0) ? 2 : 1;
    let prod = d * mult;
    if (prod > 9) prod = Math.floor(prod / 10) + (prod % 10);
    sum += prod;
  }

  const rem = sum % 10;
  const expectedCheckDigit = rem === 0 ? 0 : 10 - rem;

  return {
    valid: expectedCheckDigit === actualCheckDigit,
    actualCheckDigit,
    expectedCheckDigit,
    sum
  };
}

const results = {
  valid: [],
  invalidStandard12: [],
  synthetic: []
};

for (const s of list) {
  if (s.isin.startsWith('SYN-') || s.isin.length !== 12) {
    results.synthetic.push(s);
  } else {
    const res = validateISO6166(s.isin);
    if (res.valid) {
      results.valid.push({ ...s, ...res });
    } else {
      results.invalidStandard12.push({ ...s, ...res });
    }
  }
}

console.log('TOTAL EXAMINED:', list.length);
console.log('Valid ISO 6166 ISINs:', results.valid.length);
console.log('Failed ISO 6166 Validation (12-char strings):', results.invalidStandard12.length);
console.log('Synthetic Non-Standard:', results.synthetic.length);

console.log('\n--- FAILED ISO 6166 VALIDATION RECORDS ---');
console.table(results.invalidStandard12.map(s => ({
  id: s.id,
  isin: s.isin,
  name: s.name,
  assetType: s.assetType,
  actualCD: s.actualCheckDigit,
  expectedCD: s.expectedCheckDigit,
  reason: s.reason || `Checksum mismatch: got ${s.actualCheckDigit}, expected ${s.expectedCheckDigit}`
})));

// Summary by Asset Type for Valid ISINs
const validByType = {};
for (const s of results.valid) {
  validByType[s.assetType] = (validByType[s.assetType] || 0) + 1;
}
console.log('\n--- VALID ISO 6166 ISINs BY ASSET TYPE ---');
console.table(validByType);

// Summary by Asset Type for Failed
const invalidByType = {};
for (const s of results.invalidStandard12) {
  invalidByType[s.assetType] = (invalidByType[s.assetType] || 0) + 1;
}
console.log('\n--- FAILED BY ASSET TYPE ---');
console.table(invalidByType);
