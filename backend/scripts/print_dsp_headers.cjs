const xlsx = require('xlsx');

const filePath = 'backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx';
const wb = xlsx.readFile(filePath);

for (const sheet of wb.SheetNames) {
  const ws = wb.Sheets[sheet];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  const nonEmp0 = rows[0] ? rows[0].filter(x => x !== undefined && x !== null) : [];
  const nonEmp1 = rows[1] ? rows[1].filter(x => x !== undefined && x !== null) : [];
  console.log(`Sheet: [${sheet}]`);
  console.log(`  Row 0:`, nonEmp0);
  console.log(`  Row 1:`, nonEmp1);
}
