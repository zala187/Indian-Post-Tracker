const fs = require('fs');
const path = require('path');

const csvPath = path.resolve(__dirname, '../data/backups/task24h_295_securities_reconciliation.csv');

if (!fs.existsSync(csvPath)) {
  console.error(`CSV file not found at: ${csvPath}`);
  process.exit(1);
}

const content = fs.readFileSync(csvPath, 'utf8');
const lines = content.split('\n').filter(l => l.trim().length > 0);

console.log(`Total lines (including header): ${lines.length}`);
console.log(`Header line: ${lines[0]}`);

// Parse CSV taking quotes into account
function parseCSVLine(text) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      result.push(cur);
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur);
  return result;
}

const header = parseCSVLine(lines[0]);
console.log('Parsed header columns:', header);

const dataRows = [];
const isinMap = new Map();
const duplicateIsins = [];
const missingIsins = [];
const missingNames = [];
const missingSources = [];
const finalAssetTypeCounts = {};
const task24eCounts = {};
const task24fCounts = {};
const exceptions = [];

for (let i = 1; i < lines.length; i++) {
  const rowNum = i + 1; // 1-based line number in CSV
  const cols = parseCSVLine(lines[i]);
  
  if (cols.length < 8) {
    exceptions.push({ rowNum, issue: `Column count mismatch: expected at least 8, got ${cols.length}`, raw: lines[i] });
    continue;
  }

  const [isin, originalName, sourceWb, sheet, sourceRow, task24eType, task24fType, finalType, cohort, evidence] = cols;

  if (!isin || isin.trim() === '') {
    missingIsins.push({ rowNum, line: lines[i] });
  } else {
    if (isinMap.has(isin)) {
      duplicateIsins.push({ rowNum, isin, previousRow: isinMap.get(isin) });
    } else {
      isinMap.set(isin, rowNum);
    }
  }

  if (!originalName || originalName.trim() === '') {
    missingNames.push({ rowNum, isin });
  }

  if (!sourceWb || sourceWb.trim() === '' || !sheet || sheet.trim() === '' || !sourceRow || sourceRow.trim() === '') {
    missingSources.push({ rowNum, isin, sourceWb, sheet, sourceRow });
  }

  finalAssetTypeCounts[finalType] = (finalAssetTypeCounts[finalType] || 0) + 1;
  task24eCounts[task24eType] = (task24eCounts[task24eType] || 0) + 1;
  task24fCounts[task24fType] = (task24fCounts[task24fType] || 0) + 1;

  if (!evidence || evidence.trim() === '') {
    exceptions.push({ rowNum, isin, issue: 'Missing supporting source evidence' });
  }

  dataRows.push({
    rowNum,
    isin,
    originalName,
    sourceWb,
    sheet,
    sourceRow,
    task24eType,
    task24fType,
    finalType,
    cohort,
    evidence
  });
}

console.log('\n--- CSV Audit Findings ---');
console.log(`Actual Data Rows: ${dataRows.length}`);
console.log(`Duplicate ISINs: ${duplicateIsins.length}`, duplicateIsins);
console.log(`Missing ISINs: ${missingIsins.length}`, missingIsins);
console.log(`Missing Instrument Names: ${missingNames.length}`, missingNames);
console.log(`Missing Source References: ${missingSources.length}`, missingSources);
console.log('Final Asset Type Totals:', finalAssetTypeCounts);
console.log('Task 24E Totals:', task24eCounts);
console.log('Task 24F Totals:', task24fCounts);
console.log(`Other Exceptions: ${exceptions.length}`, exceptions);
