const fs = require('fs');

const d = JSON.parse(fs.readFileSync('scratch/full_431_detailed_mapping.json', 'utf8'));
const mgr65 = JSON.parse(fs.readFileSync('scratch/all_65_mgr_exit_audit.json', 'utf8'));

console.log('Tata count:', d.tata.length);
console.log('DSP count:', d.dsp.length);
console.log('Quantum count:', d.quantum.length);
console.log('SBI count:', d.sbi.length);
console.log('Mgr count:', mgr65.length);

// Generate Tata markdown table
function toTable(records, headers, rowFn) {
  let md = '| ' + headers.join(' | ') + ' |\n';
  md += '| ' + headers.map(() => '---').join(' | ') + ' |\n';
  for (const r of records) {
    md += '| ' + rowFn(r).join(' | ') + ' |\n';
  }
  return md;
}

const tataTable = toTable(
  d.tata,
  ['AMFI Code', 'Scheme Name', 'Plan', 'Option', 'Database Benchmark', 'Source Workbook', 'Sheet & Row / Header', 'Type', 'Status'],
  r => [r.schemeCode, r.schemeName, r.plan, r.option, r.benchmark, r.sourceDoc, r.location, r.inheritance, r.verificationStatus]
);

const dspTable = toTable(
  d.dsp,
  ['AMFI Code', 'Scheme Name', 'Plan', 'Option', 'Database Benchmark', 'Source Workbook', 'Sheet & Row / Header', 'Type', 'Status'],
  r => [r.schemeCode, r.schemeName, r.plan, r.option, r.benchmark, r.sourceDoc, r.location, r.inheritance, r.verificationStatus]
);

const quantumTable = toTable(
  d.quantum,
  ['AMFI Code', 'Scheme Name', 'Plan', 'Option', 'Database Benchmark', 'Source Workbook', 'Sheet & Row / Header', 'Type', 'Status'],
  r => [r.schemeCode, r.schemeName, r.plan, r.option, r.benchmark, r.sourceDoc, r.location, r.inheritance, r.verificationStatus]
);

const sbiTable = toTable(
  d.sbi,
  ['AMFI Code', 'Scheme Name', 'Plan', 'Option', 'Database Benchmark', 'Official Source', 'Parent & Umbrella Location', 'Type', 'Status'],
  r => [r.schemeCode, r.schemeName, r.plan, r.option, r.benchmark, r.sourceDoc, r.location, r.inheritance, r.verificationStatus]
);

const mgrTable = toTable(
  mgr65,
  ['AMFI Code', 'Companion Scheme Name', 'Plan/Opt', 'Parent Code & Name', 'Fund Manager', 'Exit-Load Terms', 'Official SID / KIM Document', 'Page & Section', 'Terms Apply to Companion?'],
  r => [
    r.code,
    r.name,
    `${r.plan} ${r.option}`,
    `[${r.parentCode}] ${r.parentName}`,
    r.manager,
    r.exitLoad,
    r.sidDoc,
    `Page: UNVERIFIED (No local PDF) | ${r.section}`,
    r.termsApply
  ]
);

fs.writeFileSync('scratch/table_tata.md', tataTable);
fs.writeFileSync('scratch/table_dsp.md', dspTable);
fs.writeFileSync('scratch/table_quantum.md', quantumTable);
fs.writeFileSync('scratch/table_sbi.md', sbiTable);
fs.writeFileSync('scratch/table_mgr65.md', mgrTable);

console.log('Tables generated successfully:');
console.log('Tata table size:', tataTable.length);
console.log('DSP table size:', dspTable.length);
console.log('Quantum table size:', quantumTable.length);
console.log('SBI table size:', sbiTable.length);
console.log('Mgr table size:', mgrTable.length);
