const fs = require('fs');

const reportPath = 'C:/Users/zalam/.gemini/antigravity/brain/687be6dd-c216-44ec-9a22-d7cf9481d634/task3_final_data_integrity_reconciliation_report.md';
let content = fs.readFileSync(reportPath, 'utf8');

// Find where Section 6 starts
const sec6Index = content.indexOf('## 6. Count Discrepancy Resolution');
if (sec6Index !== -1) {
  content = content.slice(0, sec6Index);
}

// Update Section 5 verdict
content = content.replace(
  `- **636 securities** with standard 12-character format ISINs (495 equities, 139 debt instruments, 1 mutual fund unit, 1 cash equivalent [\`INTREP011026\`]).`,
  `- **635 securities** with valid, checksum-verified ISINs (ISO 6166 compliant: 495 equities, 139 debt instruments, 1 mutual fund unit).
   - **1 source-disclosed AMC identifier** (\`INTREP011026\` — TREPS, non-standard checksum).
   - **8 internal synthetic identifiers** (\`SYN-*\` — money market cash & accounting balancing item).`
);

// Append the new Section 6 and Section 7
const newSections = fs.readFileSync('backend/scripts/task3-section7.md', 'utf8');
content += newSections;

fs.writeFileSync(reportPath, content, 'utf8');
console.log('Report artifact successfully updated with ISO 6166 audit and three-tier classification!');
console.log('Length:', content.length);
