const fs = require('fs');

const reportPath = 'C:/Users/zalam/.gemini/antigravity/brain/687be6dd-c216-44ec-9a22-d7cf9481d634/task3_final_data_integrity_reconciliation_report.md';
let reportContent = fs.readFileSync(reportPath, 'utf8');

// Fix section 5 verdict
reportContent = reportContent.replace(
  '- **636 securities** with official, verified ISINs (495 equities, 139 debt instruments, 1 mutual fund unit).',
  '- **636 securities** with standard 12-character format ISINs (495 equities, 139 debt instruments, 1 mutual fund unit, 1 cash equivalent [`INTREP011026`]).'
);

// Append Section 6
const section6 = fs.readFileSync('backend/scripts/task3-reconciliation-section.md', 'utf8');
reportContent += section6;

fs.writeFileSync(reportPath, reportContent, 'utf8');
console.log('Successfully updated report artifact!');
console.log('New report length:', reportContent.length);
