const xlsx = require('xlsx');

function checkFileDates(filePath) {
  const wb = xlsx.readFile(filePath);
  console.log(`\n=== FILE: ${filePath} ===`);
  for (const name of wb.SheetNames.slice(0, 5)) {
    const data = xlsx.utils.sheet_to_json(wb.Sheets[name], { header: 1 });
    let dateStr = 'None';
    for (let r = 0; r < Math.min(25, data.length); r++) {
      const row = JSON.stringify(data[r] || '');
      if (/202\d/.test(row)) {
        const m = row.match(/(september|30-sep|30\/09|as on|dated)[^"]*/i);
        if (m) { dateStr = m[0]; break; }
      }
    }
    console.log(`  Sheet: ${name} -> Date: ${dateStr}`);
  }
}

checkFileDates('./backend/data/verified-disclosures/YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx');
checkFileDates('./backend/data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
checkFileDates('./backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx');
checkFileDates('./backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');
checkFileDates('./backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');

const wbSbi = xlsx.readFile('./backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx');
for (const s of ['SLMF', 'SMEEF', 'SLTEF', 'SCF']) {
  if (!wbSbi.Sheets[s]) continue;
  const data = xlsx.utils.sheet_to_json(wbSbi.Sheets[s], { header: 1 });
  for (let i = 0; i < 30; i++) {
    const r = JSON.stringify(data[i] || '');
    if (/202\d|sep/i.test(r)) {
      console.log('SBI Sheet', s, 'Row', i + 1, r.substring(0, 100));
    }
  }
}
