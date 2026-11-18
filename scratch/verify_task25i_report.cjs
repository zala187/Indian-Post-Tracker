const fs = require('fs');

const content = fs.readFileSync('task25i_targeted_final_evidence_closure_report.md', 'utf8');
const lines = content.split('\n');

console.log('Total Lines:', lines.length);
console.log('Total Bytes:', Buffer.byteLength(content, 'utf8'));

// Check DSP rows
const dspRows = lines.filter(l => l.startsWith('|') && l.includes('`[') && !l.includes('Worksheet Name') && !l.includes('Correct Worksheet'));
console.log('DSP Data Rows Count:', dspRows.length);

// Check if 151447, 151448, 151449, 151450 exist
for (const code of ['151447', '151448', '151449', '151450']) {
  console.log(`Code ${code} present:`, content.includes(code));
}

// Check if Tata 12 codes exist
for (const code of ['150692', '147864']) {
  console.log(`Code ${code} present:`, content.includes(code));
}

// Check if Tata Pharma 6 codes exist
for (const code of ['135807', '135812']) {
  console.log(`Code ${code} present:`, content.includes(code));
}

// Check if SBI 9 codes exist
for (const code of ['119585', '103504', '119720', '119834']) {
  console.log(`Code ${code} present:`, content.includes(code));
}

console.log('Verdict present:', content.includes('VERDICT: YES'));
