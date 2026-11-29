/**
 * Canonical Fund Family Grouping Utility
 * 
 * Safely groups AMFI scheme variants into distinct underlying fund families.
 * Strict rules:
 * - Never merge distinct close-ended series (Series 1 vs Series 2)
 * - Never merge distinct solution-oriented strategies (Aggressive Plan vs Conservative Plan vs Dynamic Plan)
 * - Never merge distinct benchmarks (BSE Sensex Plan vs Nifty 50 Plan)
 * - Never merge segregated portfolios into main fund
 * - Safely consolidate trailing option suffixes (ETF - Growth vs ETF - IDCW)
 * - Safely consolidate irregular whitespace within fund names
 */

/**
 * Normalizes scheme name into its canonical fund family name.
 * @param {string} rawName 
 * @returns {string}
 */
export function extractFundFamilyName(rawName) {
  if (!rawName) return '';
  let name = String(rawName).trim();

  // Replace non-standard dashes and collapse whitespace
  name = name.replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();

  // 1. Strip trailing ETF option suffixes: e.g. "ETF - Growth", "ETF-IDCW"
  if (/ETF\s*[-]?\s*(Growth|IDCW|Dividend|Bonus)(\s*Option)?$/i.test(name)) {
    name = name.replace(/\s*[-]?\s*(Growth|IDCW|Dividend|Bonus)(\s*Option)?$/i, '').trim();
    return name;
  }

  // 2. Strip trailing option suffixes: e.g. " - Dividend Option", " - Div. Option", " - Cash Option", " - Growth Option", " - IDCW Option", " - Dividend"
  if (/[-–—]\s*(?:Growth|IDCW|Dividend|Bonus|Div\.|Cash)(?:\s*Option)?$/i.test(name)) {
    name = name.replace(/[-–—]\s*(?:Growth|IDCW|Dividend|Bonus|Div\.|Cash)(?:\s*Option)?$/i, '').trim();
    return name;
  }

  // 3. Strip trailing plan+option suffixes: e.g. "Fund - Direct Plan - Growth"
  if (/\b(Fund|Scheme|FOF|ETF)\s*[-]\s*(Direct\s*Plan|Regular\s*Plan|Direct|Regular)?\s*[-]?\s*(Growth|IDCW|Dividend|Bonus)(\s*Option|\s*Payout|\s*Reinvestment)?$/i.test(name)) {
    name = name.replace(/\s*[-]\s*(Direct\s*Plan|Regular\s*Plan|Direct|Regular)?\s*[-]?\s*(Growth|IDCW|Dividend|Bonus)(\s*Option|\s*Payout|\s*Reinvestment)?$/i, '').trim();
    return name;
  }

  return name;
}

/**
 * SQL snippet for canonical family name in PostgreSQL
 */
export const SQL_CANONICAL_FAMILY_NAME = `
  TRIM(REGEXP_REPLACE(
    REGEXP_REPLACE(
      REGEXP_REPLACE(
        m.scheme_name, 
        '[[:space:]]*[-–—][[:space:]]*(Growth|IDCW|Dividend|Bonus)([[:space:]]*Option)?$', 
        '', 
        'i'
      ),
      '[[:space:]]*[-–—][[:space:]]*(Div\\.|Cash)[[:space:]]*Option$', 
      '', 
      'i'
    ),
    '[[:space:]]+', 
    ' ', 
    'g'
  ))
`;
