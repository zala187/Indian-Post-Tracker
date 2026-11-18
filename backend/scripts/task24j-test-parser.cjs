const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const manifestPath = path.resolve(__dirname, '../data/backups/task24d_import_manifest.json');
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).manifest;

const wbBaroda = xlsx.readFile(path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls'));
const wbNippon = xlsx.readFile(path.join(disclosuresDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));

function parseHoldingsFromSheet(ws, amcCode, expectedCount) {
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  const holdings = [];
  const isinRegex = /^[A-Z]{2}[A-Z0-9]{9}\d$/i;

  for (let rIdx = 0; rIdx < rows.length; rIdx++) {
    const r = rows[rIdx];
    if (!r || r.length === 0) continue;
    const rowStr = r.filter(c => c !== null && c !== undefined).map(c => String(c).trim()).join(' ');

    if (/grand total|total net assets/i.test(rowStr)) break;
    if (/sub total|subtotal|total|nil/i.test(r[1] || '') || /sub total|subtotal|total|nil/i.test(r[2] || '')) {
      if (!/reliance|hdfc|icici|tata|infosys|sbi|larsen|axis|kotak|itc/i.test(rowStr)) continue;
    }

    let isin = null;
    let securityName = null;
    let sector = 'Other';

    if (amcCode === 'nippon-mf') {
      if (r[1] && isinRegex.test(String(r[1]).trim())) {
        isin = String(r[1]).trim().toUpperCase();
        securityName = String(r[2] || '').trim();
        sector = String(r[3] || 'Other').trim();
      }
    } else {
      // Baroda
      if (r[2] && isinRegex.test(String(r[2]).trim())) {
        isin = String(r[2]).trim().toUpperCase();
        securityName = String(r[1] || '').trim();
        sector = String(r[3] || 'Other').trim();
      } else if (r[3] && isinRegex.test(String(r[3]).trim())) {
        isin = String(r[3]).trim().toUpperCase();
        securityName = String(r[1] || '').trim();
        sector = String(r[4] || 'Other').trim();
      }
    }

    const isTrepsOrCash = /treps|triparty|reverse repo|net receivable|net current|cash margin/i.test(rowStr);

    if (isin) {
      // Extract numeric cells
      const numCells = [];
      const startCol = amcCode === 'nippon-mf' ? 4 : (r[2] && isinRegex.test(String(r[2]).trim()) ? 4 : 5);

      for (let c = startCol; c < r.length; c++) {
        if (typeof r[c] === 'number') {
          numCells.push(r[c]);
        } else if (typeof r[c] === 'string' && /^-?[0-9,]+(?:\.[0-9]+)?$/.test(r[c].trim())) {
          numCells.push(parseFloat(r[c].trim().replace(/,/g, '')));
        }
      }

      let quantity = null;
      let mktValLakhs = null;
      let pctNav = null;

      if (numCells.length >= 3) {
        quantity = numCells[0];
        mktValLakhs = numCells[1];
        pctNav = numCells[2];
      } else if (numCells.length === 2) {
        mktValLakhs = numCells[0];
        pctNav = numCells[1];
      }

      if (mktValLakhs !== null && pctNav !== null && !isNaN(mktValLakhs) && !isNaN(pctNav)) {
        pctNav = pctNav <= 1.0 ? pctNav * 100 : pctNav;
        const marketValueInInr = Math.round(mktValLakhs * 100000);

        holdings.push({
          isin,
          securityName,
          sector,
          quantity: quantity !== null ? Math.round(quantity) : null,
          marketValueInInr,
          percentageOfNav: Number(pctNav.toFixed(3)),
          excelRow: rIdx + 1
        });
      }
    } else if (isTrepsOrCash) {
      let secName = 'Cash & Cash Equivalent';
      if (/treps|triparty/i.test(rowStr)) secName = 'TREPS - Tri-party Repo';
      else if (/margin/i.test(rowStr)) secName = 'Cash Margin - CCIL';
      else if (/receivable|payable|net current/i.test(rowStr)) secName = 'Net Current Assets';

      const syntheticIsin = /margin/i.test(secName) ? 'SYN-CCIL-MARGIN' :
                            /treps|repo/i.test(secName) ? 'SYN-TREPS-MKT' : 'SYN-NET-RECEIVABLES';

      const numCells = [];
      for (let c = 0; c < r.length; c++) {
        if (typeof r[c] === 'number') {
          numCells.push(r[c]);
        } else if (typeof r[c] === 'string' && /^-?[0-9,]+(?:\.[0-9]+)?$/.test(r[c].trim())) {
          numCells.push(parseFloat(r[c].trim().replace(/,/g, '')));
        }
      }

      if (numCells.length >= 2) {
        const mktValLakhs = numCells[numCells.length - 2];
        let pctNav = numCells[numCells.length - 1];
        if (!isNaN(mktValLakhs) && !isNaN(pctNav)) {
          pctNav = pctNav <= 1.0 ? pctNav * 100 : pctNav;
          const marketValueInInr = Math.round(mktValLakhs * 100000);

          holdings.push({
            isin: syntheticIsin,
            securityName: secName,
            sector: 'Cash & Cash Equivalents',
            quantity: null,
            marketValueInInr,
            percentageOfNav: Number(pctNav.toFixed(3)),
            excelRow: rIdx + 1
          });
        }
      }
    }
  }

  return holdings;
}

// Group by sheet
const sheetsMap = new Map();
for (const s of manifest) {
  const k = `${s.amcCode}:${s.sheet}`;
  if (!sheetsMap.has(k)) {
    sheetsMap.set(k, { amcCode: s.amcCode, sheet: s.sheet, expectedHoldings: s.holdingsCount, schemes: [] });
  }
  sheetsMap.get(k).schemes.push(s);
}

console.log(`Auditing parser against all ${sheetsMap.size} unique sheets...`);

let allMatched = true;
let totalParsedHoldings = 0;

for (const [key, item] of sheetsMap.entries()) {
  const isBaroda = item.amcCode === 'baroda-bnp-paribas-mf';
  const wb = isBaroda ? wbBaroda : wbNippon;
  const ws = wb.Sheets[item.sheet];

  const holdings = parseHoldingsFromSheet(ws, item.amcCode, item.expectedHoldings);
  const match = holdings.length === item.expectedHoldings;
  console.log(`Sheet [${key.padEnd(30)}] -> Parsed: ${String(holdings.length).padStart(3)} | Expected: ${String(item.expectedHoldings).padStart(3)} | Status: ${match ? 'MATCH' : 'MISMATCH'}`);

  if (!match) allMatched = false;
  totalParsedHoldings += holdings.length * item.schemes.length;
}

console.log(`\nAll Sheets Match Expected Counts: ${allMatched ? 'YES (100% PASS)' : 'NO (FAIL)'}`);
console.log(`Total Holdings across all 55 scheme variants: ${totalParsedHoldings}`);
