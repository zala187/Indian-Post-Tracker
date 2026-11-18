const fs = require('fs');
const path = require('path');

const jsonPath = path.resolve(__dirname, '../data/backups/task24h_295_reconciliation_complete.json');
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

let md = '| # | ISIN | Original Instrument Name | AMC Source Workbook | Sheet | Row | 24E Type | 24F Type | Final Type | Evidence Supporting Classification |\n';
md += '| :---: | :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |\n';

data.records.forEach((r, idx) => {
  const wbShort = r.sourceWorkbook.includes('baroda') ? 'Baroda (69)' : 'Nippon (NIMF)';
  const cleanName = r.originalName.replace(/\|/g, '-');
  const cleanEv = r.evidence.replace(/\|/g, '-');
  md += `| ${idx + 1} | \`${r.isin}\` | ${cleanName} | ${wbShort} | \`${r.worksheet}\` | ${r.sourceRow} | \`${r.task24eType}\` | \`${r.task24fType}\` | **\`${r.finalType}\`** | ${cleanEv} |\n`;
});

const outPath = path.resolve(__dirname, '../data/backups/task24h_295_table.md');
fs.writeFileSync(outPath, md, 'utf8');
console.log(`Generated 295 markdown table with ${data.records.length} rows at: ${outPath}`);
