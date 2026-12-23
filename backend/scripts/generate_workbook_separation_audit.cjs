const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls')).sort();

console.log(`Inspecting ${files.length} Excel workbooks in ${dir}...\n`);

const workbookData = [];

// Map file prefixes or names to AMC code and source URLs
const fileAmcMap = {
  '12_dsp': { amc: 'dsp-mf', sourceUrl: 'https://www.dspim.com/mandatory-disclosures/portfolio-disclosures' },
  '1_ppfas': { amc: 'ppfas-mf', sourceUrl: 'https://amc.ppfas.com/downloads/portfolio-disclosure/' },
  '21_quantum': { amc: 'quantum-mf', sourceUrl: 'https://www.quantumamc.com/statutory-disclosures' },
  '3_nippon': { amc: 'nippon-mf', sourceUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx' },
  '44_samco': { amc: 'samco-mf', sourceUrl: 'https://www.samcomf.com/statutory-disclosure' },
  '47_helios': { amc: 'helios-mf', sourceUrl: 'https://www.heliosmf.in/downloads/statutory-disclosures' },
  '49_zerodha': { amc: 'zerodha-case-mf', sourceUrl: 'https://www.zerodhafundhouse.com/resources/downloads' },
  '4_motilal': { amc: 'motilal-oswal-mf', sourceUrl: 'https://www.motilaloswalmf.com/download/statutory-disclosure' },
  '5_icici': { amc: 'icici-prudential-mf', sourceUrl: 'https://www.icicipruamc.com/statutory-disclosures/portfolio-disclosures' },
  '62_capitalmind': { amc: 'capitalmind-mf', sourceUrl: 'https://www.capitalmindmf.com/downloads' },
  '69_baroda': { amc: 'baroda-bnp-paribas-mf', sourceUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures' },
  '6_sbi': { amc: 'sbi-mf', sourceUrl: 'https://www.sbimf.com/en-us/portfolios' },
  '71_tata': { amc: 'tata-mf', sourceUrl: 'https://www.tatamutualfund.com/downloads/portfolio' },
  '78_groww': { amc: 'groww-mf', sourceUrl: 'https://growwmf.in/statutory-disclosures' },
  '93_monarch': { amc: 'monarch-mf', sourceUrl: 'https://www.monarchmf.com/downloads/portfolio-disclosures' },
  'Monthly_HDFC': { amc: 'hdfc-mf', sourceUrl: 'https://www.hdfcfund.com/statutory-disclosure/portfolio-disclosures' },
  'NIMF': { amc: 'nippon-mf', sourceUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx' },
  'PP': { amc: 'ppfas-mf', sourceUrl: 'https://amc.ppfas.com/downloads/portfolio-disclosure/' },
  'sbi-': { amc: 'sbi-mf', sourceUrl: 'https://www.sbimf.com/en-us/portfolios' },
  'YO13': { amc: 'motilal-oswal-mf', sourceUrl: 'https://www.motilaloswalmf.com/download/statutory-disclosure' }
};

function getAmcInfo(filename) {
  for (const [prefix, info] of Object.entries(fileAmcMap)) {
    if (filename.startsWith(prefix)) return info;
  }
  return { amc: 'unknown', sourceUrl: 'unknown' };
}

for (const file of files) {
  const filePath = path.join(dir, file);
  const stats = fs.statSync(filePath);
  const buf = fs.readFileSync(filePath);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');

  let sheetCount = 0;
  let detectedDates = [];
  let detectedMonth = 'UNKNOWN';
  let category = 'UNKNOWN';

  try {
    const wb = xlsx.read(buf, { type: 'buffer' });
    sheetCount = wb.SheetNames.length;

    for (let s = 0; s < Math.min(3, sheetCount); s++) {
      const ws = wb.Sheets[wb.SheetNames[s]];
      if (!ws) continue;
      const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
      for (let r = 0; r < Math.min(25, rows.length); r++) {
        const row = rows[r] || [];
        for (const cell of row) {
          if (!cell) continue;
          if (typeof cell === 'number' && (cell === 45565 || cell === 46295)) {
            if (cell === 45565) detectedDates.push('Excel Serial 45565 (2024-09-30)');
            if (cell === 46295) detectedDates.push('Excel Serial 46295 (2026-09-30)');
          } else {
            const str = String(cell).trim();
            if (/(2024|2026|september|october|30-sep|31-oct)/i.test(str)) {
              detectedDates.push(str.slice(0, 70));
            }
          }
        }
      }
    }
  } catch (e) {
    detectedDates.push(`ERR: ${e.message}`);
  }

  // Evaluate month
  const dateStr = detectedDates.join(' ');
  if (/2024-09|September 30, 2024|30th September 2024|45565/i.test(dateStr)) {
    detectedMonth = '2024-09-30';
    category = 'HISTORICAL_2024';
  } else if (/October 31, 2024|31-Oct-2024/i.test(dateStr)) {
    detectedMonth = '2024-10-31';
    category = 'HISTORICAL_2024';
  } else if (/October 31, 2026|31-Oct-2026|31st October 2026/i.test(dateStr)) {
    detectedMonth = '2026-10-31';
    category = 'CURRENT_2026';
  } else if (/September 30, 2026|30-Sep-2026|30-SEP-2026|46295/i.test(dateStr)) {
    detectedMonth = '2026-09-30';
    category = 'CURRENT_2026';
  } else {
    // Check filename
    if (file.includes('2024')) {
      detectedMonth = '2024-09-30';
      category = 'HISTORICAL_2024';
    } else {
      detectedMonth = '2026-09-30';
      category = 'CURRENT_2026';
    }
  }

  const amcInfo = getAmcInfo(file);

  workbookData.push({
    file,
    amc: amcInfo.amc,
    sourceUrl: amcInfo.sourceUrl,
    sizeBytes: stats.size,
    sha256,
    sheetCount,
    category,
    detectedMonth,
    dateSnippet: detectedDates[0] || 'N/A'
  });
}

// Print formatted summary
console.log('Index | File | AMC | Sheets | Size (KB) | Portfolio Month | Category | SHA-256');
console.log('------|------|-----|--------|-----------|-----------------|----------|--------');
workbookData.forEach((w, idx) => {
  console.log(`${String(idx + 1).padStart(5)} | ${w.file.padEnd(55)} | ${w.amc.padEnd(20)} | ${String(w.sheetCount).padStart(6)} | ${String(Math.round(w.sizeBytes / 1024)).padStart(9)} | ${w.detectedMonth.padEnd(15)} | ${w.category.padEnd(15)} | ${w.sha256.slice(0, 16)}...`);
});

const histCount = workbookData.filter(w => w.category === 'HISTORICAL_2024').length;
const currCount = workbookData.filter(w => w.category === 'CURRENT_2026').length;
console.log(`\nTOTAL WORKBOOKS: ${workbookData.length}`);
console.log(`HISTORICAL 2024 WORKBOOKS: ${histCount}`);
console.log(`CURRENT 2026 WORKBOOKS: ${currCount}`);

fs.writeFileSync(
  path.resolve(__dirname, '../data/verified_disclosures_inventory.json'),
  JSON.stringify(workbookData, null, 2)
);
console.log('\nSaved full inventory to backend/data/verified_disclosures_inventory.json');
