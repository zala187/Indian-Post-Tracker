// Date utilities for Indian Mutual Fund disclosures & AMFI feeds

const MONTH_MAP = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
  january: '01', february: '02', march: '03', april: '04', may: '05', june: '06',
  july: '07', august: '08', september: '09', october: '10', november: '11', december: '12',
  sept: '09',
};

/**
 * Validates whether a string is a valid ISO date: YYYY-MM-DD
 */
export function isValidDateString(str) {
  if (!str || typeof str !== 'string') return false;
  const match = str.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;

  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);

  if (year < 1990 || year > 2099) return false;
  if (month < 1 || month > 12) return false;

  const daysInMonth = new Date(year, month, 0).getDate();
  return day >= 1 && day <= daysInMonth;
}

/**
 * Parses an AMFI date string e.g. "04-Nov-2026" or "30-Sep-2026" into YYYY-MM-DD
 */
export function parseAmfiDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  const parts = trimmed.split('-');
  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const monthKey = parts[1].toLowerCase();
    const month = MONTH_MAP[monthKey] || parts[1].padStart(2, '0');
    const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
    const candidate = `${year}-${month}-${day}`;
    return isValidDateString(candidate) ? candidate : null;
  }
  return null;
}

/**
 * Converts an Excel serial date number (e.g. 45565) to YYYY-MM-DD
 */
export function excelSerialToDate(serial) {
  const num = typeof serial === 'number' ? serial : parseFloat(serial);
  if (isNaN(num) || num < 20000 || num > 70000) return null;
  // Excel epoch: Dec 30 1899
  const d = new Date(Math.round((num - 25569) * 86400 * 1000));
  if (isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

/**
 * Returns the last day of the calendar month for given year and month (1-based)
 */
export function getLastDayOfMonth(year, month) {
  const y = parseInt(year, 10);
  const m = parseInt(month, 10);
  const lastDay = new Date(y, m, 0).getDate();
  return `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
}

/**
 * Parses portfolio disclosure dates from diverse textual formats:
 * - "September 30, 2026", "30-Sep-2026", "30/09/2026", "2026-09-30", "30-Sep-26"
 * - Excel serial number
 */
export function parsePortfolioDate(text) {
  if (text === null || text === undefined) return null;
  if (typeof text === 'number') {
    return excelSerialToDate(text);
  }

  const str = String(text).trim();
  if (!str) return null;

  // Direct ISO format: YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(str) && isValidDateString(str)) {
    return str;
  }

  // DD-MMM-YYYY or DD-MMM-YY e.g. 30-Sep-2026, 30-Sep-26
  const dmyMatch = str.match(/\b(\d{1,2})[-/]([A-Za-z]{3,9})[-/](\d{2,4})\b/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, '0');
    const monthKey = dmyMatch[2].toLowerCase();
    const month = MONTH_MAP[monthKey];
    let year = dmyMatch[3];
    if (year.length === 2) year = `20${year}`;
    if (month) {
      const candidate = `${year}-${month}-${day}`;
      if (isValidDateString(candidate)) return candidate;
    }
  }

  // "September 30, 2026", "Sep 30, 2026", or "Sep 30,2026"
  const mdyMatch = str.match(/\b([A-Za-z]{3,9})\s+(\d{1,2})(?:st|nd|rd|th)?(?:\s*,\s*|\s+)(\d{4})\b/i);
  if (mdyMatch) {
    const monthKey = mdyMatch[1].toLowerCase();
    const month = MONTH_MAP[monthKey];
    const day = mdyMatch[2].padStart(2, '0');
    const year = mdyMatch[3];
    if (month) {
      const candidate = `${year}-${month}-${day}`;
      if (isValidDateString(candidate)) return candidate;
    }
  }

  // "30 September 2026" or "30th September 2026"
  const dMonthYearMatch = str.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\s+(\d{4})\b/i);
  if (dMonthYearMatch) {
    const day = dMonthYearMatch[1].padStart(2, '0');
    const monthKey = dMonthYearMatch[2].toLowerCase();
    const month = MONTH_MAP[monthKey];
    const year = dMonthYearMatch[3];
    if (month) {
      const candidate = `${year}-${month}-${day}`;
      if (isValidDateString(candidate)) return candidate;
    }
  }

  // Number string representing Excel serial
  const num = parseFloat(str);
  if (!isNaN(num) && num > 20000 && num < 70000) {
    return excelSerialToDate(num);
  }

  return null;
}
