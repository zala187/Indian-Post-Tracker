# PROMPT 6C: SOURCE WORKBOOK & AUDIT TRAIL FORENSIC VERIFICATION

**Audit Date:** November 19, 2026  
**Auditor:** Independent Forensic Audit Agent (Antigravity)  
**Primary Source Workbook:** `backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx`  
**Target Ingestion Script:** `backend/scripts/ingest_tata_oct2026_isolated.cjs`  
**Target Log Table:** `batch_sync_logs` in `mf_tracker_task4_isolated`  
**Production Isolation:** `mf_tracker` (Localhost:5432)  

---

## 1. Physical Workbook Provenance & Cryptographic Verification

The source file was inspected directly from disk using Node.js filesystem and crypto modules:

| Property | Independent Audit Measurement | Prior PROMPT 6B Claim | Verification Verdict |
|:---------|:------------------------------|:---------------------|:--------------------|
| **Absolute Path** | `c:\Users\zalam\OneDrive\Documents\Anti\Indian-Post-Tracker\backend\data\evidence-closure-task25g\tata_all_schemes_2026_10.xlsx` | Same | **CONFIRMED** |
| **File Size** | 1,794,020 bytes | 1,794,020 bytes | **EXACT MATCH** |
| **SHA-256 Checksum** | `895df20f157f6e0ebf119b701af5b3667f595c7e9241fb8f812dfaa4cd4fb7a0` | `895df20f157f6e0ebf119b701af5b3667f595c7e9241fb8f812dfaa4cd4fb7a0` | **IDENTICAL HASH** |
| **Target Worksheet** | `TCORPBF` | `TCORPBF` | **CONFIRMED** |
| **Worksheet Dimensions** | 283 rows × 15 columns | 283 rows | **CONFIRMED** |

---

## 2. Statutory Header & Footer Inspection

Inspection of raw worksheet `TCORPBF` cells revealed authentic statutory disclosure metadata:
- **Row 0:** `"TATA CORPORATE BOND FUND (An open ended debt scheme predominantly investing in AA+ and above rated corporate bonds. A relatively high interest rate risk and moderate credit risk)"`
- **Row 2:** Scheme Name: `"Tata Corporate Bond Fund"`
- **Row 19:** Reporting Period: `"Portfolio as on 31-10-26"`
- **Row 128:** Direct IDCW Option NAV: `"DIRECT - PERIODIC IDCW"` -> **`13.4048`**
- **Row 129:** Direct Growth Option NAV: `"DIRECT - GROWTH"` -> **`13.4048`**
- **Row 109:** TREPS Market Value: `2,041.87 Lakhs` (0.78%)
- **Row 110:** Repo Market Value: `19,327.96 Lakhs` (7.35%)
- **Row 114:** Net Current Assets: `7,237.7676 Lakhs` (2.73%)
- **Row 115:** Net Assets Grand Total: `262,880.0476 Lakhs` (₹2,628.8005 Crores, 100.00%)

---

## 3. Batch Sync Audit Trail Verification

The isolated database audit trail was queried for the execution record corresponding to this ingestion:

```sql
SELECT id, "mutualFundId", "portfolioMonth", "recordsProcessed", status, "executionTimeMs", source, "createdAt"
FROM batch_sync_logs
WHERE id = 2282;
```

### Log Record Details:
- **`id`:** `2282`
- **`mutualFundId`:** `137`
- **`portfolioMonth`:** `2026-10-31`
- **`recordsProcessed`:** `56`
- **`status`:** `"SUCCESS"`
- **`source`:** `"tata_all_schemes_2026_10.xlsx::TCORPBF (SHA256: 895df20f157f6e0e)"`
- **`executionTimeMs`:** `97` ms
- **`errorMessage`:** `NULL`
- **`createdAt`:** `2026-11-19T06:33:43.766Z`

The audit trail explicitly binds the 56 ingested holdings to the physical file hash and worksheet.

---

## 4. Production Database (`mf_tracker`) Immutability Verification

To guarantee that PROMPT 6B did not contaminate or mutate production data, a strict comparison between baseline production counts and current counts was executed:

| Table / Metric | Baseline Production (`mf_tracker`) | Post-6B Production (`mf_tracker`) | Delta | Verdict |
|:---------------|:----------------------------------:|:---------------------------------:|:-----:|:-------:|
| `fund_holdings` | 105,511 | 105,511 | **0** | **UNTOUCHED** |
| `mutual_funds` (Total) | 14,430 | 14,430 | **0** | **UNTOUCHED** |
| `PORTFOLIO_VERIFIED` Funds | 1,798 | 1,798 | **0** | **UNTOUCHED** |
| `PORTFOLIO_UNAVAILABLE` Funds | 12,632 | 12,632 | **0** | **UNTOUCHED** |
| `securities` | 3,732 | 3,732 | **0** | **UNTOUCHED** |
| `batch_sync_logs` | 2,245 | 2,245 | **0** | **UNTOUCHED** |
| Fund 137 Status in Prod | `PORTFOLIO_UNAVAILABLE` | `PORTFOLIO_UNAVAILABLE` | **0** | **UNTOUCHED** |
| Fund 137 Holdings in Prod | 0 | 0 | **0** | **UNTOUCHED** |

**Forensic Finding:** Zero mutations occurred in the production database `mf_tracker`. All changes remain strictly quarantined in `mf_tracker_task4_isolated`.
