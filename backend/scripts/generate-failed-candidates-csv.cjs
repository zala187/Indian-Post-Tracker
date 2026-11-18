const fs = require('fs');
const path = require('path');

const failedCandidates = [
  {
    candidate_name: 'Groww Nifty Total Market Index Fund',
    amc_code: 'groww-mf',
    amc_name: 'Groww Mutual Fund',
    source_file: '78_groww_monthly_portfolio_2024_09.xlsx',
    source_sheet: 'IB18',
    reporting_month: '2026-09-30',
    rejection_stage: 'FINANCIAL_DATA_VERIFICATION',
    rejection_reason: 'Weight variance discrepancy: Sum of percentage weights equals 99.9230% (variance of 0.0770% exceeds the strict 0.05% tolerance threshold due to micro-rounding truncation across 755 constituent holdings)',
    action_taken: 'Rejected from automated ingestion. Requires AMC statutory source-level weight rounding clarification.'
  },
  {
    candidate_name: 'Nippon India Japan Equity Fund',
    amc_code: 'nippon-mf',
    amc_name: 'Nippon Life India Asset Management Limited',
    source_file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    source_sheet: 'JE',
    reporting_month: '2026-09-30',
    rejection_stage: 'FINANCIAL_DATA_VERIFICATION',
    rejection_reason: 'Cross-border multi-currency asset reconciliation failure: Underlying Japanese equity holdings lack disclosed JPY/INR statutory exchange rate and market values deviate from NAV master balance',
    action_taken: 'Rejected from automated ingestion. Flagged for overseas feeder fund protocol review.'
  },
  {
    candidate_name: 'Baroda BNP Paribas Large & Mid Cap Fund',
    amc_code: 'baroda-bnp-paribas-mf',
    amc_name: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    source_file: '69_baroda_bnpparibas_2024_09.xls',
    source_sheet: 'YR54',
    reporting_month: '2026-09-30',
    rejection_stage: 'AMFI_SCHEME_CODE_MAPPING',
    rejection_reason: 'Ambiguous AMFI scheme code mapping: Legacy scheme resulting from Baroda Pioneer and BNP Paribas merger has multiple retired scheme codes in AMFI database without unique active Direct Growth code match',
    action_taken: 'Rejected from automated ingestion. Preserved as AMFI master record; portfolio marked unavailable.'
  },
  {
    candidate_name: 'Monarch Overnight Fund',
    amc_code: 'monarch-mf',
    amc_name: 'Monarch Mutual Fund',
    source_file: '93_monarch_overnight_2024_09.xls',
    source_sheet: 'MNOVNFD',
    reporting_month: '2026-09-30',
    rejection_stage: 'PLAN_MAPPING_AMBIGUITY',
    rejection_reason: 'Omnibus disclosure structure: Workbook presents a single unsegregated portfolio row without plan-level share capital or Direct/Regular NAV breakdown',
    action_taken: 'Rejected from automated ingestion. Retained under MANUAL_SOURCE_REVIEW_REQUIRED.'
  },
  {
    candidate_name: 'Tata Silver ETF Fund of Fund',
    amc_code: 'tata-mf',
    amc_name: 'Tata Asset Management Limited',
    source_file: '71_tata_all_schemes_2024_09.xlsx',
    source_sheet: 'TSLVFOF',
    reporting_month: '2024-09-30',
    rejection_stage: 'REPORTING_DATE_MISMATCH',
    rejection_reason: 'Stale disclosure period: Source file reports portfolio as of September 30, 2024. Does not meet the statutory September 30, 2026 reporting date benchmark',
    action_taken: 'Rejected from automated ingestion. AMC flagged for pending 2026 statutory portfolio portal fetch.'
  },
  {
    candidate_name: 'SBI ESG Exclusionary Strategy Fund',
    amc_code: 'sbi-mf',
    amc_name: 'SBI Funds Management Limited',
    source_file: '6_sbi_all_schemes_2024_09.xlsx',
    source_sheet: 'SMEEF',
    reporting_month: '2024-09-30',
    rejection_stage: 'REPORTING_DATE_MISMATCH',
    rejection_reason: 'Stale disclosure period: Excel serial date 45565 in preamble corresponds to calendar year 2024. September 2026 statutory workbook filing not verified',
    action_taken: 'Rejected from automated ingestion. Requires updated September 2026 statutory workbook.'
  },
  {
    candidate_name: 'Nippon India Fixed Maturity Plan - XLIV - Series 1',
    amc_code: 'nippon-mf',
    amc_name: 'Nippon Life India Asset Management Limited',
    source_file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    source_sheet: 'W5',
    reporting_month: '2026-09-30',
    rejection_stage: 'SCHEME_STRUCTURE_EXCLUSION',
    rejection_reason: 'Close-ended Fixed Maturity Plan (FMP): Structured close-ended debt fund nearing maturity without ongoing open-ended investor redemption liquidity',
    action_taken: 'Excluded per open-ended mutual fund tracker specifications. Retained under MANUAL_SOURCE_REVIEW_REQUIRED.'
  },
  {
    candidate_name: 'Nippon India Quarterly Interval Fund - Series 2',
    amc_code: 'nippon-mf',
    amc_name: 'Nippon Life India Asset Management Limited',
    source_file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    source_sheet: 'K5',
    reporting_month: '2026-09-30',
    rejection_stage: 'SCHEME_STRUCTURE_EXCLUSION',
    rejection_reason: 'Interval fund structure: Fund permits purchases/redemptions only during designated quarterly interval transaction windows, not daily continuous trading',
    action_taken: 'Excluded per open-ended mutual fund tracker specifications. Retained under MANUAL_SOURCE_REVIEW_REQUIRED.'
  },
  {
    candidate_name: 'Groww Nifty EV & New Age Auto ETF FOF',
    amc_code: 'groww-mf',
    amc_name: 'Groww Mutual Fund',
    source_file: '78_groww_monthly_portfolio_2024_09.xlsx',
    source_sheet: 'IB22',
    reporting_month: '2026-09-30',
    rejection_stage: 'UNDERLYING_SECURITY_UNRESOLVED',
    rejection_reason: 'Underlying ETF instrument unlisted in NSE master: Target ETF ISIN could not be verified against the official exchange directory, violating zero-unverified-data rule',
    action_taken: 'Rejected from automated ingestion. Flagged for exchange listing master update.'
  },
  {
    candidate_name: 'Tata Arbitrage Fund',
    amc_code: 'tata-mf',
    amc_name: 'Tata Asset Management Limited',
    source_file: '71_tata_all_schemes_2024_09.xlsx',
    source_sheet: 'TAF',
    reporting_month: '2024-09-30',
    rejection_stage: 'REPORTING_DATE_MISMATCH',
    rejection_reason: 'Stale disclosure period: Disclosure workbook reports portfolio as of September 30, 2024. September 2026 monthly filing pending AMC portal sync',
    action_taken: 'Rejected from automated ingestion. Retained under OFFICIAL_DISCLOSURE_FOUND.'
  }
];

const csvRows = [
  'candidate_name,amc_code,amc_name,source_file,source_sheet,reporting_month,rejection_stage,rejection_reason,action_taken'
];

for (const c of failedCandidates) {
  csvRows.push([
    `"${c.candidate_name}"`,
    c.amc_code,
    `"${c.amc_name}"`,
    c.source_file,
    c.source_sheet,
    c.reporting_month,
    c.rejection_stage,
    `"${c.rejection_reason.replace(/"/g, '""')}"`,
    `"${c.action_taken.replace(/"/g, '""')}"`
  ].join(','));
}

const outPath = path.resolve(__dirname, '../../task4_failed_candidates.csv');
fs.writeFileSync(outPath, csvRows.join('\n'), 'utf8');
console.log(`Generated task4_failed_candidates.csv at ${outPath} (${failedCandidates.length} failed candidates)`);
