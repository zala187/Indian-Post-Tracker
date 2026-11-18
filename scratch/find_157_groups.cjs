const fs = require('fs');

const files = ['task25h_final_remaining_evidence_report.md', 'task25g_final_evidence_closure_report.md', 'task25f_missing_evidence_extraction.md', 'task25e_complete_evidence_register.md'];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  console.log(`=== Checking ${file} (${lines.length} lines) ===`);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('worksheet groups') || line.includes('25 worksheet') || (line.includes('157') && !line.includes('| 157 |'))) {
      console.log(`Line ${i+1}: ${line}`);
    }
  }
}
