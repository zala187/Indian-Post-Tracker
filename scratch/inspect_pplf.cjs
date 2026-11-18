const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');

const pplfPath = path.resolve('backend/data/verified-disclosures/PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
if (fs.existsSync(pplfPath)) {
  const wb = xlsx.readFile(pplfPath);
  console.log('PPLF Sheets:', wb.SheetNames);
  for (const sName of wb.SheetNames) {
    const ws = wb.Sheets[sName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
    for (let r = 0; r < Math.min(rows.length, 30); r++) {
      const line = (rows[r] || []).join(' ');
      if (/fund manager|manager|exit load|load/i.test(line)) {
        console.log(`PPLF [${sName}] R${r}:`, line.trim());
      }
    }
  }
} else {
  console.log('PPLF file not found');
}
