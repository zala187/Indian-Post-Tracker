const fs = require('fs');

const full431 = JSON.parse(fs.readFileSync('scratch/all_431_benchmarks_audit.json', 'utf8'));
const tata = full431.tata;

const targetMaturity = tata.filter(s => s.name.toLowerCase().includes('april 2026') || s.name.toLowerCase().includes('target maturity') || s.code >= 150692 && s.code <= 150697);
console.log('Target Maturity (April 2026) records:');
console.table(targetMaturity.map(s => ({ code: s.code, name: s.name, bm: s.dbBenchmark })));

const quant = tata.filter(s => s.name.toLowerCase().includes('quant') || (s.code >= 147864 && s.code <= 147869));
console.log('Tata Quant Fund records:');
console.table(quant.map(s => ({ code: s.code, name: s.name, bm: s.dbBenchmark })));
