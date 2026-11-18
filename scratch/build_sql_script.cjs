const fs = require('fs');

function generateSql() {
  let sql = `-- =====================================================================
-- CONSOLIDATED BENCHMARK CORRECTION SCRIPT
-- Audit Task: Task 25K — Benchmark Regression & Readiness Plan
-- Database: mf_tracker_v2 (PostgreSQL 18.6)
-- Target Schemes: Exactly 22 VERIFIED_MISMATCH records
-- Execution Status: STRICTLY READ-ONLY (DO NOT EXECUTE IN THIS TURN)
-- =====================================================================

-- ---------------------------------------------------------------------
-- PRE-UPDATE AUDIT: Inspect current state of the 22 target records
-- ---------------------------------------------------------------------
SELECT 
    id,
    amfi_code,
    scheme_name,
    category,
    plan_type,
    option_type,
    benchmark AS current_benchmark
FROM mutual_funds
WHERE amfi_code IN (
    -- Group 1: DSP Constant Maturity Gilt Fund (8 records)
    '131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300',
    -- Group 2: DSP Short Term Fund (8 records)
    '119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303',
    -- Group 3: Tata India Pharma & Healthcare Fund (6 records)
    '135807', '135808', '135809', '135810', '135811', '135812'
)
ORDER BY amfi_code;

-- ---------------------------------------------------------------------
-- TRANSACTION-SAFE CORRECTION BLOCK
-- ---------------------------------------------------------------------
BEGIN;

-- 1. Correct DSP 10 year Constant Maturity Gilt Fund (8 records)
-- Source: 12_dsp_statutory_debt_2026_10.xlsx, Sheet [CONSTANT MATURITY], Cell B40
UPDATE mutual_funds
SET benchmark = 'CRISIL 10 Yr Gilt Index',
    updated_at = NOW()
WHERE amfi_code IN ('131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300')
  AND amc = 'dsp-mf'
  AND benchmark = 'CRISIL Dynamic Gilt Index';

-- 2. Correct DSP Short Term Fund (8 records)
-- Source: 12_dsp_statutory_debt_2026_10.xlsx, Sheet [SHORT], Cell B130
UPDATE mutual_funds
SET benchmark = 'CRISIL Short Duration Debt A-II Index',
    updated_at = NOW()
WHERE amfi_code IN ('119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303')
  AND amc = 'dsp-mf'
  AND benchmark = 'CRISIL Ultra Short Duration Debt A-I Index';

-- 3. Correct Tata India Pharma & Healthcare Fund (6 records)
-- Source: tata_all_schemes_2026_10.xlsx, Sheet [Tata Scheme Risk-o-Meter], Row 30, Cell D30
-- Addendum: Notice-cum-Addendum effective August 07, 2025
UPDATE mutual_funds
SET benchmark = 'BSE HEALTHCARE',
    updated_at = NOW()
WHERE amfi_code IN ('135807', '135808', '135809', '135810', '135811', '135812')
  AND amc = 'tata-mf'
  AND benchmark = 'Nifty Pharma';

-- ---------------------------------------------------------------------
-- ASSERTION VALIDATION: Verify exact row counts updated
-- ---------------------------------------------------------------------
DO $$
DECLARE
    v_dsp_cm_count INT;
    v_dsp_st_count INT;
    v_tata_pharma_count INT;
    v_total_updated INT;
BEGIN
    -- Verify Group 1 count
    SELECT COUNT(*) INTO v_dsp_cm_count
    FROM mutual_funds
    WHERE amfi_code IN ('131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300')
      AND benchmark = 'CRISIL 10 Yr Gilt Index';

    IF v_dsp_cm_count <> 8 THEN
        RAISE EXCEPTION 'Assertion Failed: Expected 8 DSP Constant Maturity records updated, got %', v_dsp_cm_count;
    END IF;

    -- Verify Group 2 count
    SELECT COUNT(*) INTO v_dsp_st_count
    FROM mutual_funds
    WHERE amfi_code IN ('119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303')
      AND benchmark = 'CRISIL Short Duration Debt A-II Index';

    IF v_dsp_st_count <> 8 THEN
        RAISE EXCEPTION 'Assertion Failed: Expected 8 DSP Short Term records updated, got %', v_dsp_st_count;
    END IF;

    -- Verify Group 3 count
    SELECT COUNT(*) INTO v_tata_pharma_count
    FROM mutual_funds
    WHERE amfi_code IN ('135807', '135808', '135809', '135810', '135811', '135812')
      AND benchmark = 'BSE HEALTHCARE';

    IF v_tata_pharma_count <> 6 THEN
        RAISE EXCEPTION 'Assertion Failed: Expected 6 Tata Pharma records updated, got %', v_tata_pharma_count;
    END IF;

    v_total_updated := v_dsp_cm_count + v_dsp_st_count + v_tata_pharma_count;
    IF v_total_updated <> 22 THEN
        RAISE EXCEPTION 'Assertion Failed: Total updated records must be exactly 22, got %', v_total_updated;
    END IF;
END $$;

-- ---------------------------------------------------------------------
-- POST-UPDATE AUDIT: Verify corrected state
-- ---------------------------------------------------------------------
SELECT 
    id,
    amfi_code,
    scheme_name,
    category,
    plan_type,
    option_type,
    benchmark AS verified_benchmark,
    updated_at
FROM mutual_funds
WHERE amfi_code IN (
    '131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300',
    '119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303',
    '135807', '135808', '135809', '135810', '135811', '135812'
)
ORDER BY amfi_code;

COMMIT;
-- =====================================================================
-- END OF CONSOLIDATED CORRECTION SCRIPT
-- =====================================================================
`;

  fs.writeFileSync('task25k_consolidated_benchmark_corrections.sql', sql, 'utf8');
  console.log('Saved task25k_consolidated_benchmark_corrections.sql');
}

generateSql();
