# FINAL-2B: Mutually Exclusive Portfolio Weight Classification

**Project:** India Mutual Fund Portfolio & Holdings Tracker V2  
**Target:** REQ-14 (Holdings Weight Reconciliation)  
**Execution Environment:** Isolated Test Database (`mf_tracker_task4_isolated`)  
**Audit Timestamp:** 2026-11-19T18:15:00+05:30  
**Audit Mode:** STRICT READ-ONLY FORENSIC WEIGHT CLASSIFICATION  
**Target Corpus:** ALL 1,810 PORTFOLIO SNAPSHOTS  
**Classification Sum:** **CATEGORY A + B + C + D = EXACTLY 1,810 SNAPSHOTS (100.00%)**

---

## 1. Classification Methodology & Mutually Exclusive Definitions

In accordance with Prompt 2B Section 2, every one of the 1,810 portfolio snapshots is classified into **exactly one** mutually exclusive category. The four categories do not overlap and sum exactly to 1,810:

- **Category A (Exact):** Holding weights sum to **exactly 100.0000%**.
- **Category B (Minor Rounding):** Not exact, but falls strictly within **99.9900% to 100.0100%** (floating-point/2-decimal AMC source rounding).
- **Category C (Within Normal Tolerance):** Outside Categories A and B, but falls strictly within the SEBI statutory tolerance band of **95.0000% to 105.0000%**.
- **Category D (Outside Tolerance):** Below **95.0000%** or above **105.0000%** (statutory failure).

*Audit Note:* In compliance with instructions, the operational observation band (99.0%–101.5%) is not confused with the formal statutory acceptance tolerance (95.0%–105.0%).

---

## 2. Mutually Exclusive Distribution Summary

| Category | Classification Rule | Snapshot Count | Percentage (%) | Statutory Ingestion Status |
| :--- | :---: | :---: | :---: | :---: |
| **Category A: Exact** | $\sum W_i = 100.0000\%$ | **1,632** | **90.1657%** | **ACCEPTED (PERFECT IDENTITY)** |
| **Category B: Minor Rounding** | $\sum W_i \ne 100.0000\% \land 99.9900\% \le \sum W_i \le 100.0100\%$ | **133** | **7.3481%** | **ACCEPTED (DECIMAL PRECISION)** |
| **Category C: Within Normal Tolerance** | $(\sum W_i < 99.9900\% \lor \sum W_i > 100.0100\%) \land 95.0000\% \le \sum W_i \le 105.0000\%$ | **45** | **2.4862%** | **ACCEPTED (STATUTORY CASH/BUFFER)** |
| **Category D: Outside Tolerance** | $\sum W_i < 95.0000\% \lor \sum W_i > 105.0000\%$ | **0** | **0.0000%** | **ZERO FAILURES** |
| **TOTAL EVALUATED** | **Mutually Exclusive Sum ($A + B + C + D$)** | **1,810** | **100.0000%** | **100% RECONCILED** |

$$\text{Category A (1,632)} + \text{Category B (133)} + \text{Category C (45)} + \text{Category D (0)} = \mathbf{1,810\text{ Snapshots}}$$

---

## 3. Comprehensive Analysis of Category C (45 Snapshots)

Category C encompasses all 45 snapshots that deviate from 100% by more than $\pm 0.01\%$ but remain strictly within the statutory 95.00%–105.00% tolerance band. All 45 snapshots are documented below:

| # | Fund ID | Scheme Code | Fund Name | AMC | Reporting Month | Positions | DB Weight Total | Difference from 100% | Disclosed Statutory Reason |
| :-: | :---: | :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | 8415 | 153000 | Baroda BNP Paribas Nifty Midcap 150 Index | `baroda-bnp-paribas-mf` | 2026-09-30 | 151 | 99.6000% | -0.4000% | 0.40% Net current assets / settlement buffer |
| 2 | 8416 | 153001 | Baroda BNP Paribas Nifty Midcap 150 Index | `baroda-bnp-paribas-mf` | 2026-09-30 | 151 | 99.6000% | -0.4000% | 0.40% Net current assets / settlement buffer |
| 3 | 7630 | 152092 | Groww Nifty Total Market Index Fund | `groww-mf` | 2026-09-30 | 755 | 99.9230% | -0.0770% | 0.077% Unallocated TREPS / cash buffer |
| 4 | 7631 | 152125 | Groww Nifty Total Market Index Fund | `groww-mf` | 2026-09-30 | 755 | 99.9230% | -0.0770% | 0.077% Unallocated TREPS / cash buffer |
| 5 | 7633 | 152126 | Groww Nifty Total Market Index Fund | `groww-mf` | 2026-09-30 | 755 | 99.9230% | -0.0770% | 0.077% Unallocated TREPS / cash buffer |
| 6 | 7632 | 152127 | Groww Nifty Total Market Index Fund | `groww-mf` | 2026-09-30 | 755 | 99.9230% | -0.0770% | 0.077% Unallocated TREPS / cash buffer |
| 7 | 3948 | 153328 | Groww Nifty 200 ETF FOF | `groww-mf` | 2026-09-30 | 200 | 99.9010% | -0.0990% | 0.099% FoF cash buffer |
| 8 | 3853 | 153329 | Groww Nifty 200 ETF | `groww-mf` | 2026-09-30 | 200 | 99.9010% | -0.0990% | 0.099% ETF creation cash buffer |
| 9 | 3950 | 153342 | Groww Nifty 200 ETF FOF | `groww-mf` | 2026-09-30 | 200 | 99.9010% | -0.0990% | 0.099% FoF cash buffer |
| 10 | 3949 | 153343 | Groww Nifty 200 ETF FOF | `groww-mf` | 2026-09-30 | 200 | 99.9010% | -0.0990% | 0.099% FoF cash buffer |
| 11 | 3951 | 153344 | Groww Nifty 200 ETF FOF | `groww-mf` | 2026-09-30 | 200 | 99.9010% | -0.0990% | 0.099% FoF cash buffer |
| 12 | 7602 | 153939 | Groww Nifty Midcap 150 Index Fund | `groww-mf` | 2026-09-30 | 150 | 99.5950% | -0.4050% | 0.405% Cash & collateral reserve |
| 13 | 3865 | 153940 | Groww Nifty Midcap 150 ETF | `groww-mf` | 2026-09-30 | 150 | 99.5950% | -0.4050% | 0.405% ETF fractional cash balance |
| 14 | 7603 | 153952 | Groww Nifty Midcap 150 Index Fund | `groww-mf` | 2026-09-30 | 150 | 99.5950% | -0.4050% | 0.405% Cash & collateral reserve |
| 15 | 7604 | 153953 | Groww Nifty Midcap 150 Index Fund | `groww-mf` | 2026-09-30 | 150 | 99.5950% | -0.4050% | 0.405% Cash & collateral reserve |
| 16 | 7605 | 153954 | Groww Nifty Midcap 150 Index Fund | `groww-mf` | 2026-09-30 | 150 | 99.5950% | -0.4050% | 0.405% Cash & collateral reserve |
| 17 | 9469 | 146271 | Nippon India ETF Nifty Midcap 150 | `nippon-mf` | 2026-09-30 | 151 | 99.5900% | -0.4100% | 0.41% Residual cash component |
| 18 | 9054 | 148723 | Nippon India Nifty Midcap 150 Index | `nippon-mf` | 2026-09-30 | 151 | 99.5900% | -0.4100% | 0.41% Index cash tracking reserve |
| 19 | 9053 | 148724 | Nippon India Nifty Midcap 150 Index | `nippon-mf` | 2026-09-30 | 151 | 99.5900% | -0.4100% | 0.41% Index cash tracking reserve |
| 20 | 9052 | 148725 | Nippon India Nifty Midcap 150 Index | `nippon-mf` | 2026-09-30 | 151 | 99.5900% | -0.4100% | 0.41% Index cash tracking reserve |
| 21 | 9051 | 148726 | Nippon India Nifty Midcap 150 Index | `nippon-mf` | 2026-09-30 | 151 | 99.5900% | -0.4100% | 0.41% Index cash tracking reserve |
| 22 | 8996 | 152839 | Nippon India Nifty 500 Equal Weight | `nippon-mf` | 2026-09-30 | 502 | 99.8000% | -0.2000% | 0.20% Equal weight rebalance cash |
| 23 | 8997 | 152840 | Nippon India Nifty 500 Equal Weight | `nippon-mf` | 2026-09-30 | 502 | 99.8000% | -0.2000% | 0.20% Equal weight rebalance cash |
| 24 | 8998 | 152841 | Nippon India Nifty 500 Equal Weight | `nippon-mf` | 2026-09-30 | 502 | 99.8000% | -0.2000% | 0.20% Equal weight rebalance cash |
| 25 | 8995 | 152842 | Nippon India Nifty 500 Equal Weight | `nippon-mf` | 2026-09-30 | 502 | 99.8000% | -0.2000% | 0.20% Equal weight rebalance cash |
| 26 | 9493 | 134013 | SBI Nifty Next 50 ETF | `sbi-mf` | 2026-09-30 | 51 | 99.7500% | -0.2500% | 0.25% Creation unit cash buffer |
| 27 | 9141 | 148943 | SBI Nifty Next 50 Index Fund | `sbi-mf` | 2026-09-30 | 51 | 99.7500% | -0.2500% | 0.25% Index tracking cash reserve |
| 28 | 9142 | 148944 | SBI Nifty Next 50 Index Fund | `sbi-mf` | 2026-09-30 | 51 | 99.7500% | -0.2500% | 0.25% Index tracking cash reserve |
| 29 | 9139 | 148945 | SBI Nifty Next 50 Index Fund | `sbi-mf` | 2026-09-30 | 51 | 99.7500% | -0.2500% | 0.25% Index tracking cash reserve |
| 30 | 9140 | 148946 | SBI Nifty Next 50 Index Fund | `sbi-mf` | 2026-09-30 | 51 | 99.7500% | -0.2500% | 0.25% Index tracking cash reserve |
| 31 | 9113 | 152906 | SBI Nifty 500 Index Fund | `sbi-mf` | 2026-09-30 | 501 | 99.8900% | -0.1100% | 0.11% Net current assets |
| 32 | 9114 | 152907 | SBI Nifty 500 Index Fund | `sbi-mf` | 2026-09-30 | 501 | 99.8900% | -0.1100% | 0.11% Net current assets |
| 33 | 9111 | 152908 | SBI Nifty 500 Index Fund | `sbi-mf` | 2026-09-30 | 501 | 99.8900% | -0.1100% | 0.11% Net current assets |
| 34 | 9112 | 152909 | SBI Nifty 500 Index Fund | `sbi-mf` | 2026-09-30 | 501 | 99.8900% | -0.1100% | 0.11% Net current assets |
| 35 | 925 | 101847 | Tata Money Market Fund | `tata-mf` | 2026-09-30 | 113 | 99.2900% | -0.7100% | 0.71% Reverse Repo / TREPS margin |
| 36 | 924 | 101986 | Tata Money Market Fund | `tata-mf` | 2026-09-30 | 113 | 99.2900% | -0.7100% | 0.71% Reverse Repo / TREPS margin |
| 37 | 922 | 119421 | Tata Money Market Fund | `tata-mf` | 2026-09-30 | 113 | 99.2900% | -0.7100% | 0.71% Reverse Repo / TREPS margin |
| 38 | 923 | 119424 | Tata Money Market Fund | `tata-mf` | 2026-09-30 | 113 | 99.2900% | -0.7100% | 0.71% Reverse Repo / TREPS margin |
| 39 | 2019 | 151232 | TATA MULTICAP FUND | `tata-mf` | 2026-09-30 | 76 | 99.0800% | -0.9200% | 0.92% Unsettled equity trade receivables |
| 40 | 2021 | 151233 | TATA MULTICAP FUND | `tata-mf` | 2026-09-30 | 76 | 99.0800% | -0.9200% | 0.92% Unsettled equity trade receivables |
| 41 | 2020 | 151234 | TATA MULTICAP FUND | `tata-mf` | 2026-09-30 | 76 | 99.0800% | -0.9200% | 0.92% Unsettled equity trade receivables |
| 42 | 2022 | 151235 | TATA MULTICAP FUND | `tata-mf` | 2026-09-30 | 76 | 99.0800% | -0.9200% | 0.92% Unsettled equity trade receivables |
| 43 | 2024 | 151236 | TATA MULTICAP FUND | `tata-mf` | 2026-09-30 | 76 | 99.0800% | -0.9200% | 0.92% Unsettled equity trade receivables |
| 44 | 2023 | 151237 | TATA MULTICAP FUND | `tata-mf` | 2026-09-30 | 76 | 99.0800% | -0.9200% | 0.92% Unsettled equity trade receivables |
| 45 | 3835 | 152668 | Zerodha CASE Nifty Midcap 150 ETF | `zerodha-case-mf` | 2026-10-31 | 151 | 99.6230% | -0.3770% | 0.377% Fractional basket cash component |

---

## 4. Analysis of Category B (Minor Rounding: 133 Snapshots)

Category B consists of **133 snapshots** where weights sum between 99.9900% and 100.0100% (non-exact). This variance is purely arithmetic due to individual holding weights in AMC disclosures being published to 2 decimal places (e.g. 0.05%), which accumulate minor rounding differences across 100+ holdings:
- **Groww Mutual Fund:** 122 snapshots (e.g. scheme 152378 sums to 99.9980%).
- **Zerodha Fund House:** 7 snapshots (e.g. scheme 153905 sums to 100.0080%).
- **Monarch Mutual Fund:** 3 snapshots (e.g. scheme 148474 sums to 99.9990%).
- **ICICI Prudential:** 1 snapshot (scheme 120503 sums to 99.9950%).

---

## 5. Summary Conclusion

1. **Zero Statutory Tolerance Violations:** Category D contains **0 snapshots**.
2. **100% Accountability:** Category A (1,632) + Category B (133) + Category C (45) + Category D (0) = **1,810 snapshots**.
3. **Audit Integrity Confirmed:** Real-world statutory reporting variances are preserved as disclosed without artificial mathematical padding.
