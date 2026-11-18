const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');
const wbB = xlsx.readFile(path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls'));
const wbN = xlsx.readFile(path.join(disclosuresDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));

const uniqueSheets = [
  { amc: 'baroda', wb: wbB, sheet: 'T0ME38' },
  { amc: 'baroda', wb: wbB, sheet: 'T0ME05' },
  { amc: 'baroda', wb: wbB, sheet: 'T0ME25' },
  { amc: 'baroda', wb: wbB, sheet: 'T0ME20' },
  { amc: 'baroda', wb: wbB, sheet: 'YR54' },
  { amc: 'baroda', wb: wbB, sheet: 'T0ME04' },
  { amc: 'baroda', wb: wbB, sheet: 'T0ME02' },
  { amc: 'baroda', wb: wbB, sheet: 'YR04' },
  { amc: 'baroda', wb: wbB, sheet: 'T0ME19' },
  { amc: 'baroda', wb: wbB, sheet: 'T0ME18' },
  { amc: 'nippon', wb: wbN, sheet: 'IP' },
  { amc: 'nippon', wb: wbN, sheet: 'SD' },
  { amc: 'nippon', wb: wbN, sheet: 'SH' },
  { amc: 'nippon', wb: wbN, sheet: 'NE' },
  { amc: 'nippon', wb: wbN, sheet: 'LC' },
  { amc: 'nippon', wb: wbN, sheet: 'AF' },
];

for (const s of uniqueSheets) {
  const ws = s.wb.Sheets[s.sheet];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  const cashRows = [];
  for (let rIdx = 0; rIdx < rows.length; rIdx++) {
    const r = rows[rIdx];
    if (!r || r.length === 0) continue;
    const rowStr = r.filter(c => c !== null && c !== undefined).map(c => String(c).trim()).join(' ');
    if (/grand total|total net assets/i.test(rowStr)) break;
    const isinIdx = r.findIndex(c => typeof c === 'string' && /^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(c.trim()));
    const isTrepsOrCash = /treps|triparty|reverse repo|net receivable|net current|cash margin|margin/i.test(rowStr);
    if (isinIdx === -1 && isTrepsOrCash) {
      cashRows.push({ row: rIdx + 1, text: rowStr });
    }
  }
  console.log(`Sheet [${s.amc}:${s.sheet}] has ${cashRows.length} cash/treps rows:`, cashRows);
}
