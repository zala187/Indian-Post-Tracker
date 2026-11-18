const fs = require('fs');

const content = fs.readFileSync('task25i_targeted_final_evidence_closure_report.md', 'utf8');
const lines = content.split('\n');

let in2D = false;
let count = 0;
for (const l of lines) {
  if (l.includes('### D. Complete Scheme-Wise Mapping Table for All 161 DSP Records')) in2D = true;
  if (in2D && l.startsWith('---')) in2D = false;
  if (in2D && l.startsWith('|') && !l.includes('AMFI Code') && !l.includes(':-:')) {
    count++;
  }
}

console.log('Section 2D exact row count:', count);
