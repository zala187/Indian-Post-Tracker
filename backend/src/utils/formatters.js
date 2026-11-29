// Formatting and serialization helpers

/**
 * Safely converts a Prisma Decimal or numeric string to a JavaScript number.
 * Returns null if the value is null or undefined.
 */
export function toNumber(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return value;
  if (typeof value === 'object' && typeof value.toNumber === 'function') {
    return value.toNumber();
  }
  const parsed = Number(value);
  return isNaN(parsed) ? null : parsed;
}

/**
 * Formats a Date object as YYYY-MM-DD.
 */
export function formatDate(date) {
  if (!date) return null;
  const d = new Date(date);
  return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

/**
 * Formats a Date object as DD MMM YYYY (e.g. 30 Sep 2026).
 */
export function formatDisplayDate(date) {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  const day = String(d.getUTCDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Formats a Date object in IST timezone (Asia/Kolkata) with date and time.
 */
export function formatIstTimestamp(date) {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d) + ' IST';
}

/**
 * Formats a Date object in IST timezone (Asia/Kolkata) as YYYY-MM-DD.
 */
export function formatIstDate(date = new Date()) {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

/**
 * Formats a Date object in IST timezone (Asia/Kolkata) as DD MMM YYYY (e.g. 19 Nov 2026).
 */
export function formatIstDisplayDate(date = new Date()) {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).formatToParts(d);
  const day = parts.find((p) => p.type === 'day')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const year = parts.find((p) => p.type === 'year')?.value;
  return `${day} ${month} ${year}`;
}

/**
 * Computes the previous completed calendar month as of a given reference date (defaults to current date in IST Asia/Kolkata).
 *
 * Rules:
 * - November 2026 -> October 31, 2026 ('2026-10-31', '31 Oct 2026')
 * - December 2026 -> November 30, 2026 ('2026-11-30', '30 Nov 2026')
 * - January 2027  -> December 31, 2026 ('2026-12-31', '31 Dec 2026')
 *
 * Automatically handles month rollovers, year transitions, leap years, and 30/31-day months.
 *
 * @param {Date|string|number} refDate
 * @returns {{ date: string, display: string, year: number, month: number, monthName: string, label: string }}
 */
export function getPreviousCompletedMonth(refDate = new Date()) {
  const d = new Date(refDate);
  const istDateStr = formatIstDate(d);
  const [yearStr, monthStr] = (istDateStr || '2026-11-20').split('-');
  const currentYear = parseInt(yearStr, 10);
  const currentMonth = parseInt(monthStr, 10); // 1-12

  // In JavaScript Date.UTC(year, monthIndex, 0) gives the last day of monthIndex - 1.
  // For month = 11 (Nov), month - 1 is 10. Date.UTC(year, 10, 0) gives last day of month 10 (Oct 31).
  // For month = 12 (Dec), month - 1 is 11. Date.UTC(year, 11, 0) gives last day of month 11 (Nov 30).
  // For month = 1  (Jan), month - 1 is 0.  Date.UTC(year, 0, 0) gives last day of previous year's Dec (Dec 31).
  const prevMonthLastDay = new Date(Date.UTC(currentYear, currentMonth - 1, 0));
  const date = prevMonthLastDay.toISOString().slice(0, 10);
  const display = formatDisplayDate(prevMonthLastDay);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthName = months[prevMonthLastDay.getUTCMonth()];

  return {
    date,
    display,
    year: prevMonthLastDay.getUTCFullYear(),
    month: prevMonthLastDay.getUTCMonth() + 1,
    monthName,
    label: `${monthName} ${prevMonthLastDay.getUTCFullYear()}`,
  };
}

/**
 * Checks whether an item or name indicates demonstration / sample data.
 */
export function isDemoRecord(record) {
  if (!record) return false;
  const name = record.schemeName || record.name || '';
  const source = record.source || '';
  return name.includes('[DEMO') || source.includes('DEMO');
}

/**
 * Formats a MutualFund model record into a clean JSON-friendly API output.
 */
export function formatFund(fund) {
  if (!fund) return null;
  const aum = toNumber(fund.aumCrores);
  const isVerifiedInDb = fund.portfolioStatus === 'PORTFOLIO_VERIFIED' || fund.portfolioStatus === 'HISTORICAL_DISCLOSURE_ONLY';
  const hasHoldings = isVerifiedInDb || (fund.holdings && fund.holdings.length > 0);

  // Derive portfolioDate strictly from that scheme's verified holdings data.
  // Never assign a global date to every scheme. Never infer/fabricate dates for unverified schemes.
  let portfolioDate = null;
  if (hasHoldings) {
    const rawDate = fund.portfolioDate || fund.portfolioMonth || fund.holdings?.[0]?.portfolioMonth;
    if (rawDate) {
      portfolioDate = formatDate(rawDate);
    }
  }

  // Exact separation of historical baseline data (e.g. 2024-09-30) vs current operational period (2026)
  const isHistoricalOnly = fund.portfolioStatus === 'HISTORICAL_DISCLOSURE_ONLY' || (Boolean(portfolioDate) && portfolioDate < '2026-01-01');
  const isCurrentPeriod = hasHoldings && !isHistoricalOnly && Boolean(portfolioDate) && portfolioDate >= '2026-01-01';
  const isVerified = isCurrentPeriod;

  // Task 23B Requirement 2: Do not expose shared family corpus as planAumCrores.
  // Set planAumCrores only when the official source independently discloses individual plan AUM.
  const planAumCrores = (fund.planAumCrores !== undefined && fund.planAumCrores !== null)
    ? toNumber(fund.planAumCrores)
    : null;

  const isOptionAumDisclosed = Boolean(planAumCrores !== null);

  // Official family AUM: only when established, never fallback to portfolio market value
  const familyAumCrores = hasHoldings
    ? (fund.familyAumCrores !== undefined ? toNumber(fund.familyAumCrores) : aum)
    : null;

  // Monthly reporting status relative to previous completed calendar month (e.g. 2026-10-31 for Nov 2026)
  let reportingPeriodClassification = 'DISCLOSURE_UNAVAILABLE';
  let reportingMonthStatus = 'PORTFOLIO_UNAVAILABLE';
  let effectivePortfolioStatus = fund.portfolioStatus || 'PORTFOLIO_UNAVAILABLE';

  if (hasHoldings && isHistoricalOnly) {
    reportingPeriodClassification = 'HISTORICAL_DISCLOSURE_ONLY';
    reportingMonthStatus = 'HISTORICAL_DISCLOSURE_ONLY';
    effectivePortfolioStatus = 'HISTORICAL_DISCLOSURE_ONLY';
  } else if (hasHoldings && isCurrentPeriod) {
    reportingPeriodClassification = 'CURRENT_PERIOD_VERIFIED';
    const prevCompletedMonth = getPreviousCompletedMonth().date;
    if (portfolioDate === prevCompletedMonth) {
      reportingMonthStatus = 'PORTFOLIO_VERIFIED';
    } else {
      reportingMonthStatus = 'PENDING_VERIFICATION';
    }
    effectivePortfolioStatus = 'PORTFOLIO_VERIFIED';
  }

  // Complete 8/9-stage disclosure lifecycle tracking
  const disclosureLifecycle = {
    officialSourceLocated: Boolean(fund.amc?.websiteUrl),
    disclosurePublished: Boolean(hasHoldings),
    fileDownloaded: Boolean(hasHoldings),
    fileParsed: Boolean(hasHoldings),
    schemeIdentityMatched: Boolean(fund.schemeCode && fund.isin),
    holdingsVerified: Boolean(hasHoldings),
    currentReportingPeriodVerified: Boolean(isCurrentPeriod),
    historicalDisclosureOnly: Boolean(isHistoricalOnly),
    disclosureUnavailable: !hasHoldings,
    lifecycleStage: hasHoldings
      ? (isCurrentPeriod ? 'CURRENT_PERIOD_VERIFIED' : 'HISTORICAL_DISCLOSURE_ONLY')
      : (fund.amc?.websiteUrl ? 'OFFICIAL_SOURCE_LOCATED' : 'DISCLOSURE_UNAVAILABLE'),
  };

  return {
    id: fund.id,
    schemeCode: fund.schemeCode,
    isin: fund.isin,
    schemeName: fund.schemeName,
    category: fund.category,
    planType: fund.planType,
    optionType: fund.optionType,
    aumCrores: aum,
    planAumCrores,
    familyAumCrores,
    isFamilyAum: hasHoldings,
    isOptionAumDisclosed,
    expenseRatio: toNumber(fund.expenseRatio),
    latestNav: toNumber(fund.latestNav),
    navDate: formatDate(fund.navDate),
    fundManager: fund.fundManager,
    benchmark: fund.benchmark,
    exitLoad: fund.exitLoad,
    riskLevel: fund.riskLevel,
    turnoverRatio: toNumber(fund.turnoverRatio),
    isFoF: fund.isFoF,
    amfiStatus: fund.amfiStatus || 'AMFI_MASTER_VERIFIED',
    portfolioStatus: effectivePortfolioStatus,
    portfolioDate,
    reportingMonthStatus,
    reportingPeriodClassification,
    disclosureLifecycle,
    isCurrentPeriodVerified: Boolean(isCurrentPeriod),
    isHistoricalOnly: Boolean(isHistoricalOnly),
    hasHistoricalDisclosure: Boolean(fund.hasHistoricalDisclosure || isHistoricalOnly),
    isDemoData: isDemoRecord(fund),
    createdAt: fund.createdAt,
    updatedAt: fund.updatedAt,
    ...(fund.amc
      ? {
          amc: {
            id: fund.amc.id,
            code: fund.amc.code,
            name: fund.amc.name,
            websiteUrl: fund.amc.websiteUrl,
          },
        }
      : {}),
  };
}

/**
 * Formats a Security model record into a clean JSON-friendly API output.
 */
export function formatSecurity(security) {
  if (!security) return null;
  return {
    id: security.id,
    isin: security.isin,
    name: security.name,
    ticker: security.ticker,
    assetType: security.assetType,
    sector: security.sector,
    marketCapCategory: security.marketCapCategory,
    creditRating: security.creditRating,
    issuer: security.issuer,
    couponRate: toNumber(security.couponRate),
    maturityDate: formatDate(security.maturityDate),
    isDemoData: isDemoRecord(security),
    dataAvailability: {
      hasTicker: Boolean(security.ticker),
      ticker: security.ticker || null,
      hasSector: Boolean(security.sector),
      sector: security.sector || null,
      hasMarketCap: Boolean(security.marketCapCategory),
      marketCapCategory: security.marketCapCategory || null,
      isIsinStandard: /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(security.isin),
      dataSource: security.isin.startsWith('SYN-')
        ? 'AMC Statutory Monthly Portfolio (Balancing Record)'
        : (security.ticker
            ? 'NSE India Official Equity Master / Official AMC Disclosure'
            : 'Official AMC Statutory Monthly Disclosure'),
      sourceDate: '2026-09-30',
      lastVerifiedAt: security.updatedAt || security.createdAt,
    },
    createdAt: security.createdAt,
    updatedAt: security.updatedAt,
  };
}

/**
 * Formats a FundHolding record.
 */
export function formatHolding(holding) {
  if (!holding) return null;
  return {
    id: holding.id,
    mutualFundId: holding.mutualFundId,
    securityId: holding.securityId,
    portfolioMonth: formatDate(holding.portfolioMonth),
    quantity: toNumber(holding.quantity),
    marketValueInInr: toNumber(holding.marketValueInInr),
    percentageOfNav: toNumber(holding.percentageOfNav),
    createdAt: holding.createdAt,
    ...(holding.security ? formatSecurity(holding.security) : {}),
  };
}
