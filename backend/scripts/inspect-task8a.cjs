const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');
const navAllPath = path.join(dir, 'NAVAll.txt');

const schemesToVerify = [
  {
    code: '143269',
    file: 'PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
    sheet: 'PPLF',
    amc: 'ppfas-mf',
    officialUrl: 'https://amc.ppfas.com/downloads/portfolio-disclosure/',
  },
  {
    code: '147171',
    file: 'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
    sheet: 'PPTSF',
    amc: 'ppfas-mf',
    officialUrl: 'https://amc.ppfas.com/downloads/portfolio-disclosure/',
  },
  {
    code: '148970',
    file: 'PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
    sheet: 'PPCHF',
    amc: 'ppfas-mf',
    officialUrl: 'https://amc.ppfas.com/downloads/portfolio-disclosure/',
  },
  {
    code: '119727',
    file: 'sbi-focused-fund-monthly-portfolio---september-2026.xlsx',
    sheet: 'SFEF',
    amc: 'sbi-mf',
    officialUrl: 'https://www.sbimf.com/en-us/portfolios',
  },
  {
    code: '119707',
    file: 'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx',
    sheet: 'SLMF',
    amc: 'sbi-mf',
    officialUrl: 'https://www.sbimf.com/en-us/portfolios',
  },
];

function getFileHash(filePath) {
  const buf = fs.readFileSync(filePath);
  return {
    size: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
  };
}

function parseAmfiFeed() {
  const lines = fs.readFileSync(navAllPath, 'utf8').split(/\r?\n/);
  const map = new Map();
  for (const line of lines) {
    const parts = line.split(';');
    if (parts.length >= 6) {
      const code = parts[0].trim();
      map.set(code, {
        raw: line,
        schemeCode: code,
        isin1: parts[1]?.trim(),
        isin2: parts[2]?.trim(),
        schemeName: parts[3]?.trim(),
        plan: parts[4]?.trim(),
        option: parts[5]?.trim(),
        nav: parts[6]?.trim(),
        date: parts[7]?.trim(),
      });
    }
  }
  return { map, lines };
}

async function verifyAll() {
  console.log('='.repeat(90));
  console.log('TASK 8A: DETAILED FORENSIC VERIFICATION OF NEXT 5 CANDIDATE SCHEMES');
  console.log('='.repeat(90));

  const { map: amfiMap, lines: allAmfiLines } = parseAmfiFeed();

  for (const s of schemesToVerify) {
    console.log(`\n${'#'.repeat(30)} SCHEME ${s.code} ${'#'.repeat(30)}`);
    const amfi = amfiMap.get(s.code);

    console.log(`\n[1] AMFI MASTER RECORD (NAVAll.txt):`);
    console.log(`  - Scheme Code: ${s.code}`);
    console.log(`  - Scheme Name: "${amfi?.schemeName}"`);
    console.log(`  - ISIN 1: ${amfi?.isin1}`);
    console.log(`  - ISIN 2: ${amfi?.isin2}`);
    console.log(`  - Plan: ${amfi?.plan}`);
    console.log(`  - Option: ${amfi?.option}`);
    console.log(`  - Latest NAV: ${amfi?.nav} (as of ${amfi?.date})`);
    console.log(`  - Raw: "${amfi?.raw}"`);

    // Search for other share classes in AMFI
    console.log(`\n[1b] OTHER SHARE CLASSES IN AMFI FOR THIS SCHEME:`);
    const nameSearchKey = amfi?.schemeName?.toLowerCase();
    for (const l of allAmfiLines) {
      const p = l.split(';');
      if (p.length >= 6) {
        const n = p[3]?.trim()?.toLowerCase();
        if (n && (n === nameSearchKey || n.includes(nameSearchKey))) {
          console.log(`    - Code ${p[0]}: ${p[3]} | ${p[4]} | ${p[5]} | ISIN: ${p[1]}`);
        }
      }
    }

    // File metadata
    const filePath = path.join(dir, s.file);
    const fileExists = fs.existsSync(filePath);
    console.log(`\n[2] LOCAL FILE & SOURCE AUDIT:`);
    console.log(`  - File Name: ${s.file}`);
    console.log(`  - Exists: ${fileExists}`);
    console.log(`  - Official Source Portal: ${s.officialUrl}`);
    if (fileExists) {
      const { size, sha256 } = getFileHash(filePath);
      console.log(`  - File Size: ${size.toLocaleString()} bytes`);
      console.log(`  - SHA-256 Hash: ${sha256}`);
    } else {
      console.error(`  FAIL: File not found at ${filePath}`);
      continue;
    }

    // Inspect workbook
    const wb = xlsx.readFile(filePath);
    console.log(`\n[3] WORKBOOK STRUCTURE:`);
    console.log(`  - Sheets in Workbook:`, wb.SheetNames);
    console.log(`  - Target Sheet: "${s.sheet}" (Exists: ${wb.SheetNames.includes(s.sheet)})`);

    const ws = wb.Sheets[s.sheet];
    if (!ws) {
      console.error(`  FAIL: Sheet "${s.sheet}" missing from workbook!`);
      continue;
    }

    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`  - Total Rows in Sheet: ${rows.length}`);
    console.log(`\n[4] WORKBOOK HEADER & SCHEME IDENTITY:`);
    for (let r = 0; r < Math.min(15, rows.length); r++) {
      const nonNull = (rows[r] || []).filter(c => c !== null && c !== undefined && String(c).trim() !== '');
      if (nonNull.length > 0) {
        console.log(`    Row ${r}:`, nonNull.slice(0, 6));
      }
    }

    // Analyze Holdings Rows
    console.log(`\n[5] HOLDINGS DATA EXTRACTION & ANALYSIS:`);
    let headerRowIdx = -1;
    let isinColIdx = -1;
    let nameColIdx = -1;
    let qtyColIdx = -1;
    let mktValColIdx = -1;
    let pctColIdx = -1;
    let sectorColIdx = -1;

    for (let r = 0; r < Math.min(25, rows.length); r++) {
      const row = (rows[r] || []).map(c => String(c || '').toLowerCase().trim());
      const hasIsin = row.some((c, idx) => {
        if (c === 'isin' || c.includes('isin')) { isinColIdx = idx; return true; }
        return false;
      });
      const hasName = row.some((c, idx) => {
        if (c.includes('name of the instrument') || c.includes('name of instrument') || c.includes('issuer') || c === 'instrument') {
          nameColIdx = idx; return true;
        }
        return false;
      });
      const hasPct = row.some((c, idx) => {
        if (c.includes('% to') || c.includes('percentage') || c.includes('% of nav') || c.includes('% to aum') || c === '% to net assets') {
          pctColIdx = idx; return true;
        }
        return false;
      });
      if (hasIsin && (hasName || hasPct)) {
        headerRowIdx = r;
        // find qty, mktVal, sector
        row.forEach((c, idx) => {
          if (c.includes('quantity') || c.includes('qty')) qtyColIdx = idx;
          if (c.includes('market') || c.includes('fair value') || c.includes('mkt val')) mktValColIdx = idx;
          if (c.includes('industry') || c.includes('rating') || c.includes('sector')) sectorColIdx = idx;
        });
        break;
      }
    }

    console.log(`  - Detected Header Row: ${headerRowIdx}`);
    console.log(`  - Column Indices -> ISIN: ${isinColIdx}, Name: ${nameColIdx}, Qty: ${qtyColIdx}, MktVal: ${mktValColIdx}, %NAV: ${pctColIdx}, Sector: ${sectorColIdx}`);

    const extractedHoldings = [];
    let sumPercentage = 0;
    let validIsinCount = 0;
    let syntheticCount = 0;
    let cashWeight = 0;
    let debtWeight = 0;
    let equityWeight = 0;

    for (let r = headerRowIdx + 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const rawIsin = String(row[isinColIdx] || '').trim();
      const rawName = String(row[nameColIdx] || '').trim();
      let rawPct = row[pctColIdx];

      if (!rawIsin && !rawName) continue;
      // Skip subheaders / total rows
      if (rawName.toLowerCase().startsWith('total') || rawName.toLowerCase().includes('grand total') || rawName.toLowerCase().includes('net assets')) {
        continue;
      }

      let pctVal = 0;
      if (typeof rawPct === 'number') {
        // Some Excels store 0.052 for 5.2% or 5.2 directly
        pctVal = rawPct > 1 ? rawPct : rawPct * 100;
      } else if (typeof rawPct === 'string') {
        const cleanStr = rawPct.replace('%', '').trim();
        const parsed = parseFloat(cleanStr);
        if (!isNaN(parsed)) {
          pctVal = parsed > 1 ? parsed : parsed * 100;
        }
      }

      if (rawIsin.startsWith('INE') || rawIsin.startsWith('INF') || rawIsin.startsWith('IN0') || rawIsin.startsWith('US') || /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(rawIsin)) {
        validIsinCount++;
      } else if (rawIsin) {
        syntheticCount++;
      }

      if (pctVal > 0) {
        sumPercentage += pctVal;
      }

      extractedHoldings.push({
        rowIdx: r,
        isin: rawIsin || 'N/A',
        name: rawName,
        qty: row[qtyColIdx],
        mktVal: row[mktValColIdx],
        pct: pctVal,
        sector: row[sectorColIdx] || 'N/A',
      });
    }

    console.log(`  - Extracted Holdings Count: ${extractedHoldings.length}`);
    console.log(`  - Valid Standard ISINs: ${validIsinCount}`);
    console.log(`  - Other/Synthetic Identifiers: ${syntheticCount}`);
    console.log(`  - Calculated Total Percentage: ${sumPercentage.toFixed(3)}%`);

    console.log(`\n[6] SAMPLE TOP 5 HOLDINGS:`);
    const sorted = [...extractedHoldings].sort((a, b) => b.pct - a.pct);
    sorted.slice(0, 5).forEach((h, idx) => {
      console.log(`    ${idx + 1}. [${h.isin}] ${h.name} | ${h.sector} | Qty: ${h.qty} | MktVal: ${h.mktVal} | ${h.pct.toFixed(2)}%`);
    });
  }
}

verifyAll();
