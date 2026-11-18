const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');

const files = [
  {
    name: 'PPLF',
    file: 'PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
    sheet: 'PPLF',
    schemeDesc: 'Parag Parikh Liquid Fund',
  },
  {
    name: 'PPTSF',
    file: 'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
    sheet: 'PPTSF',
    schemeDesc: 'Parag Parikh Tax Saver Fund',
  },
  {
    name: 'PPCHF',
    file: 'PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
    sheet: 'PPCHF',
    schemeDesc: 'Parag Parikh Conservative Hybrid Fund',
  },
  {
    name: 'SFEF',
    file: 'sbi-focused-fund-monthly-portfolio---september-2026.xlsx',
    sheet: 'SFEF',
    schemeDesc: 'SBI Focused Fund',
  },
  {
    name: 'SLMF',
    file: 'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx',
    sheet: 'SLMF',
    schemeDesc: 'SBI Large and Midcap Fund',
  },
];

function analyzeWorkbook(cfg) {
  const filePath = path.join(dir, cfg.file);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets[cfg.sheet];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

  console.log(`\n================================================================================`);
  console.log(`WORKBOOK FORENSICS: ${cfg.file} (Sheet: ${cfg.sheet})`);
  console.log(`================================================================================`);

  // Print first 8 non-empty rows for identity audit
  console.log('--- Sheet Title & Identity Rows ---');
  let countPrinted = 0;
  for (let r = 0; r < rows.length && countPrinted < 6; r++) {
    const row = rows[r];
    if (row && row.some(c => c !== null && c !== undefined && String(c).trim() !== '')) {
      console.log(`  Row ${r}:`, row.filter(c => c !== null && c !== undefined).slice(0, 5));
      countPrinted++;
    }
  }

  // Parse holdings rows accurately
  // Find where holdings start and end
  let inHoldings = false;
  let isinCol = -1;
  let nameCol = -1;
  let qtyCol = -1;
  let mktValCol = -1;
  let pctCol = -1;
  let ratingCol = -1;

  const holdings = [];
  let totalPct = 0;
  let equityPct = 0;
  let debtPct = 0;
  let cashPct = 0;
  let otherPct = 0;
  let currentSection = 'UNKNOWN';

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r] || [];
    const textRow = row.map(c => String(c || '').trim());
    const fullText = textRow.join(' ').toLowerCase();

    // Check for section headers
    if (fullText.includes('equity & equity related') || fullText.includes('equity shares') || fullText.includes('listed / awaiting listing on stock exchange')) {
      currentSection = 'EQUITY';
    } else if (fullText.includes('debt instruments') || fullText.includes('government securities') || fullText.includes('treasury bills') || fullText.includes('corporate debt') || fullText.includes('commercial paper') || fullText.includes('certificate of deposit') || fullText.includes('bonds')) {
      currentSection = 'DEBT';
    } else if (fullText.includes('treps') || fullText.includes('net current assets') || fullText.includes('cash and cash equivalent') || fullText.includes('reverse repo') || fullText.includes('cash, margin & other')) {
      currentSection = 'CASH_EQUIVALENT';
    }

    // Stop if reached performance, notes, riskometer, or NAV history section
    if (fullText.includes('performance of the scheme') || fullText.includes('past performance') || fullText.includes('nav as on') || fullText.includes('scheme performance') || fullText.includes('details of segregated portfolio') || fullText.includes('annexure')) {
      break;
    }

    // Detect header row
    if (!inHoldings) {
      if (textRow.some(c => c.toLowerCase() === 'isin' || c.toLowerCase().includes('isin')) &&
          textRow.some(c => c.toLowerCase().includes('instrument') || c.toLowerCase().includes('name') || c.toLowerCase().includes('issuer'))) {
        inHoldings = true;
        textRow.forEach((c, idx) => {
          const lower = c.toLowerCase();
          if (lower === 'isin' || lower.includes('isin')) isinCol = idx;
          if (lower.includes('name of the instrument') || lower.includes('name of instrument') || lower.includes('issuer') || lower === 'instrument') nameCol = idx;
          if (lower.includes('quantity') || lower.includes('qty')) qtyCol = idx;
          if (lower.includes('market') || lower.includes('fair value') || lower.includes('mkt val')) mktValCol = idx;
          if (lower.includes('% to') || lower.includes('percentage') || lower.includes('% of nav') || lower.includes('% to aum') || lower === '% to net assets') pctCol = idx;
          if (lower.includes('industry') || lower.includes('rating') || lower.includes('sector')) ratingCol = idx;
        });
        console.log(`  -> Detected Holdings Header at Row ${r}: isinCol=${isinCol}, nameCol=${nameCol}, qtyCol=${qtyCol}, mktValCol=${mktValCol}, pctCol=${pctCol}, ratingCol=${ratingCol}`);
        continue;
      }
    }

    if (inHoldings) {
      const isin = String(row[isinCol] || '').trim();
      const name = String(row[nameCol] || '').trim();
      let rawPct = row[pctCol];

      // Skip sub-headers and blank rows
      if (!name || name.toLowerCase().startsWith('sub total') || name.toLowerCase().startsWith('total') || name.toLowerCase().includes('grand total') || name === 'NIL') {
        // If row is a TREPS or Net Current Assets row
        if (name && (name.toLowerCase().includes('treps') || name.toLowerCase().includes('net receivables') || name.toLowerCase().includes('net current assets'))) {
          // treat as cash holding
        } else {
          continue;
        }
      }

      // Check if it's a section header without data
      if (row.filter(c => c !== null && c !== undefined && String(c).trim() !== '').length <= 2 && !rawPct) {
        continue;
      }

      let pctVal = 0;
      if (typeof rawPct === 'number') {
        pctVal = rawPct > 1 ? rawPct : rawPct * 100;
      } else if (typeof rawPct === 'string') {
        const clean = rawPct.replace('%', '').trim();
        const p = parseFloat(clean);
        if (!isNaN(p)) {
          pctVal = p > 1 ? p : p * 100;
        }
      }

      // Validate if row has at least an ISIN or valid financial number
      const mktVal = row[mktValCol];
      const qty = row[qtyCol];

      if (pctVal === 0 && !mktVal && !isin) continue;

      totalPct += pctVal;
      if (currentSection === 'EQUITY') equityPct += pctVal;
      else if (currentSection === 'DEBT') debtPct += pctVal;
      else if (currentSection === 'CASH_EQUIVALENT' || name.toLowerCase().includes('treps') || name.toLowerCase().includes('net current assets')) cashPct += pctVal;
      else otherPct += pctVal;

      holdings.push({
        rowIdx: r,
        isin: isin || (name.toLowerCase().includes('treps') ? 'SYN-TREPS-MKT' : (name.toLowerCase().includes('net current assets') || name.toLowerCase().includes('net receivables') ? 'SYN-CASH-ASSETS' : 'N/A')),
        name,
        rating: row[ratingCol] || 'N/A',
        qty,
        mktVal,
        pct: pctVal,
        section: currentSection,
      });
    }
  }

  const standardIsins = holdings.filter(h => /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(h.isin));
  const syntheticIsins = holdings.filter(h => !/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(h.isin));

  console.log(`\n--- Extracted Holdings Metrics ---`);
  console.log(`  - Total Extracted Holdings: ${holdings.length}`);
  console.log(`  - Valid Standard ISINs: ${standardIsins.length}`);
  console.log(`  - Synthetic / Cash Identifiers: ${syntheticIsins.length}`);
  console.log(`  - Total Percentage of NAV: ${totalPct.toFixed(3)}%`);
  console.log(`  - Asset Allocation Breakdown:`);
  console.log(`      Equity: ${equityPct.toFixed(2)}%`);
  console.log(`      Debt:   ${debtPct.toFixed(2)}%`);
  console.log(`      Cash/TREPS/Net Assets: ${cashPct.toFixed(2)}%`);
  console.log(`      Other:  ${otherPct.toFixed(2)}%`);

  console.log(`\n--- Top 5 Holdings Sample ---`);
  const sorted = [...holdings].sort((a, b) => b.pct - a.pct);
  sorted.slice(0, 5).forEach((h, i) => {
    console.log(`    ${i + 1}. [${h.isin}] ${h.name} (${h.rating}) | Qty: ${h.qty} | MktVal: ${h.mktVal} | ${h.pct.toFixed(2)}% | Section: ${h.section}`);
  });

  return {
    file: cfg.file,
    sheet: cfg.sheet,
    holdingsCount: holdings.length,
    standardIsinCount: standardIsins.length,
    syntheticCount: syntheticIsins.length,
    totalPct,
    allocation: { equityPct, debtPct, cashPct, otherPct },
    topHoldings: sorted.slice(0, 5),
  };
}

for (const cfg of files) {
  analyzeWorkbook(cfg);
}
