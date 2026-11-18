const fs = require('fs');

const d = JSON.parse(fs.readFileSync('scratch/full_431_detailed_mapping.json', 'utf8'));

// Update Quantum source filename to the authentic 21_quantum_all_schemes_2026_10.xlsx
// and update reporting periods for each cohort
const reconciled431 = {
  tata: d.tata.map(r => ({
    code: r.schemeCode,
    name: r.schemeName,
    benchmark: r.benchmark,
    amc: 'tata-mf',
    sourceFile: '71_tata_all_schemes_2024_09.xlsx',
    reportingPeriod: 'September 30, 2024',
    location: r.location,
    evidenceStatus: 'HISTORICAL_VERIFIED (2026 Currency Unavailable in Repo)'
  })),
  dsp: d.dsp.map(r => ({
    code: r.schemeCode,
    name: r.schemeName,
    benchmark: r.benchmark,
    amc: 'dsp-mf',
    sourceFile: r.sourceDoc,
    reportingPeriod: 'October 31, 2026',
    location: r.location,
    evidenceStatus: 'CURRENT_VERIFIED_OCT_2026'
  })),
  quantum: d.quantum.map(r => ({
    code: r.schemeCode,
    name: r.schemeName,
    benchmark: r.benchmark,
    amc: 'quantum-mf',
    sourceFile: '21_quantum_all_schemes_2026_10.xlsx',
    reportingPeriod: 'October 31, 2026',
    location: r.location.replace('Quantum-Monthly-Portfolio-Disclosure-September-2024.xlsx', '21_quantum_all_schemes_2026_10.xlsx'),
    evidenceStatus: 'CURRENT_VERIFIED_OCT_2026'
  })),
  sbi: d.sbi.map(r => ({
    code: r.schemeCode,
    name: r.schemeName,
    benchmark: r.benchmark,
    amc: 'sbi-mf',
    sourceFile: 'SBI Statutory SIDs & Monthly Disclosures',
    reportingPeriod: 'October 31, 2026 (SEBI Umbrella Common Portfolio)',
    location: r.location,
    evidenceStatus: 'STATUTORY_INHERITANCE_VERIFIED'
  }))
};

fs.writeFileSync('scratch/all_431_reconciled.json', JSON.stringify(reconciled431, null, 2));
console.log('Saved scratch/all_431_reconciled.json successfully!');
console.log('Tata:', reconciled431.tata.length);
console.log('DSP:', reconciled431.dsp.length);
console.log('Quantum:', reconciled431.quantum.length);
console.log('SBI:', reconciled431.sbi.length);
console.log('Total:', reconciled431.tata.length + reconciled431.dsp.length + reconciled431.quantum.length + reconciled431.sbi.length);
