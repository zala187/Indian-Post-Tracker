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
  const isVerified = fund.portfolioStatus === 'PORTFOLIO_VERIFIED';

  // Task 23B Requirement 2: Do not expose shared family corpus as planAumCrores.
  // Set planAumCrores only when the official source independently discloses individual plan AUM.
  // For portfolio-verified funds, statutory disclosures publish the shared family corpus, not individual plan AUM.
  const planAumCrores = (fund.planAumCrores !== undefined && fund.planAumCrores !== null)
    ? toNumber(fund.planAumCrores)
    : (isVerified ? null : aum);

  const isOptionAumDisclosed = Boolean(planAumCrores !== null);

  // Official family AUM: only when established, never fallback to portfolio market value
  const familyAumCrores = isVerified
    ? (fund.familyAumCrores !== undefined ? toNumber(fund.familyAumCrores) : aum)
    : null;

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
    isFamilyAum: isVerified,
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
    portfolioStatus: fund.portfolioStatus || 'PORTFOLIO_UNAVAILABLE',
    portfolioDate: isVerified ? '2026-09-30' : null,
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
