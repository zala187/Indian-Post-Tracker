-- =====================================================================
-- PRE-EXECUTION WARNING:
-- THIS SCRIPT IS STRICTLY PREPARED FOR AUDIT AND REVIEW PURPOSES ONLY.
-- DO NOT EXECUTE THIS SCRIPT WITHOUT SEPARATE EXPLICIT WRITTEN AUTHORIZATION.
-- NO DATABASE WRITES OR SCHEMA MODIFICATIONS ARE AUTHORIZED IN THIS TURN.
-- =====================================================================
-- File: task25k_consolidated_benchmark_corrections.sql
-- Audit Task: Task 25K-FINAL-REPAIR — Actual Row-Count Assertions Fix
-- Target Database: mf_tracker_v2 (PostgreSQL 18.6)
-- Target Table: mutual_funds
-- Target Population: Exactly 22 verified mismatch records (8 + 8 + 6)
-- Schema Alignment: Verified against Prisma schema and PostgreSQL columns
--                   (scheme_code, amc_id, benchmark, updated_at).
-- =====================================================================

-- ---------------------------------------------------------------------
-- TRANSACTION-SAFE ATOMIC CORRECTION BLOCK
-- ---------------------------------------------------------------------
BEGIN;

-- ---------------------------------------------------------------------
-- 1. PRE-UPDATE CANDIDATE VERIFICATION SELECT (INSIDE TRANSACTION)
-- Inspect the current state of the 22 candidate schemes before any UPDATE
-- ---------------------------------------------------------------------
SELECT 
    id,
    amc_id,
    scheme_code,
    scheme_name,
    category,
    plan_type,
    option_type,
    benchmark AS current_benchmark
FROM mutual_funds
WHERE scheme_code IN (
    -- Group 1: DSP Constant Maturity Gilt Fund (8 records)
    '131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300',
    -- Group 2: DSP Short Term Fund (8 records)
    '119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303',
    -- Group 3: Tata India Pharma & Healthcare Fund (6 records)
    '135807', '135808', '135809', '135810', '135811', '135812'
)
ORDER BY scheme_code;

-- ---------------------------------------------------------------------
-- 2. PL/pgSQL ATOMIC CORRECTION & ACTUAL AFFECTED ROW-COUNT ASSERTIONS
-- Encapsulates all 3 UPDATE statements and immediately captures actual
-- affected rows via GET DIAGNOSTICS ... = ROW_COUNT.
-- Any assertion failure raises an exception, automatically aborting
-- the enclosing transaction.
-- ---------------------------------------------------------------------
DO $$
DECLARE
    v_dsp_cm_rows INT := 0;
    v_dsp_st_rows INT := 0;
    v_tata_pharma_rows INT := 0;
    v_total_affected INT := 0;
BEGIN
    -- -----------------------------------------------------------------
    -- UPDATE 1: DSP 10 year Constant Maturity Gilt Fund (8 records)
    -- Source: 12_dsp_statutory_debt_2026_10.xlsx, Sheet [CONSTANT MATURITY], Cell B40
    -- Target Canonical Benchmark: 'CRISIL 10 Yr Gilt Index'
    -- Precondition: amc_id = 'dsp-mf' AND benchmark = 'CRISIL Dynamic Gilt Index'
    -- -----------------------------------------------------------------
    UPDATE mutual_funds
    SET benchmark = 'CRISIL 10 Yr Gilt Index',
        updated_at = NOW()
    WHERE scheme_code IN ('131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300')
      AND amc_id = (SELECT id FROM amcs WHERE code = 'dsp-mf')
      AND benchmark = 'CRISIL Dynamic Gilt Index';

    -- Capture actual affected rows immediately after execution
    GET DIAGNOSTICS v_dsp_cm_rows = ROW_COUNT;

    -- Strict assertion: exactly 8 rows must be affected
    IF v_dsp_cm_rows <> 8 THEN
        RAISE EXCEPTION 'Assertion Failed [Group 1 - DSP Constant Maturity Gilt]: Expected exactly 8 affected rows, but GET DIAGNOSTICS returned %', v_dsp_cm_rows;
    END IF;

    -- -----------------------------------------------------------------
    -- UPDATE 2: DSP Short Term Fund (8 records)
    -- Source: 12_dsp_statutory_debt_2026_10.xlsx, Sheet [SHORT], Cell B130
    -- Target Canonical Benchmark: 'CRISIL Short Duration Debt A-II Index'
    -- Precondition: amc_id = 'dsp-mf' AND benchmark = 'CRISIL Ultra Short Duration Debt A-I Index'
    -- -----------------------------------------------------------------
    UPDATE mutual_funds
    SET benchmark = 'CRISIL Short Duration Debt A-II Index',
        updated_at = NOW()
    WHERE scheme_code IN ('119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303')
      AND amc_id = (SELECT id FROM amcs WHERE code = 'dsp-mf')
      AND benchmark = 'CRISIL Ultra Short Duration Debt A-I Index';

    -- Capture actual affected rows immediately after execution
    GET DIAGNOSTICS v_dsp_st_rows = ROW_COUNT;

    -- Strict assertion: exactly 8 rows must be affected
    IF v_dsp_st_rows <> 8 THEN
        RAISE EXCEPTION 'Assertion Failed [Group 2 - DSP Short Term]: Expected exactly 8 affected rows, but GET DIAGNOSTICS returned %', v_dsp_st_rows;
    END IF;

    -- -----------------------------------------------------------------
    -- UPDATE 3: Tata India Pharma & Healthcare Fund (6 records)
    -- Source: 71_tata_all_schemes_2026_10.xlsx, Sheet [Tata Scheme Risk-o-Meter], Row 30, Cell D30
    -- Addendum: Notice-cum-Addendum effective August 07, 2025 ('BSE Healthcare TRI')
    -- Target Canonical Benchmark: 'BSE HEALTHCARE'
    -- Precondition: amc_id = 'tata-mf' AND benchmark = 'Nifty Pharma'
    -- -----------------------------------------------------------------
    UPDATE mutual_funds
    SET benchmark = 'BSE HEALTHCARE',
        updated_at = NOW()
    WHERE scheme_code IN ('135807', '135808', '135809', '135810', '135811', '135812')
      AND amc_id = (SELECT id FROM amcs WHERE code = 'tata-mf')
      AND benchmark = 'Nifty Pharma';

    -- Capture actual affected rows immediately after execution
    GET DIAGNOSTICS v_tata_pharma_rows = ROW_COUNT;

    -- Strict assertion: exactly 6 rows must be affected
    IF v_tata_pharma_rows <> 6 THEN
        RAISE EXCEPTION 'Assertion Failed [Group 3 - Tata Pharma]: Expected exactly 6 affected rows, but GET DIAGNOSTICS returned %', v_tata_pharma_rows;
    END IF;

    -- -----------------------------------------------------------------
    -- CUMULATIVE AFFECTED ROW ASSERTION: Exactly 22 rows total
    -- -----------------------------------------------------------------
    v_total_affected := v_dsp_cm_rows + v_dsp_st_rows + v_tata_pharma_rows;
    IF v_total_affected <> 22 THEN
        RAISE EXCEPTION 'Assertion Failed [Total Affected Rows]: Expected exactly 22 total affected rows, but GET DIAGNOSTICS sum returned %', v_total_affected;
    END IF;

    RAISE NOTICE 'TRANSACTION ASSERTION PASSED: All 22 target schemes successfully updated (DSP CM: %, DSP ST: %, Tata Pharma: %).', 
        v_dsp_cm_rows, v_dsp_st_rows, v_tata_pharma_rows;
END $$;

-- ---------------------------------------------------------------------
-- 3. POST-UPDATE VERIFICATION SELECT (INSIDE TRANSACTION, BEFORE COMMIT)
-- Inspect the verified state of the 22 schemes inside the transaction
-- ---------------------------------------------------------------------
SELECT 
    id,
    amc_id,
    scheme_code,
    scheme_name,
    category,
    plan_type,
    option_type,
    benchmark AS verified_benchmark,
    updated_at
FROM mutual_funds
WHERE scheme_code IN (
    '131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300',
    '119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303',
    '135807', '135808', '135809', '135810', '135811', '135812'
)
ORDER BY scheme_code;

COMMIT;
-- =====================================================================
-- END OF CONSOLIDATED CORRECTION SCRIPT
-- =====================================================================
