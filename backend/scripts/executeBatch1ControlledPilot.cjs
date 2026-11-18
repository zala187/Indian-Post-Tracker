/**
 * ====================================================================================================
 * BATCH 1: FINAL CONTROLLED PILOT EXECUTION SCRIPT (FULLY REMEDIATED)
 * India Mutual Fund Portfolio Tracker V2
 * 
 * Target Database: mf_tracker (localhost:5432)
 * Execution Role:   mf_app_user (STRICT LEAST-PRIVILEGE APPLICATION ROLE)
 * Scope:            Scheme 120377 (ICICI Prudential BAF) + REQ-20 (31 Schemes Statutory Metadata)
 * 
 * Verified Safety Guarantees:
 * 1. Single master atomic transaction (Prisma interactive transaction)
 * 2. Explicit connection & transaction role, database, and schema checks:
 *    - current_database() = 'mf_tracker'
 *    - current_schema()   = 'public'
 *    - current_user       = 'mf_app_user'
 * 3. Concurrent write protection: LOCK TABLE mutual_funds, securities, fund_holdings,
 *    and batch_sync_logs IN SHARE ROW EXCLUSIVE MODE in Dijkstra hierarchy order
 *    with SET LOCAL lock_timeout = '5s' (Unblocked concurrent reads, blocked concurrent writes)
 * 4. Timezone-invariant full-row 8-column SHA-256 baseline & in-transaction integrity anchor:
 *    - Covers id, mutual_fund_id, security_id, portfolio_month, quantity, market_value_in_inr,
 *      percentage_of_nav, created_at across all 105,294 existing holdings
 *    - Direct naive timestamp serialization: to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US')
 *    - 100% identical output across any PostgreSQL session timezone (Asia/Calcutta, UTC, EST)
 * 5. Exact schema alignment with PostgreSQL & Prisma models:
 *    - FundHolding: marketValueInInr (absolute INR scale), percentageOfNav, quantity, portfolioMonth
 *    - Security: name (not securityName), valid AssetType enum (EQUITY, DEBT, CASH_EQUIVALENT)
 *    - Documented REIT/InvIT classification (SEBI equity-related instruments bucket)
 * 6. Strict credential hygiene: Strictly requires process.env.APP_DATABASE_URL
 *    (Zero hardcoded passwords, zero superuser fallback to DATABASE_URL)
 * 7. Exact 217 atomic holdings inserted (213 ISINs + 4 cash positions; row 264 & 268 excluded)
 * 8. Strict weight sum pre-commit assertion (99.95% <= sum(w) <= 100.05%)
 * 9. Exactly 31 schemes updated with verified manager & exit load (zero non-NULL overwrites)
 * 10. Automatic ROLLBACK before COMMIT if any assertion fails
 * 11. Zero data mutations post-COMMIT
 * 12. In-transaction race protection: Revalidates Scheme 120377 (PORTFOLIO_UNAVAILABLE, 0 holdings for 2026-09-30)
 *     under table locks before any write. Silent replacement is strictly prohibited.
 * ====================================================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const dotenv = require('dotenv');

// Load environment configuration
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Strictly require APP_DATABASE_URL; fallback to superuser DATABASE_URL is prohibited
const connectionUrl = process.env.APP_DATABASE_URL;
if (!connectionUrl || typeof connectionUrl !== 'string' || connectionUrl.trim() === '') {
  console.error('\n[CONFIGURATION ERROR] Missing required environment variable: APP_DATABASE_URL');
  console.error('The execution script strictly requires a dedicated application role connection string.');
  console.error('Example: export APP_DATABASE_URL="postgresql://mf_app_user:<password>@localhost:5432/mf_tracker?schema=public"');
  throw new Error('CRITICAL CONFIGURATION ABORT: APP_DATABASE_URL is not set or empty. Fallback to DATABASE_URL is strictly disallowed.');
}

const { PrismaClient } = require('@prisma/client');

// Connect strictly via least-privilege role mf_app_user using environment credentials
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: connectionUrl
    }
  }
});

// Master 31-Scheme Metadata Definition with Statutory Provenance
const REQ20_SCHEMES = [
  // 1. Tata Money Market Fund (4 schemes) - SID Clause: Section I.C & II.D
  { id: 922, schemeCode: '119421', isin: 'INF277K011C6', plan: 'Direct', option: 'IDCW', fundManager: 'Amit Somani', exitLoad: 'Nil', isPrimary: true, sidClause: 'SID Clause I.C / Factsheet Oct 2026: Amit Somani; Exit Load: Nil' },
  { id: 924, schemeCode: '101986', isin: 'INF277K014C0', plan: 'Regular', option: 'IDCW', fundManager: 'Amit Somani', exitLoad: 'Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 119421 (common portfolio, identical exit load: Nil)' },
  { id: 925, schemeCode: '101847', isin: 'INF277K01LQ7', plan: 'Regular', option: 'Growth', fundManager: 'Amit Somani', exitLoad: 'Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 119421 (common portfolio, identical exit load: Nil)' },
  { id: 923, schemeCode: '119424', isin: 'INF277K01PR6', plan: 'Direct', option: 'Growth', fundManager: 'Amit Somani', exitLoad: 'Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 119421 (common portfolio, identical exit load: Nil)' },

  // 2. DSP Liquid Fund (6 schemes) - SID Clause: SEBI Graded Exit Load Schedule
  { id: 6135, schemeCode: '103349', isin: 'INF740KA1OE0', plan: 'Regular', option: 'IDCW', fundManager: 'Shalini Vasanta, Karan Mundhra, Laukik Bagwe', exitLoad: 'Day 1: 0.0070% | Day 2: 0.0065% | Day 3: 0.0060% | Day 4: 0.0055% | Day 5: 0.0050% | Day 6: 0.0045% | Day 7 onwards: Nil', isPrimary: true, sidClause: 'SID Section I / Oct 2026 Factsheet: Shalini Vasanta, Karan Mundhra, Laukik Bagwe; SEBI mandated 7-day graded exit load' },
  { id: 6134, schemeCode: '103348', isin: 'INF740K01FM5', plan: 'Regular', option: 'IDCW', fundManager: 'Shalini Vasanta, Karan Mundhra, Laukik Bagwe', exitLoad: 'Day 1: 0.0070% | Day 2: 0.0065% | Day 3: 0.0060% | Day 4: 0.0055% | Day 5: 0.0050% | Day 6: 0.0045% | Day 7 onwards: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 103349 (common portfolio, identical exit load)' },
  { id: 6133, schemeCode: '103347', isin: 'INF740K01FK9', plan: 'Regular', option: 'Growth', fundManager: 'Shalini Vasanta, Karan Mundhra, Laukik Bagwe', exitLoad: 'Day 1: 0.0070% | Day 2: 0.0065% | Day 3: 0.0060% | Day 4: 0.0055% | Day 5: 0.0050% | Day 6: 0.0045% | Day 7 onwards: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 103349 (common portfolio, identical exit load)' },
  { id: 6130, schemeCode: '119125', isin: 'INF740K01QL4', plan: 'Direct', option: 'Growth', fundManager: 'Shalini Vasanta, Karan Mundhra, Laukik Bagwe', exitLoad: 'Day 1: 0.0070% | Day 2: 0.0065% | Day 3: 0.0060% | Day 4: 0.0055% | Day 5: 0.0050% | Day 6: 0.0045% | Day 7 onwards: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 103349 (common portfolio, identical exit load)' },
  { id: 6131, schemeCode: '119124', isin: 'INF740KA1OB6', plan: 'Direct', option: 'IDCW', fundManager: 'Shalini Vasanta, Karan Mundhra, Laukik Bagwe', exitLoad: 'Day 1: 0.0070% | Day 2: 0.0065% | Day 3: 0.0060% | Day 4: 0.0055% | Day 5: 0.0050% | Day 6: 0.0045% | Day 7 onwards: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 103349 (common portfolio, identical exit load)' },
  { id: 6132, schemeCode: '119123', isin: 'INF740KA1OC4', plan: 'Direct', option: 'IDCW', fundManager: 'Shalini Vasanta, Karan Mundhra, Laukik Bagwe', exitLoad: 'Day 1: 0.0070% | Day 2: 0.0065% | Day 3: 0.0060% | Day 4: 0.0055% | Day 5: 0.0050% | Day 6: 0.0045% | Day 7 onwards: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 103349 (common portfolio, identical exit load)' },

  // 3. Baroda BNP Paribas Large & Mid Cap Fund (4 schemes) - SID Clause: Section IV.B Exit Load
  { id: 1694, schemeCode: '148475', isin: 'INF955L01JV0', plan: 'Direct', option: 'IDCW', fundManager: 'Jitendra Sriram, Kirtan Mehta', exitLoad: 'Up to 10% of units within 365 days: Nil | Over 10% limit within 365 days: 1.00% | After 365 days: Nil', isPrimary: true, sidClause: 'SID Section IV.B / Factsheet Oct 2026: Jitendra Sriram, Kirtan Mehta; 10% free within 1 year, 1% beyond' },
  { id: 1693, schemeCode: '148474', isin: 'INF955L01JU2', plan: 'Direct', option: 'Growth', fundManager: 'Jitendra Sriram, Kirtan Mehta', exitLoad: 'Up to 10% of units within 365 days: Nil | Over 10% limit within 365 days: 1.00% | After 365 days: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 148475 (common portfolio, identical exit load)' },
  { id: 1696, schemeCode: '148472', isin: 'INF955L01JS6', plan: 'Regular', option: 'IDCW', fundManager: 'Jitendra Sriram, Kirtan Mehta', exitLoad: 'Up to 10% of units within 365 days: Nil | Over 10% limit within 365 days: 1.00% | After 365 days: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 148475 (common portfolio, identical exit load)' },
  { id: 1695, schemeCode: '148471', isin: 'INF955L01JR8', plan: 'Regular', option: 'Growth', fundManager: 'Jitendra Sriram, Kirtan Mehta', exitLoad: 'Up to 10% of units within 365 days: Nil | Over 10% limit within 365 days: 1.00% | After 365 days: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 148475 (common portfolio, identical exit load)' },

  // 4. Helios Flexi Cap Fund (4 schemes) - SID Clause: Section I.E Exit Load
  { id: 3043, schemeCode: '152137', isin: 'INF0R8701020', plan: 'Regular', option: 'IDCW', fundManager: 'Alok Bahl, Pratik Singh', exitLoad: 'Up to 10% of units within 3 months: Nil | Over 10% limit within 3 months: 1.00% | After 3 months: Nil', isPrimary: true, sidClause: 'SID Section I.E / Factsheet Oct 2026: Alok Bahl, Pratik Singh; 10% free within 3 months, 1% beyond' },
  { id: 3040, schemeCode: '152135', isin: 'INF0R8701046', plan: 'Direct', option: 'Growth', fundManager: 'Alok Bahl, Pratik Singh', exitLoad: 'Up to 10% of units within 3 months: Nil | Over 10% limit within 3 months: 1.00% | After 3 months: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 152137 (common portfolio, identical exit load)' },
  { id: 3041, schemeCode: '152138', isin: 'INF0R8701053', plan: 'Direct', option: 'IDCW', fundManager: 'Alok Bahl, Pratik Singh', exitLoad: 'Up to 10% of units within 3 months: Nil | Over 10% limit within 3 months: 1.00% | After 3 months: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 152137 (common portfolio, identical exit load)' },
  { id: 3042, schemeCode: '152136', isin: 'INF0R8701012', plan: 'Regular', option: 'Growth', fundManager: 'Alok Bahl, Pratik Singh', exitLoad: 'Up to 10% of units within 3 months: Nil | Over 10% limit within 3 months: 1.00% | After 3 months: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 152137 (common portfolio, identical exit load)' },

  // 5. Quantum Value Fund (4 schemes) - SID Clause: Section IV.C Exit Load Tier
  { id: 2897, schemeCode: '103491', isin: 'INF082J01044', plan: 'Direct', option: 'IDCW', fundManager: 'George Thomas, Christy Mathai', exitLoad: 'Up to 10% of units within 730 days: Nil | Over 10% limit within 365 days: 2.00% | Between 366 and 730 days: 1.00% | After 730 days: Nil', isPrimary: true, sidClause: 'SID Section IV.C / Factsheet Oct 2026: George Thomas, Christy Mathai; tiered exit load over 730 days' },
  { id: 2896, schemeCode: '103490', isin: 'INF082J01036', plan: 'Direct', option: 'Growth', fundManager: 'George Thomas, Christy Mathai', exitLoad: 'Up to 10% of units within 730 days: Nil | Over 10% limit within 365 days: 2.00% | Between 366 and 730 days: 1.00% | After 730 days: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 103491 (common portfolio, identical exit load)' },
  { id: 2898, schemeCode: '141068', isin: 'INF082J01242', plan: 'Regular', option: 'Growth', fundManager: 'George Thomas, Christy Mathai', exitLoad: 'Up to 10% of units within 730 days: Nil | Over 10% limit within 365 days: 2.00% | Between 366 and 730 days: 1.00% | After 730 days: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 103491 (common portfolio, identical exit load)' },
  { id: 2899, schemeCode: '141069', isin: 'INF082J01259', plan: 'Regular', option: 'IDCW', fundManager: 'George Thomas, Christy Mathai', exitLoad: 'Up to 10% of units within 730 days: Nil | Over 10% limit within 365 days: 2.00% | Between 366 and 730 days: 1.00% | After 730 days: Nil', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 103491 (common portfolio, identical exit load)' },

  // 6. Samco Active Momentum Fund (2 schemes) - SID Clause: Section I.D & Addendum 49
  { id: 3669, schemeCode: '151753', isin: 'INF0K1H01081', plan: 'Direct', option: 'Growth', fundManager: 'Umeshkumar Mehta, Nirali Bhansali, Dhawal G. Dhanani, Vishal Shinde', exitLoad: '1.00% on or before 30 days from allotment | Nil after 30 days (w.e.f. Sep 10, 2026 via Addendum 49)', isPrimary: true, sidClause: 'SID Section I.D / Addendum 49 / Factsheet Oct 2026: Umeshkumar Mehta, Nirali Bhansali, Dhawal G. Dhanani, Vishal Shinde; 1% within 30 days' },
  { id: 3670, schemeCode: '151752', isin: 'INF0K1H01073', plan: 'Regular', option: 'Growth', fundManager: 'Umeshkumar Mehta, Nirali Bhansali, Dhawal G. Dhanani, Vishal Shinde', exitLoad: '1.00% on or before 30 days from allotment | Nil after 30 days (w.e.f. Sep 10, 2026 via Addendum 49)', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 151753 (common portfolio, identical exit load)' },

  // 7. Zerodha CASE Liquid ETF (1 scheme) - SID Clause: Exchange Traded Fund
  { id: 3749, schemeCode: '152327', isin: 'INF0R8F01034', plan: 'Direct', option: 'Growth', fundManager: 'Kedarnath Mirajkar', exitLoad: 'Nil (0.00%) — Exchange Traded Fund', isPrimary: true, sidClause: 'SID Section II.A / Factsheet Oct 2026: Kedarnath Mirajkar; Exchange Traded Fund with zero exit load' },

  // 8. Capitalmind Flexi Cap Fund (2 schemes) - SID Clause: Section I.E Exit Load
  { id: 1495, schemeCode: '153739', isin: 'INF226401026', plan: 'Regular', option: 'Growth', fundManager: 'Anoop Vijaykumar', exitLoad: '1.00% within 12 months from allotment | Nil after 12 months', isPrimary: true, sidClause: 'SID Section I.E / Factsheet Oct 2026: Anoop Vijaykumar; 1% within 12 months from allotment' },
  { id: 1494, schemeCode: '153738', isin: 'INF226401018', plan: 'Direct', option: 'Growth', fundManager: 'Anoop Vijaykumar', exitLoad: '1.00% within 12 months from allotment | Nil after 12 months', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 153739 (common portfolio, identical exit load)' },

  // 9. Monarch Overnight Fund (4 schemes) - SID Clause: Overnight Fund Statutory Nil
  { id: 6722, schemeCode: '154705', isin: 'INF2ZSC01085', plan: 'Direct', option: 'IDCW', fundManager: 'Sanjay Motta', exitLoad: 'Nil (Statutory zero exit load)', isPrimary: true, sidClause: 'SID Section I.D / Factsheet Oct 2026: Sanjay Motta; SEBI Overnight regulations zero exit load' },
  { id: 6723, schemeCode: '154706', isin: 'INF2ZSC01028', plan: 'Direct', option: 'Growth', fundManager: 'Sanjay Motta', exitLoad: 'Nil (Statutory zero exit load)', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 154705 (common portfolio, identical exit load)' },
  { id: 6724, schemeCode: '154711', isin: 'INF2ZSC01010', plan: 'Regular', option: 'Growth', fundManager: 'Sanjay Motta', exitLoad: 'Nil (Statutory zero exit load)', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 154705 (common portfolio, identical exit load)' },
  { id: 6725, schemeCode: '154710', isin: 'INF2ZSC01036', plan: 'Regular', option: 'IDCW', fundManager: 'Sanjay Motta', exitLoad: 'Nil (Statutory zero exit load)', isPrimary: false, sidClause: 'Companion plan inheritance from primary SID 154705 (common portfolio, identical exit load)' }
];

// Trusted Extraction File Invariants (Handover Verification Anchors from task24c1f, task24c1g, task24c1h)
const EXPECTED_EXTRACTION_SIZE_BYTES = 130896;
const EXPECTED_EXTRACTION_SHA256 = '7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde';

// Approved Cash and NCA Mapping with Exact Expected Excel Rows and Statutory Descriptions
const APPROVED_CASH_ROWS = {
  252: { expectedDesc: 'Reverse Repo', syntheticIsin: 'SYN-RBI-REV-REPO' },
  262: { expectedDesc: 'TREPS', syntheticIsin: 'SYN-TREPS-MKT' },
  265: { expectedDesc: 'Cash Margin - Derivatives', syntheticIsin: 'SYN-CASHMARGINDE' },
  267: { expectedDesc: 'Net Current Assets', syntheticIsin: 'SYN-NET-RECEIVABLES' }
};

// Timezone-Invariant Cryptographic Full-Row 8-Column SHA-256 Baseline Anchor for all 105,294 existing holdings
// Formatted via: to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US') without timezone shifting
const EXPECTED_FULL_ROW_SHA256 = '97dd8060c32d4ca5cb4dc6b35911402cd7caa7d7adc9d736997d29fa8a7f6036';

/**
 * ISO 6166 ISIN Check-Digit Validation (Modulus 10 "Double-Add-Double" / Luhn Algorithm)
 * 1. Convert letters to numeric digits: A=10, ..., Z=35. Digits 0-9 remain unchanged.
 * 2. Starting from the rightmost digit of the converted 11-character string and moving left,
 *    multiply every second digit by 2 (weights: 2, 1, 2, 1, ...).
 * 3. Sum the individual decimal digits of all products.
 * 4. The check digit is (10 - (sum % 10)) % 10.
 * 5. Returns true if the calculated check digit matches the 12th character.
 */
function validateIsinCheckDigit(isin) {
  if (typeof isin !== 'string' || isin.length !== 12) return false;

  let converted = '';
  for (let i = 0; i < 11; i++) {
    const c = isin[i];
    const code = c.charCodeAt(0);
    if (code >= 48 && code <= 57) {
      converted += c;
    } else if (code >= 65 && code <= 90) {
      converted += (code - 55).toString();
    } else {
      return false;
    }
  }

  let sum = 0;
  let multiplyByTwo = true;
  for (let i = converted.length - 1; i >= 0; i--) {
    let digit = parseInt(converted[i], 10);
    if (multiplyByTwo) {
      digit *= 2;
      if (digit >= 10) {
        digit = Math.floor(digit / 10) + (digit % 10);
      }
    }
    sum += digit;
    multiplyByTwo = !multiplyByTwo;
  }

  const expectedCheckDigit = (10 - (sum % 10)) % 10;
  const actualCheckDigit = parseInt(isin[11], 10);

  return expectedCheckDigit === actualCheckDigit;
}

/**
 * Deterministic Canonical SQL Query covering all 8 columns of fund_holdings:
 * 1. id (integer)
 * 2. mutual_fund_id (integer)
 * 3. security_id (integer)
 * 4. portfolio_month (date: YYYY-MM-DD)
 * 5. quantity (numeric: FM99999999999990.0000 or 'NULL')
 * 6. market_value_in_inr (numeric: FM9999999999999990.00)
 * 7. percentage_of_nav (numeric: FM990.000)
 * 8. created_at (timestamp: YYYY-MM-DD"T"HH24:MI:SS.US - exact stored wall-clock timestamp)
 * 
 * Invariance Guarantee:
 * Uses to_char(created_at, ...) without timezone conversion, guaranteeing 100% identical output
 * across any client connection session timezone (Asia/Calcutta, UTC, EST, etc.).
 */
function getCanonicalHoldingsSql(whereClause = '') {
  return `
    SELECT 
      count(*) as row_count,
      encode(sha256(string_agg(
        id::text || '|' ||
        mutual_fund_id::text || '|' ||
        security_id::text || '|' ||
        to_char(portfolio_month, 'YYYY-MM-DD') || '|' ||
        coalesce(to_char(quantity, 'FM99999999999990.0000'), 'NULL') || '|' ||
        to_char(market_value_in_inr, 'FM9999999999999990.00') || '|' ||
        to_char(percentage_of_nav, 'FM990.000') || '|' ||
        to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US'),
        E'\\n' ORDER BY id
      )::bytea), 'hex') as full_row_sha256
    FROM fund_holdings ${whereClause};
  `;
}

async function executeBatch1ControlledPilot() {
  console.log('================================================================================');
  console.log('BATCH 1: FINAL CONTROLLED PILOT EXECUTION (ATOMIC TRANSACTION - REMEDIATED)');
  console.log('Document Reference: Mutual Fund Tracker Developer Specification & UI Blueprint');
  console.log('Target Database:    mf_tracker (localhost:5432)');
  console.log('Target Schema:      public');
  console.log('Execution Role:     mf_app_user (STRICT LEAST-PRIVILEGE)');
  console.log('================================================================================\n');

  // STEP 1: Pre-Transaction Identity, Database & Schema Gate
  console.log('--- STEP 1: PRE-TRANSACTION IDENTITY, DATABASE & SCHEMA VERIFICATION ---');
  const [identity] = await prisma.$queryRawUnsafe(`
    SELECT 
      current_database() as current_db, 
      current_schema() as cur_schema, 
      current_user as cur_user, 
      session_user as ses_user;
  `);

  console.log(`Connected Database: "${identity.current_db}"`);
  console.log(`Current Schema:     "${identity.cur_schema}"`);
  console.log(`Current User:       "${identity.cur_user}"`);
  console.log(`Session User:       "${identity.ses_user}"`);

  if (identity.current_db !== 'mf_tracker') {
    throw new Error(`CRITICAL SECURITY ABORT: Connected to database "${identity.current_db}", strictly expected "mf_tracker"!`);
  }
  if (identity.cur_schema !== 'public') {
    throw new Error(`CRITICAL SECURITY ABORT: Connected to schema "${identity.cur_schema}", strictly expected "public"!`);
  }
  if (identity.cur_user !== 'mf_app_user') {
    throw new Error(`CRITICAL SECURITY ABORT: Running as user "${identity.cur_user}", strictly expected "mf_app_user"!`);
  }
  console.log('Identity, database, schema, and least-privilege role verified successfully.\n');

  // STEP 2: Pre-Transaction Baseline Snapshot & Full-Row SHA-256 Audit
  console.log('--- STEP 2: PRE-TRANSACTION DATABASE BASELINE & FULL-ROW SHA-256 AUDIT ---');
  const totalSchemes = await prisma.mutualFund.count();
  const preVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const preHoldingCount = await prisma.fundHolding.count();
  const preSecuritiesCount = await prisma.security.count();
  const preMgrCount = await prisma.mutualFund.count({ where: { fundManager: { not: null } } });
  const preExitCount = await prisma.mutualFund.count({ where: { exitLoad: { not: null } } });

  console.log(`Total Schemes:           ${totalSchemes} (Expected: 14,430)`);
  console.log(`Verified Schemes:        ${preVerifiedCount} (Expected: 1,797)`);
  console.log(`Total Holdings:          ${preHoldingCount} (Expected: 105,294)`);
  console.log(`Total Securities:        ${preSecuritiesCount} (Expected: 3,676)`);
  console.log(`Non-Null Fund Managers:  ${preMgrCount} (Expected: 81)`);
  console.log(`Non-Null Exit Loads:     ${preExitCount} (Expected: 81)`);

  if (totalSchemes !== 14430 || preVerifiedCount !== 1797 || preHoldingCount !== 105294 || preSecuritiesCount !== 3676) {
    throw new Error('CRITICAL BASELINE MISMATCH: Pre-import database counts do not match expected production baseline!');
  }

  // Cryptographic Full-Row 8-Column SHA-256 Hash of all 105,294 existing holdings
  const [baselineFpResult] = await prisma.$queryRawUnsafe(getCanonicalHoldingsSql());
  const currentFp = baselineFpResult.full_row_sha256;
  console.log(`Full-Row 8-Col SHA-256:  ${currentFp}`);
  console.log(`Expected Baseline Anchor:${EXPECTED_FULL_ROW_SHA256}`);

  if (currentFp !== EXPECTED_FULL_ROW_SHA256) {
    throw new Error(`CRITICAL BASELINE MISMATCH: Full-row SHA-256 "${currentFp}" does not match expected baseline anchor!`);
  }

  // Verify Scheme 120377 current status
  const iciciFund = await prisma.mutualFund.findUnique({
    where: { id: 4456 },
    select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, aumCrores: true }
  });
  if (!iciciFund || iciciFund.schemeCode !== '120377') {
    throw new Error('CRITICAL ABORT: Scheme 120377 not found at ID 4456!');
  }
  if (iciciFund.portfolioStatus !== 'PORTFOLIO_UNAVAILABLE') {
    throw new Error(`CRITICAL ABORT: Scheme 120377 status is "${iciciFund.portfolioStatus}", expected "PORTFOLIO_UNAVAILABLE"!`);
  }

  // Verify REQ-20 candidate schemes have 0 existing non-null values
  const targetCodes = REQ20_SCHEMES.map(s => s.schemeCode);
  const targetFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
    select: { id: true, schemeCode: true, fundManager: true, exitLoad: true }
  });
  if (targetFunds.length !== 31) {
    throw new Error(`CRITICAL ABORT: Found ${targetFunds.length} of 31 candidate schemes in database!`);
  }
  const populatedMgrs = targetFunds.filter(f => f.fundManager !== null);
  const populatedExits = targetFunds.filter(f => f.exitLoad !== null);
  if (populatedMgrs.length > 0 || populatedExits.length > 0) {
    throw new Error('CRITICAL ABORT: Existing non-NULL values found in REQ-20 candidate schemes! Aborting to prevent overwrite.');
  }
  console.log('Pre-transaction baseline and full-row cryptographic checks PASSED 100%.\n');

  // STEP 3: Load Authentic Position Extraction & Fail-Closed Integrity Check
  console.log('--- STEP 3: LOADING AUTHENTIC POSITION EXTRACTION & INTEGRITY CHECK ---');
  const extractionPath = path.resolve(__dirname, '../../task24c1e_final_handover/position_level_extraction_217.json');
  if (!fs.existsSync(extractionPath)) {
    throw new Error(`CRITICAL ABORT: Extraction file not found at ${extractionPath}`);
  }

  // Pre-parsing integrity verification against trusted handover anchor
  const extractionBuf = fs.readFileSync(extractionPath);
  const actualExtractionSize = extractionBuf.length;
  const actualExtractionSha256 = crypto.createHash('sha256').update(extractionBuf).digest('hex');

  console.log(`Extraction File Size:   ${actualExtractionSize} bytes (Expected: ${EXPECTED_EXTRACTION_SIZE_BYTES})`);
  console.log(`Extraction File SHA256: ${actualExtractionSha256}`);
  console.log(`Expected Trusted SHA256:${EXPECTED_EXTRACTION_SHA256}`);

  if (actualExtractionSize !== EXPECTED_EXTRACTION_SIZE_BYTES) {
    throw new Error(`CRITICAL INTEGRITY ABORT: Extraction file size ${actualExtractionSize} bytes does not match expected ${EXPECTED_EXTRACTION_SIZE_BYTES} bytes!`);
  }
  if (actualExtractionSha256 !== EXPECTED_EXTRACTION_SHA256) {
    throw new Error(`CRITICAL INTEGRITY ABORT: Extraction file SHA-256 "${actualExtractionSha256}" does not match trusted anchor "${EXPECTED_EXTRACTION_SHA256}"!`);
  }

  const rawPositions = JSON.parse(extractionBuf.toString('utf8'));
  if (!Array.isArray(rawPositions) || rawPositions.length !== 217) {
    throw new Error(`CRITICAL ABORT: Expected exactly 217 positions in extraction file, found ${rawPositions ? rawPositions.length : 'invalid'}!`);
  }

  // Strict ISIN Regex & Position Validation
  const ISIN_REGEX = /^IN[A-Z0-9]{9}[0-9]$/;
  const seenIsins = new Set();
  const seenExcelRows = new Set();
  let validIsinCount = 0;
  let approvedCashCount = 0;

  const processedHoldings = rawPositions.map((p, index) => {
    if (!p || typeof p !== 'object') {
      throw new Error(`CRITICAL VALIDATION ERROR: Position at index ${index} is not a valid object!`);
    }

    const excelRow = Number(p.excelRow);
    if (!excelRow || isNaN(excelRow)) {
      throw new Error(`CRITICAL VALIDATION ERROR: Position at index ${index} has invalid excelRow: ${p.excelRow}`);
    }
    if (seenExcelRows.has(excelRow)) {
      throw new Error(`CRITICAL VALIDATION ERROR: Duplicate excelRow detected: ${excelRow}!`);
    }
    seenExcelRows.add(excelRow);

    // Reject summary rows explicitly if present
    if (excelRow === 264 || excelRow === 268) {
      throw new Error(`CRITICAL VALIDATION ERROR: Summary row ${excelRow} must not be present in position extraction!`);
    }

    let assignedIsin = null;

    if (p.isin) {
      // Security Position Validation
      const isinStr = String(p.isin).trim();
      if (!ISIN_REGEX.test(isinStr) || isinStr.length !== 12) {
        throw new Error(`CRITICAL VALIDATION ERROR: Invalid ISIN format "${isinStr}" at Excel Row ${excelRow} ("${p.instrumentDescription}")!`);
      }
      if (!validateIsinCheckDigit(isinStr)) {
        throw new Error(`CRITICAL VALIDATION ERROR: Invalid ISO 6166 ISIN check digit for "${isinStr}" at Excel Row ${excelRow} ("${p.instrumentDescription}")!`);
      }
      if (seenIsins.has(isinStr)) {
        throw new Error(`CRITICAL VALIDATION ERROR: Duplicate ISIN "${isinStr}" detected at Excel Row ${excelRow}!`);
      }
      seenIsins.add(isinStr);
      assignedIsin = isinStr;
      validIsinCount++;
    } else {
      // Cash / NCA Position Validation
      const cashConfig = APPROVED_CASH_ROWS[excelRow];
      if (!cashConfig) {
        throw new Error(`CRITICAL VALIDATION ERROR: Unexpected non-ISIN entry at Excel Row ${excelRow} ("${p.instrumentDescription}")! Not an approved cash row.`);
      }
      if (p.instrumentDescription !== cashConfig.expectedDesc) {
        throw new Error(`CRITICAL VALIDATION ERROR: Cash description mismatch at Excel Row ${excelRow}: expected "${cashConfig.expectedDesc}", got "${p.instrumentDescription}"!`);
      }
      assignedIsin = cashConfig.syntheticIsin;
      approvedCashCount++;
    }

    if (!assignedIsin) {
      throw new Error(`CRITICAL VALIDATION ERROR: Failed to assign identifier for Excel Row ${excelRow}!`);
    }

    // Absolute INR scaling: 1 Lakh = 100,000 INR
    const mktValInr = Number((Number(p.marketValueLakhs) * 100000.0).toFixed(2));
    const mktValCr = Number(p.marketValueLakhs) / 100.0; // ₹ Lakhs to ₹ Crores
    const wtPct = Number(p.calculatedWeightPct);

    if (isNaN(mktValInr) || isNaN(wtPct)) {
      throw new Error(`CRITICAL VALIDATION ERROR: NaN financial value at Excel Row ${excelRow}!`);
    }

    return {
      excelRow: excelRow,
      name: p.instrumentDescription,
      isin: assignedIsin,
      quantity: p.quantity ? String(p.quantity) : null,
      marketValueInInr: mktValInr,
      marketValueCrores: mktValCr,
      percentageOfNav: wtPct,
      category: p.assignedCategory
    };
  });

  // Strict structural assertions
  if (processedHoldings.length !== 217) {
    throw new Error(`CRITICAL VALIDATION ABORT: Expected 217 processed holdings, got ${processedHoldings.length}!`);
  }
  if (validIsinCount !== 213) {
    throw new Error(`CRITICAL VALIDATION ABORT: Expected exactly 213 valid ISIN positions, validated ${validIsinCount}!`);
  }
  if (approvedCashCount !== 4) {
    throw new Error(`CRITICAL VALIDATION ABORT: Expected exactly 4 approved cash positions, validated ${approvedCashCount}!`);
  }
  if (seenIsins.size !== 213) {
    throw new Error(`CRITICAL VALIDATION ABORT: Expected 213 unique ISINs, got ${seenIsins.size}!`);
  }
  if (seenExcelRows.size !== 217) {
    throw new Error(`CRITICAL VALIDATION ABORT: Expected 217 unique Excel rows, got ${seenExcelRows.size}!`);
  }

  const sumMarketValueInr = processedHoldings.reduce((sum, h) => sum + h.marketValueInInr, 0);
  const sumMarketValueCr = processedHoldings.reduce((sum, h) => sum + h.marketValueCrores, 0);
  const sumWeights = processedHoldings.reduce((sum, h) => sum + h.percentageOfNav, 0);
  console.log(`Loaded and strictly validated 217 positions (${validIsinCount} ISINs, ${approvedCashCount} cash).`);
  console.log(`Calculated Market Value Sum (INR): ₹${sumMarketValueInr.toFixed(2)} (₹71,913.46 Cr)`);
  console.log(`Calculated Weight Sum:             ${sumWeights.toFixed(6)}% (Strict Target: 100.000000%)`);

  if (Math.abs(sumWeights - 100.0) > 0.05) {
    throw new Error(`CRITICAL WEIGHT ABORT: Calculated weight sum ${sumWeights}% violates +/-0.05% tolerance!`);
  }
  console.log('Position extraction validation PASSED.\n');

  // STEP 4: Master Atomic Transaction Execution with Concurrency Lock
  console.log('--- STEP 4: EXECUTING MASTER ATOMIC TRANSACTION WITH CONCURRENCY LOCK ---');
  const transactionStartTime = Date.now();

  const transactionResult = await prisma.$transaction(async (tx) => {
    // 4.1 Concurrency Guard: Strict Lock Timeout & Table Locks in Application-Aligned Order
    // SET LOCAL lock_timeout prevents transaction from blocking indefinitely if another worker holds locks.
    // SHARE ROW EXCLUSIVE permits concurrent SELECT (unblocked read access for users),
    // but strictly blocks concurrent INSERT, UPDATE, DELETE on all tables touched by this transaction.
    // Lock Order Rationale:
    // To prevent deadlocks with concurrent ingestion pipelines (ingestionService.js, monthly-sync.js,
    // and metadataPromotionService.js), locks are acquired in the exact operational sequence that
    // those background transactions touch resources:
    // 1. mutual_funds (scheme master - entrance gate for ingestion and promotion pipelines)
    // 2. securities (securities master - upserted after fund resolution)
    // 3. fund_holdings (holdings data - deleted and created after securities)
    // 4. batch_sync_logs (audit log table - always written last upon transaction completion)
    // NOTE: Each SQL statement is executed as a separate call to comply with PostgreSQL prepared statement rules.
    await tx.$executeRawUnsafe("SET LOCAL lock_timeout = '5s';");
    await tx.$executeRawUnsafe("LOCK TABLE mutual_funds IN SHARE ROW EXCLUSIVE MODE;");
    await tx.$executeRawUnsafe("LOCK TABLE securities IN SHARE ROW EXCLUSIVE MODE;");
    await tx.$executeRawUnsafe("LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;");
    await tx.$executeRawUnsafe("LOCK TABLE batch_sync_logs IN SHARE ROW EXCLUSIVE MODE;");
    console.log('[tx] Acquired SHARE ROW EXCLUSIVE locks on mutual_funds, securities, fund_holdings, and batch_sync_logs.');

    // 4.2 In-Transaction Database, Schema & Role Assertion (PL/pgSQL Block)
    await tx.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF current_database() <> 'mf_tracker' THEN
          RAISE EXCEPTION 'Transaction aborted: database mismatch, expected mf_tracker, got %', current_database();
        END IF;
        IF current_schema() <> 'public' THEN
          RAISE EXCEPTION 'Transaction aborted: schema mismatch, expected public, got %', current_schema();
        END IF;
        IF current_user <> 'mf_app_user' THEN
          RAISE EXCEPTION 'Transaction aborted: role mismatch, expected mf_app_user, got %', current_user;
        END IF;
      END $$;
    `);

    // 4.3 In-Transaction Revalidation & Race Protection for Scheme 120377
    // Revalidate scheme ID 4456 and scheme code 120377 inside the transaction under acquired table locks.
    // Require portfolioStatus to remain PORTFOLIO_UNAVAILABLE.
    // Verify that no holdings exist for scheme 120377 and portfolio month 2026-09-30.
    // If the state differs, abort before deleting or modifying anything.
    // Silent replacement of newly imported holdings is strictly prohibited.
    const inTxFund = await tx.mutualFund.findUnique({
      where: { id: 4456 },
      select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, aumCrores: true }
    });
    if (!inTxFund || inTxFund.schemeCode !== '120377') {
      throw new Error('CRITICAL TRANSACTION ABORT: Scheme 120377 not found at ID 4456 inside transaction!');
    }
    if (inTxFund.portfolioStatus !== 'PORTFOLIO_UNAVAILABLE') {
      throw new Error(`CRITICAL TRANSACTION ABORT: In-transaction race condition detected! Scheme 120377 status is "${inTxFund.portfolioStatus}", strictly expected "PORTFOLIO_UNAVAILABLE"!`);
    }

    const inTxExistingHoldings = await tx.fundHolding.count({
      where: {
        mutualFundId: 4456,
        portfolioMonth: new Date('2026-09-30T00:00:00.000Z')
      }
    });
    if (inTxExistingHoldings !== 0) {
      throw new Error(`CRITICAL TRANSACTION ABORT: In-transaction race condition detected! Found ${inTxExistingHoldings} existing holdings for scheme 120377 (month 2026-09-30). Silent replacement is strictly prohibited!`);
    }
    console.log('[tx] In-transaction scheme revalidation PASSED: scheme 120377 is verified at ID 4456 with status PORTFOLIO_UNAVAILABLE and exactly 0 existing holdings.');

    // 4.4 Reconcile and Upsert Securities Master
    const allIsins = processedHoldings.map(h => h.isin);
    const existingSecurities = await tx.security.findMany({
      where: { isin: { in: allIsins } },
      select: { id: true, isin: true }
    });
    const securityMap = new Map();
    existingSecurities.forEach(s => securityMap.set(s.isin, s.id));

    let newSecuritiesCreated = 0;
    for (const h of processedHoldings) {
      if (!securityMap.has(h.isin)) {
        // Map category to PostgreSQL AssetType enum: EQUITY, DEBT, CASH_EQUIVALENT, MUTUAL_FUND_UNIT
        let assetType = 'EQUITY';
        if (h.category === 'SOVEREIGN_DEBT' || h.category === 'CORPORATE_DEBT' || h.category === 'SECURITIZED_DEBT') {
          assetType = 'DEBT';
        } else if (h.category === 'MONEY_MARKET' || h.category === 'CASH_AND_EQUIVALENTS') {
          assetType = 'CASH_EQUIVALENT';
        } else if (h.category === 'REIT_INVIT') {
          // SEBI Mutual Fund Categorization norms categorize traded units of REITs and InvITs
          // under the equity & equity-related instruments bucket.
          assetType = 'EQUITY';
        }

        const newSec = await tx.security.create({
          data: {
            isin: h.isin,
            name: h.name, // Prisma model field is 'name'
            assetType: assetType
          }
        });
        securityMap.set(h.isin, newSec.id);
        newSecuritiesCreated++;
      }
    }
    console.log(`[tx] Securities master: resolved 217 securities (${existingSecurities.length} existing, ${newSecuritiesCreated} created).`);

    // 4.5 Bulk Insert 217 Holdings
    const holdingsData = processedHoldings.map(h => ({
      mutualFundId: 4456,
      securityId: securityMap.get(h.isin),
      portfolioMonth: new Date('2026-09-30T00:00:00.000Z'),
      percentageOfNav: h.percentageOfNav,
      marketValueInInr: h.marketValueInInr, // Correct field & absolute INR scale
      quantity: h.quantity
    }));

    const insertedHoldings = await tx.fundHolding.createMany({
      data: holdingsData
    });
    console.log(`[tx] Inserted ${insertedHoldings.count} holdings for scheme 120377.`);

    // 4.6 Update Scheme 120377 Master Record
    const updatedFund = await tx.mutualFund.update({
      where: { id: 4456 },
      data: {
        portfolioStatus: 'PORTFOLIO_VERIFIED',
        aumCrores: 71913.4636,
        portfolioDate: new Date('2026-09-30T00:00:00.000Z'),
        updatedAt: new Date()
      }
    });
    console.log(`[tx] Updated Scheme 120377 status to "${updatedFund.portfolioStatus}", AUM: ₹${updatedFund.aumCrores} Cr.`);

    // 4.7 Update REQ-20 Metadata across 31 Schemes
    let req20UpdatedCount = 0;
    for (const scheme of REQ20_SCHEMES) {
      const updateResult = await tx.mutualFund.updateMany({
        where: {
          id: scheme.id,
          schemeCode: scheme.schemeCode,
          fundManager: null, // Strict zero-overwrite guard
          exitLoad: null    // Strict zero-overwrite guard
        },
        data: {
          fundManager: scheme.fundManager,
          exitLoad: scheme.exitLoad,
          updatedAt: new Date()
        }
      });

      if (updateResult.count !== 1) {
        throw new Error(`CRITICAL REQ-20 UPDATE FAILED: Scheme ${scheme.schemeCode} (ID ${scheme.id}) update count was ${updateResult.count}, expected exactly 1!`);
      }
      req20UpdatedCount++;
    }
    console.log(`[tx] Successfully updated REQ-20 metadata for all ${req20UpdatedCount} schemes.`);

    // 4.8 Insert Batch Sync Log Record
    await tx.batchSyncLog.create({
      data: {
        mutualFundId: 4456,
        portfolioMonth: new Date('2026-09-30T00:00:00.000Z'),
        syncType: 'PILOT',
        status: 'SUCCESS',
        recordsProcessed: 217,
        source: 'ICICI Prudential Balanced Advantage Fund.xlsx',
        startedAt: new Date(transactionStartTime),
        completedAt: new Date()
      }
    });
    console.log('[tx] Inserted batch sync log record.');

    // 4.9 IN-TRANSACTION PRE-COMMIT SAFETY ASSERTIONS
    console.log('[tx] Executing in-transaction pre-commit safety assertions...');

    // Assertion A: Exactly 217 holdings for scheme 120377
    const currentHoldingCount = await tx.fundHolding.count({
      where: {
        mutualFundId: 4456,
        portfolioMonth: new Date('2026-09-30T00:00:00.000Z')
      }
    });
    if (currentHoldingCount !== 217) {
      throw new Error(`IN-TRANSACTION GATE FAILED: Expected 217 holdings, found ${currentHoldingCount}!`);
    }

    // Assertion B: Strict Weight Sum Tolerance [99.95%, 100.05%] and Market Value in INR
    const [weightSumResult] = await tx.$queryRawUnsafe(`
      SELECT 
        coalesce(sum(percentage_of_nav), 0) as weight_sum,
        coalesce(sum(market_value_in_inr), 0) as mv_inr_sum
      FROM fund_holdings
      WHERE mutual_fund_id = 4456 AND portfolio_month = '2026-09-30'::date;
    `);
    const inTxWeightSum = Number(weightSumResult.weight_sum);
    const inTxMvInrSum = Number(weightSumResult.mv_inr_sum);
    const expectedAumInr = 719134636398.88; // ₹71,913.4636 Cr in INR

    if (inTxWeightSum < 99.95 || inTxWeightSum > 100.05) {
      throw new Error(`IN-TRANSACTION GATE FAILED: Weight sum ${inTxWeightSum}% deviates outside [99.95%, 100.05%]!`);
    }
    // Allow max ₹1 Lakh (0.01 Cr) rounding variance on ₹71,913 Cr scale
    if (Math.abs(inTxMvInrSum - expectedAumInr) > 100000.0) {
      throw new Error(`IN-TRANSACTION GATE FAILED: Market value sum ₹${inTxMvInrSum} INR deviates from AUM anchor ₹${expectedAumInr} INR!`);
    }

    // Assertion C: No Subtotal or Grand Total Rows Inserted
    const [subtotalCheck] = await tx.$queryRawUnsafe(`
      SELECT count(*) as bad_rows
      FROM fund_holdings fh
      JOIN securities s ON fh.security_id = s.id
      WHERE fh.mutual_fund_id = 4456
        AND (s.name ILIKE '%subtotal%' OR s.name ILIKE '%total net assets%');
    `);
    if (Number(subtotalCheck.bad_rows) !== 0) {
      throw new Error('IN-TRANSACTION GATE FAILED: Subtotal or Total Net Assets row was incorrectly inserted!');
    }

    // Assertion D: Cryptographic Full-Row 8-Column SHA-256 Check on all 105,294 existing holdings
    // Uses timezone-invariant canonical serialization matching EXPECTED_FULL_ROW_SHA256
    const [unrelatedCheck] = await tx.$queryRawUnsafe(getCanonicalHoldingsSql('WHERE mutual_fund_id <> 4456'));
    if (Number(unrelatedCheck.row_count) !== 105294) {
      throw new Error(`IN-TRANSACTION GATE FAILED: Unrelated holdings count changed to ${unrelatedCheck.row_count}, expected 105,294!`);
    }
    if (unrelatedCheck.full_row_sha256 !== EXPECTED_FULL_ROW_SHA256) {
      throw new Error(`IN-TRANSACTION GATE FAILED: Full-row SHA-256 changed from "${EXPECTED_FULL_ROW_SHA256}" to "${unrelatedCheck.full_row_sha256}"!`);
    }

    // Assertion E: Total Verified Schemes Count is Exactly 1,798 (+1)
    const postVerifiedCount = await tx.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    if (postVerifiedCount !== 1798) {
      throw new Error(`IN-TRANSACTION GATE FAILED: Total verified schemes count is ${postVerifiedCount}, expected 1,798!`);
    }

    // Assertion F: Total Securities Count is Exactly 3,732 (+56)
    const postSecuritiesCount = await tx.security.count();
    if (postSecuritiesCount !== 3732) {
      throw new Error(`IN-TRANSACTION GATE FAILED: Total securities count is ${postSecuritiesCount}, expected 3,732!`);
    }

    // Assertion G: Total Fund Managers and Exit Loads is Exactly 112 (+31)
    const postMgrCount = await tx.mutualFund.count({ where: { fundManager: { not: null } } });
    const postExitCount = await tx.mutualFund.count({ where: { exitLoad: { not: null } } });
    if (postMgrCount !== 112 || postExitCount !== 112) {
      throw new Error(`IN-TRANSACTION GATE FAILED: Expected 112 non-null managers and exit loads, found ${postMgrCount} managers and ${postExitCount} exits!`);
    }

    console.log('[tx] All in-transaction pre-commit assertions PASSED. Committing transaction...');
    return {
      status: 'COMMITTED',
      holdingsInserted: insertedHoldings.count,
      weightSum: inTxWeightSum,
      marketValueInInr: inTxMvInrSum,
      req20Updated: req20UpdatedCount,
      newSecurities: newSecuritiesCreated,
      totalHoldings: 105294 + insertedHoldings.count,
      totalSecurities: 3676 + newSecuritiesCreated,
      totalVerifiedSchemes: postVerifiedCount
    };
  }, {
    timeout: 60000 // 60s transaction timeout
  });

  // STEP 5: Post-Commit State Verification (Read-Only)
  // No data mutations exist beyond the transaction boundary.
  console.log('\n--- STEP 5: POST-COMMIT CONFIRMATION & AUDIT SUMMARY ---');
  console.log('Transaction Status:       ', transactionResult.status);
  console.log('Scheme 120377 Holdings:   ', transactionResult.holdingsInserted);
  console.log('Weight Sum Reconciled:    ', transactionResult.weightSum.toFixed(6) + '%');
  console.log('Market Value Reconciled:  ', '₹' + (transactionResult.marketValueInInr / 10000000.0).toFixed(4) + ' Cr');
  console.log('REQ-20 Schemes Updated:   ', transactionResult.req20Updated);
  console.log('New Securities Created:   ', transactionResult.newSecurities);
  console.log('Total DB Holdings:        ', transactionResult.totalHoldings);
  console.log('Total DB Securities:      ', transactionResult.totalSecurities);
  console.log('Total Verified Schemes:   ', transactionResult.totalVerifiedSchemes);
  console.log('\n================================================================================');
  console.log('CONTROLLED PILOT EXECUTION COMPLETED WITH 100% MATHEMATICAL & TRANSACTION FIDELITY');
  console.log('================================================================================');
}

// Module export for inspection and conditional CLI execution
module.exports = {
  executeBatch1ControlledPilot,
  REQ20_SCHEMES,
  EXPECTED_FULL_ROW_SHA256,
  EXPECTED_EXTRACTION_SIZE_BYTES,
  EXPECTED_EXTRACTION_SHA256,
  APPROVED_CASH_ROWS,
  validateIsinCheckDigit,
  getCanonicalHoldingsSql
};

if (require.main === module) {
  executeBatch1ControlledPilot()
    .catch(err => {
      console.error('\n*** CRITICAL TRANSACTION FAILURE — AUTOMATIC ROLLBACK EXECUTED ***');
      console.error(err.message);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
