const fs = require('fs');
const path = require('path');

const navAllPath = path.join(__dirname, '../data/verified-disclosures/NAVAll.txt');
const lines = fs.readFileSync(navAllPath, 'utf8').split(/\r?\n/);

console.log('=== SEARCHING AMFI NAVAll.txt FOR ACCURATE SCHEME CODES ===\n');

function search(term, amcTerm) {
  console.log(`\n--- Searching for "${term}" (${amcTerm || 'any'}) ---`);
  const matches = [];
  for (const l of lines) {
    const p = l.split(';');
    if (p.length >= 6) {
      const name = p[3]?.trim() || '';
      const plan = p[4]?.trim() || '';
      const option = p[5]?.trim() || '';
      if (name.toLowerCase().includes(term.toLowerCase())) {
        if (!amcTerm || name.toLowerCase().includes(amcTerm.toLowerCase())) {
          matches.push({ code: p[0]?.trim(), isin: p[1]?.trim(), name, plan, option, nav: p[6]?.trim() });
        }
      }
    }
  }
  matches.forEach(m => console.log(`  - Code: ${m.code} | ${m.name} | ${m.plan} | ${m.option} | ISIN: ${m.isin}`));
  return matches;
}

// 1. PPFAS Tax Saver / ELSS
search('Tax Saver', 'Parag');
search('ELSS', 'Parag');
search('Conservative Hybrid', 'Parag');
search('Liquid Fund', 'Parag');

// 2. SBI Focused & Large & Midcap
search('Focused Fund', 'SBI');
search('Large and Midcap', 'SBI');
search('Large & Midcap', 'SBI');
search('Large & Mid Cap', 'SBI');
search('Large and Mid Cap', 'SBI');
