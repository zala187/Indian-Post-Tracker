// Professional Indian Financial Number & Currency Formatting Utilities

/**
 * Formats a number with standard Indian number grouping (e.g. 1,45,070.50).
 */
export function formatIndianNumber(num, decimals = 2) {
  if (num === null || num === undefined || isNaN(Number(num))) return '—';
  const val = Number(num);
  return val.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Formats INR currency (e.g. ₹91.40).
 */
export function formatCurrency(amount, decimals = 2) {
  if (amount === null || amount === undefined || isNaN(Number(amount))) return '—';
  return `₹${formatIndianNumber(amount, decimals)}`;
}

/**
 * Formats AUM in Crores with accurate Indian notation (e.g. ₹1,45,070.4975 Cr or ₹50,180.32 Cr).
 * Preserves up to 4 decimal places where available.
 */
export function formatAumCrores(aum, maxDecimals = 4, fallback = '—') {
  if (aum === null || aum === undefined || isNaN(Number(aum))) return fallback;
  const val = Number(aum);
  const formatted = val.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: maxDecimals,
  });
  return `₹${formatted} Cr`;
}

/**
 * Converts INR value to Crores (divides by 1,00,00,000) and formats cleanly.
 */
export function formatCroresFromInr(amountInr, decimals = 2) {
  if (amountInr === null || amountInr === undefined || isNaN(Number(amountInr))) return '₹0.00 Cr';
  const crores = Number(amountInr) / 10000000;
  return `₹${formatIndianNumber(crores, decimals)} Cr`;
}

/**
 * Converts INR value to Lakhs (divides by 1,00,000) and formats cleanly.
 */
export function formatLakhsFromInr(amountInr, decimals = 2) {
  if (amountInr === null || amountInr === undefined || isNaN(Number(amountInr))) return '₹0.00 L';
  const lakhs = Number(amountInr) / 100000;
  return `₹${formatIndianNumber(lakhs, decimals)} L`;
}

/**
 * Formats percentage with standard decimal places (e.g. 0.62%).
 */
export function formatPercentage(val, decimals = 2) {
  if (val === null || val === undefined || isNaN(Number(val))) return '—';
  return `${Number(val).toFixed(decimals)}%`;
}

/**
 * Formats share quantities with integer Indian number grouping (e.g. 4,12,300).
 */
export function formatQuantity(qty) {
  if (qty === null || qty === undefined || isNaN(Number(qty))) return '—';
  return Number(qty).toLocaleString('en-IN');
}

/**
 * Formats a Date object or string as DD MMM YYYY (e.g. 30 Sep 2026).
 */
export function formatDisplayDate(date) {
  if (!date) return '—';
  const d = new Date(date);
  if (isNaN(d.getTime())) return String(date);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${day} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
