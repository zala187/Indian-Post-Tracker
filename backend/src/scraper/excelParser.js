// Universal Excel Disclosure Parser for Indian Mutual Fund Portfolios
import xlsx from 'xlsx';
import { parsePortfolioDate } from './dateUtils.js';

function normalizeHeaderCell(cell) {
  if (cell === null || cell === undefined) return '';
  return String(cell)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function detectAssetType(sectionName, instrumentName, isin = '') {
  const s = (sectionName || '').toLowerCase();
  const name = (instrumentName || '').toLowerCase();
  const cleanIsin = (isin || '').toString().trim().toUpperCase();

  if (
    s.includes('derivative') ||
    s.includes('futures') ||
    s.includes('options') ||
    name.includes(' futures') ||
    name.includes(' options') ||
    name.includes('index future') ||
    name.includes('stock future')
  ) {
    return 'CASH_EQUIVALENT'; // Handled under synthetic cash/derivatives
  }

  if (
    s.includes('foreign') ||
    s.includes('overseas') ||
    name.includes('alphabet') ||
    name.includes('microsoft') ||
    name.includes('amazon') ||
    name.includes('nasdaq') ||
    name.includes('epam') ||
    name.includes('meta platforms')
  ) {
    if (name.includes('etf') || name.includes('fund') || name.includes('mutual fund')) {
      return 'MUTUAL_FUND_UNIT';
    }
    return 'EQUITY';
  }

  if (
    cleanIsin === 'SYN-TREPS-MKT' ||
    cleanIsin === 'SYN-NET-RECEIVABLES' ||
    cleanIsin === 'SYN-RBI-REV-REPO' ||
    cleanIsin.startsWith('SYN-CASH') ||
    s.includes('treps') ||
    s.includes('repo') ||
    s.includes('cash') ||
    s.includes('current asset') ||
    s.includes('net receivables') ||
    name.includes('treps') ||
    name.includes('reverse repo') ||
    name.includes('triparty') ||
    name.includes('net current') ||
    name.includes('receivable') ||
    name.includes('payable') ||
    name.includes('margin amount') ||
    name.includes('cash margin') ||
    name.includes('clearing corp') ||
    name.includes('ccil')
  ) {
    return 'CASH_EQUIVALENT';
  }

  if (
    cleanIsin.startsWith('IN00') ||
    s.includes('debt') ||
    s.includes('treasury') ||
    s.includes('government') ||
    s.includes('g-sec') ||
    s.includes('sovereign') ||
    s.includes('bonds') ||
    s.includes('ncd') ||
    s.includes('debenture') ||
    name.includes('t-bill') ||
    name.includes('tbill') ||
    name.includes('treasury bill') ||
    name.includes('gs 20') ||
    name.includes('sovereign bond') ||
    name.includes('goi') ||
    name.includes('ncd')
  ) {
    return 'DEBT';
  }

  // Standard listed corporate equities with INE prefix (e.g. Devyani, Bata, Reliance, Infosys)
  if (cleanIsin.startsWith('INE') && !name.includes(' etf') && !name.includes(' fund')) {
    return 'EQUITY';
  }

  if (
    cleanIsin.startsWith('INF') ||
    name.includes('etf') ||
    name.includes('fund of fund') ||
    (s.includes('mutual fund') && (name.includes('fund') || name.includes('growth') || name.includes('direct')))
  ) {
    return 'MUTUAL_FUND_UNIT';
  }

  return 'EQUITY';
}

function isEndOfPortfolio(name) {
  if (!name) return false;
  const str = String(name).trim();
  if (
    /(?:^|\b)(grand\s*total|performance\s+of\s+scheme|scheme\s+performance|past\s+performance|since\s+inception|additional\s+notes)\b/i.test(
      str
    )
  ) {
    return true;
  }
  return false;
}

function isSubtotalOrSummaryRow(name) {
  if (!name) return true;
  const str = String(name).trim();
  if (!str) return true;

  if (
    /(?:^|\b)(sub\s*[-]?\s*total|total|grand\s*total|net\s*assets|total\s+net\s+assets|portfolio\s+total)\b/i.test(
      str
    )
  ) {
    return true;
  }
  if (/^[A-Z0-9]\)\s*(?:listed|unlisted|privately|awaiting|equity|debt)/i.test(str)) {
    return true;
  }
  if (
    str.toLowerCase().startsWith('(a)') ||
    str.toLowerCase().startsWith('(b)') ||
    str.toLowerCase().startsWith('(c)')
  ) {
    return true;
  }
  if (
    str.toUpperCase() === 'EQUITY & EQUITY RELATED' ||
    str.toUpperCase() === 'DEBT INSTRUMENTS' ||
    str.toUpperCase() === 'MONEY MARKET INSTRUMENTS' ||
    str.toUpperCase() === 'OTHERS'
  ) {
    return true;
  }
  return false;
}

function validateAndNormalizeIsin(isinRaw, securityName, sectionName = '') {
  const cleanIsin = (isinRaw || '').toString().trim().toUpperCase();
  const cleanName = (securityName || '').toString().trim();
  const nameLower = cleanName.toLowerCase();
  const s = (sectionName || '').toLowerCase();

  // 1. Standard 12-character alphanumeric ISIN (e.g. INE040A01034, IN0020230085, INF879001027)
  if (/^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(cleanIsin)) {
    return cleanIsin;
  }

  // 2. Known money-market & cash identifiers
  if (cleanIsin === 'IN-CASH-TREPS' || nameLower.includes('treps') || cleanIsin === 'SYN-TREPS-MKT') {
    return 'SYN-TREPS-MKT';
  }
  if (
    cleanIsin === 'SYN-NET-RECEIVABLES' ||
    nameLower.includes('net receivable') ||
    nameLower.includes('net payable') ||
    nameLower.includes('net current asset') ||
    nameLower.includes('current assets')
  ) {
    return 'SYN-NET-RECEIVABLES';
  }
  if (cleanIsin === 'IN-CASH-REPO' || nameLower.includes('reverse repo') || nameLower.includes('repo')) {
    return 'SYN-RBI-REV-REPO';
  }

  // 3. Foreign equities
  if (s.includes('foreign') || nameLower.includes('alphabet') || nameLower.includes('microsoft')) {
    const sanitized = cleanName.replace(/[^A-Z0-9]/gi, '').slice(0, 10).toUpperCase();
    return `SYN-US-${sanitized || 'FOREIGN'}`;
  }

  // 4. Fallback deterministic synthetic ISIN using name prefix + hash to prevent collisions
  const cleanChars = cleanName.replace(/[^A-Z0-9]/gi, '').toUpperCase();
  const prefix = cleanChars.slice(0, 8) || 'INSTRUMENT';
  // Fast 4-char djb2-like hash for deterministic differentiation
  let hashVal = 0;
  for (let i = 0; i < cleanName.length; i++) {
    hashVal = ((hashVal << 5) - hashVal + cleanName.charCodeAt(i)) | 0;
  }
  const hashHex = (Math.abs(hashVal) % 65536).toString(16).padStart(4, '0').toUpperCase();
  return `SYN-${prefix}-${hashHex}`;
}

function parseNumericCell(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return null;
    return val === 0 ? 0 : val;
  }
  let str = String(val).trim().replace(/,/g, '');
  if (!str) return null;

  // Handle accounting format e.g. "(120.14)" -> -120.14
  if (/^\((.*)\)$/.test(str)) {
    str = '-' + str.slice(1, -1).trim();
  }

  const parsed = parseFloat(str);
  if (!Number.isFinite(parsed)) return null;
  return parsed === 0 ? 0 : parsed;
}

export function parseDisclosureWorkbook(filePathOrBuffer, options = {}) {
  const workbook =
    filePathOrBuffer && typeof filePathOrBuffer === 'object' && filePathOrBuffer.Sheets
      ? filePathOrBuffer
      : typeof filePathOrBuffer === 'string'
        ? xlsx.readFile(filePathOrBuffer)
        : xlsx.read(filePathOrBuffer, { type: 'buffer' });

  const allSheetNames = workbook.SheetNames || [];
  if (allSheetNames.length === 0) {
    throw new Error('Workbook contains zero sheets.');
  }

  let selectedSheetName = allSheetNames[0];
  if (options.sheetName) {
    if (allSheetNames.includes(options.sheetName)) {
      selectedSheetName = options.sheetName;
    } else {
      throw new Error(
        `Requested sheet "${options.sheetName}" not found in workbook. Available: ${allSheetNames.join(', ')}`
      );
    }
  }

  const worksheet = workbook.Sheets[selectedSheetName];
  const rawData = xlsx.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

  const metadata = {
    amcName: null,
    schemeName: null,
    disclosureDate: options.defaultPortfolioMonth || null,
    sheetName: selectedSheetName,
    availableSheets: allSheetNames,
  };

  let headerRowIndex = -1;
  const colMap = {
    name: -1,
    isin: -1,
    sector: -1,
    quantity: -1,
    value: -1,
    percentage: -1,
    rating: -1,
  };

  let valueUnitMultiplier = 1;

  // Scan up to first 25 rows to detect headers and preamble
  for (let r = 0; r < Math.min(25, rawData.length); r++) {
    const row = rawData[r];
    if (!row || !Array.isArray(row)) continue;

    for (let c = 0; c < row.length; c++) {
      const cell = normalizeHeaderCell(row[c]);
      if (!cell) continue;

      if (
        cell.includes('name of the instrument') ||
        cell.includes('name of instrument') ||
        cell.includes('security name') ||
        cell.includes('company name') ||
        cell === 'instrument'
      ) {
        colMap.name = c;
      }
      if (cell.includes('isin')) {
        colMap.isin = c;
      }
      if (cell.includes('industry') || cell.includes('sector')) {
        colMap.sector = c;
      }
      if (cell.includes('quantity') || cell === 'qty') {
        colMap.quantity = c;
      }
      if (
        cell.includes('market value') ||
        cell.includes('fair value') ||
        cell.includes('mkt val') ||
        cell.includes('value (rs') ||
        cell.includes('value in') ||
        cell.includes('market/fair value')
      ) {
        colMap.value = c;
        if (cell.includes('lakh') || cell.includes('lac')) {
          valueUnitMultiplier = 100000;
        } else if (cell.includes('crore') || cell.includes('cr')) {
          valueUnitMultiplier = 10000000;
        }
      }
      if (
        cell.includes('% to nav') ||
        cell.includes('% of nav') ||
        cell.includes('% to net asset') ||
        cell.includes('% of net asset') ||
        cell.includes('% to aum') ||
        cell.includes('% of aum') ||
        cell.includes('% holding') ||
        cell.includes('weight')
      ) {
        colMap.percentage = c;
      }
      if (cell.includes('rating') && !cell.includes('industry')) {
        colMap.rating = c;
      }
    }

    if (colMap.name !== -1 && (colMap.isin !== -1 || colMap.percentage !== -1)) {
      headerRowIndex = r;
      break;
    } else {
      // Preamble metadata scanning
      const rowText = row
        .filter((c) => String(c).trim() !== '')
        .map((c) => String(c).trim())
        .join(' ');

      if (rowText.toLowerCase().includes('as on') || rowText.toLowerCase().includes('portfolio as')) {
        const parsedDate = parsePortfolioDate(rowText) || parsePortfolioDate(row.find((c) => parsePortfolioDate(c)));
        if (parsedDate) metadata.disclosureDate = parsedDate;
      }
      if (
        (rowText.toLowerCase().includes('mutual fund') ||
          rowText.toLowerCase().includes('asset management')) &&
        !metadata.amcName
      ) {
        metadata.amcName = rowText;
      }
    }
  }

  // Fallback defaults if header row not identified
  if (headerRowIndex === -1) {
    headerRowIndex = 0;
    colMap.name = 1;
    colMap.isin = 2;
    colMap.sector = 3;
    colMap.quantity = 4;
    colMap.value = 5;
    colMap.percentage = 6;
  }

  // Fallback date detection
  if (!metadata.disclosureDate) {
    metadata.disclosureDate = options.defaultPortfolioMonth || '2026-09-30';
  }

  const holdings = [];
  let currentSection = 'EQUITY';

  for (let r = headerRowIndex + 1; r < rawData.length; r++) {
    const row = rawData[r];
    if (!row || !Array.isArray(row)) continue;

    const rawName = colMap.name !== -1 ? row[colMap.name] : null;
    const nameStr = rawName !== null && rawName !== undefined ? String(rawName).trim() : '';

    if (!nameStr) continue;

    // Detect if we reached the end of the holdings table (e.g. Grand Total, Derivatives, Performance notes)
    if (isEndOfPortfolio(nameStr)) {
      break;
    }

    // Detect section headers
    if (
      nameStr.toUpperCase().includes('EQUITY & EQUITY') ||
      nameStr.toUpperCase().includes('DEBT') ||
      nameStr.toUpperCase().includes('TREPS') ||
      nameStr.toUpperCase().includes('CASH') ||
      nameStr.toUpperCase().includes('MUTUAL FUND')
    ) {
      currentSection = nameStr;
    }

    // Skip summary / subtotal rows
    if (isSubtotalOrSummaryRow(nameStr)) {
      continue;
    }

    const rawIsin = colMap.isin !== -1 ? row[colMap.isin] : null;
    const rawSector = colMap.sector !== -1 ? row[colMap.sector] : null;
    const rawQty = colMap.quantity !== -1 ? row[colMap.quantity] : null;
    const rawVal = colMap.value !== -1 ? row[colMap.value] : null;
    const rawPct = colMap.percentage !== -1 ? row[colMap.percentage] : null;
    const rawRating = colMap.rating !== -1 ? row[colMap.rating] : null;

    const numVal = parseNumericCell(rawVal);
    const numPct = parseNumericCell(rawPct);
    const numQty = parseNumericCell(rawQty);

    // If both market value and percentage are missing or zero, skip noise row
    if (numVal === null && numPct === null) {
      continue;
    }

    const isin = validateAndNormalizeIsin(rawIsin, nameStr, currentSection);
    const assetType = detectAssetType(currentSection, nameStr, isin);

    const marketValueInInr =
      numVal !== null ? Math.round(numVal * valueUnitMultiplier * 100) / 100 : 0;
    const percentageOfNav = numPct !== null ? numPct : 0;

    holdings.push({
      isin,
      name: nameStr,
      sector: rawSector ? String(rawSector).trim() : null,
      assetType,
      creditRating: rawRating ? String(rawRating).trim() : null,
      quantity: numQty !== null ? numQty : null,
      marketValueInInr,
      percentageOfNav,
      portfolioMonth: metadata.disclosureDate,
    });
  }

  // Detect if percentages were expressed as fractions (e.g. 0.0829 instead of 8.29%)
  const maxPct = holdings.reduce(
    (max, h) => (h.percentageOfNav > max ? h.percentageOfNav : max),
    0
  );

  const isFractionalScale = maxPct > 0 && maxPct <= 1.05;

  const normalizedHoldings = holdings
    .map((h) => {
      let finalPct = h.percentageOfNav;
      if (isFractionalScale && finalPct !== null) {
        finalPct = finalPct * 100;
      }
      finalPct = Math.round(finalPct * 1000) / 1000;

      // Sanity clamp to prevent Postgres DECIMAL(6,3) overflow (-999.999 to 999.999)
      if (finalPct > 999.999) finalPct = 999.999;
      if (finalPct < -999.999) finalPct = -999.999;

      return {
        ...h,
        percentageOfNav: finalPct,
      };
    })
    .filter((h) => h.percentageOfNav !== 0 || h.marketValueInInr !== 0);

  // Extract scheme-level metadata (disclosed AUM, Benchmark, and Turnover Ratio) from the workbook sheet
  let disclosedAumCrores = null;
  let benchmark = null;
  let turnoverRatio = null;

  for (let r = 0; r < rawData.length; r++) {
    const row = rawData[r] || [];
    const line = row.filter((c) => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');

    // Grand Total / Net Assets AUM
    if (!disclosedAumCrores && /(?:^|\b)(grand\s*total|total\s+net\s+assets|net\s+assets|portfolio\s+total)\b/i.test(line)) {
      for (const cell of row) {
        const val = typeof cell === 'number' ? cell : parseFloat(String(cell).replace(/,/g, ''));
        if (!isNaN(val) && val > 0) {
          if (valueUnitMultiplier === 10000000) {
            // Already in Crores
            disclosedAumCrores = Math.round(val * 10000) / 10000;
            break;
          } else if (val > 100) {
            // Indian AMC disclosures report in Rs. Lakhs; divide by 100 to get Crores
            disclosedAumCrores = Math.round((val / 100) * 10000) / 10000;
            break;
          }
        }
      }
    }

    // Benchmark
    if (!benchmark) {
      let bmkMatch = line.match(/BENCHMARK\s*(?:NAME)?\s*[-:]\s*([^\r\n|]+)/i);
      if (bmkMatch) {
        benchmark = bmkMatch[1].trim();
      } else {
        bmkMatch = line.match(/(?:Portfolio\s+Benchmark|Benchmark Name)\s*[:"]\s*([^"|\r\n]+)/i);
        if (bmkMatch) {
          benchmark = bmkMatch[1].replace(/"/g, '').trim();
        } else if (/AMFI Tier 1 Benchmark/i.test(line) && rawData[r + 1]) {
          const nextLine = (rawData[r + 1] || []).join(' ');
          const parenMatch = nextLine.match(/\(([^)]+)\)/);
          if (parenMatch) benchmark = parenMatch[1].trim();
        }
      }
    }

    // Portfolio Turnover Ratio (Only if officially and unambiguously disclosed in statutory % unit)
    if (turnoverRatio === null) {
      const ptrMatch = line.match(/portfolio\s+turnover\s+ratio\s*:\s*([\d.]+)\s*%/i);
      if (ptrMatch) {
        const val = parseFloat(ptrMatch[1]);
        if (!isNaN(val)) {
          turnoverRatio = val;
        }
      }
    }
  }

  // Fallback PPFCF benchmark if explicit header was structured differently
  if (!benchmark) {
    for (let r = 0; r < rawData.length; r++) {
      const line = (rawData[r] || []).join(' ');
      if (line.includes('Nifty 500 (TRI)') || line.includes('Nifty 500 TRI')) {
        benchmark = 'NIFTY 500 TRI';
        break;
      }
    }
  }

  if (!benchmark && options.benchmark) {
    benchmark = options.benchmark;
  }
  if (benchmark) {
    benchmark = benchmark.replace(/\s+/g, ' ').trim().toUpperCase();
  }

  if (!disclosedAumCrores && normalizedHoldings.length > 0) {
    const sumVal = normalizedHoldings.reduce((sum, h) => sum + (h.marketValueInInr || 0), 0);
    if (sumVal > 0) {
      disclosedAumCrores = Math.round((sumVal / 10000000) * 10000) / 10000;
    }
  }

  metadata.disclosedAumCrores = disclosedAumCrores;
  metadata.benchmark = benchmark;
  metadata.turnoverRatio = turnoverRatio;
  metadata.expenseRatio = options.expenseRatio !== undefined ? options.expenseRatio : null;

  return {
    metadata,
    holdings: normalizedHoldings,
  };
}
