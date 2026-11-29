const xlsx = require('xlsx');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const candidates = [
  { name: 'DSP', path: 'backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx' },
  { name: 'Helios Flexicap', path: 'backend/data/verified-disclosures/47_helios_flexicap_2026_10.xlsx' },
  { name: 'Helios Balanced Adv', path: 'backend/data/verified-disclosures/47_helios_balancedadv_2026_10.xlsx' },
  { name: 'PPFAS Flexicap', path: 'backend/data/verified-disclosures/PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx' },
  { name: 'HDFC Large Cap', path: 'backend/data/verified-disclosures/Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx' },
  { name: 'Capitalmind Flexi', path: 'backend/data/verified-disclosures/62_capitalmind_cmflexi_2024_09.xlsx' }
];

for (const c of candidates) {
  if (!fs.existsSync(c.path)) {
    console.log(`[${c.name}] File NOT FOUND: ${c.path}`);
    continue;
  }
  const buf = fs.readFileSync(c.path);
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  const wb = xlsx.readFile(c.path);
  console.log(`\n=== [${c.name}] ===`);
  console.log(`Path: ${c.path} (${buf.length} bytes)`);
  console.log(`SHA-256: ${hash}`);
  console.log(`Sheets (${wb.SheetNames.length}):`, wb.SheetNames.slice(0, 10));

  // Inspect first sheet
  const firstSheetName = wb.SheetNames[0];
  const ws = wb.Sheets[firstSheetName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`First sheet "${firstSheetName}" has ${rows.length} rows.`);
  for (let i = 0; i < Math.min(15, rows.length); i++) {
    const row = rows[i];
    if (row && row.some(cell => cell !== undefined && cell !== null && String(cell).trim() !== '')) {
      console.log(`  Row ${i}:`, JSON.stringify(row.filter(x => x !== null && x !== undefined).slice(0, 8)));
    }
  }
}
