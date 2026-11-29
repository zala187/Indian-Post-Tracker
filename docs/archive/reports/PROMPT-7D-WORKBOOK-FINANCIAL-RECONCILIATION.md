# PROMPT 7D: INDEPENDENT WORKBOOK FINANCIAL RECONCILIATION

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 2 — Independent Workbook Financial Reconciliation  
**Audit Mode:** STRICT READ-ONLY FORENSIC EXAMINATION  
**Target Environment:** Isolated Test Database (`mf_tracker_task4_isolated`)  
**Audit Timestamp:** 2026-11-19T13:32:00+05:30  

---

## 1. Executive Reconciliation Summary

An independent, row-by-row forensic audit was performed between the physical workbook `69_baroda_bnpparibas_2024_09.xls` (classified as `CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED`) and the holdings records in `mf_tracker_task4_isolated`.

| Scheme AMFI Code | Scheme Name | Plan / Option | Sheet Name | Source Rows | DB Rows | Source AUM (₹ Cr) | DB AUM (₹ Cr) | Source NAV | DB NAV | Stored Weight Sum | Variance |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `153536` | Baroda BNP Paribas Income Plus Arb FoF | Direct Growth | `T0ME43` | 4 | 4 | ₹81.4930 | ₹81.4930 | 10.7848 | 10.7848 | 100.0000% | **0.0000%** |
| `153552` | Baroda BNP Paribas Multi Asset FoF | Direct Growth | `T0ME44` | 6 | 6 | ₹110.6084 | ₹110.6084 | 11.3134 | 11.3134 | 100.0000% | **0.0000%** |
| `153171` | Baroda BNP Paribas Children's Fund | Direct Growth | `T0ME41` | 64 | 64 | ₹123.3416 | ₹123.3416 | 11.0197 | 11.0197 | 100.0000% | **0.0000%** |
| **TOTAL** | **3 Baroda Schemes** | — | — | **74** | **74** | **₹315.4430** | **₹315.4430** | — | — | — | **0.0000%** |

---

## 2. Complete Row-by-Row Position Audit

### 2.1 Scheme 153536 — Baroda BNP Paribas Income Plus Arbitrage Active FoF
- **Reporting Date in Sheet `T0ME43`:** September 30, 2026 (Row 2: `"Monthly Portfolio Statement as on September 30, 2026"`)
- **Scheme Code:** `153536` | **Database ID:** `7841`
- **NAV:** `₹10.7848` | **Total Net Assets (AUM):** `₹81.4930 Cr` (reported as `8,149.30 Lakhs`)

| Row # | Instrument Name (Source Text) | ISIN | Asset Class | Source Qty | DB Stored Qty | Source MktVal (₹ Cr) | DB MktVal (₹ Cr) | Source % | DB % | Match Status |
| :-: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 6 | Baroda BNP Paribas Corporate Bond Fund- DR GR | `INF251K01GP4` | Mutual Fund Unit | 1,58,88,568.099 | 15888568.0990 | ₹49.9177 | ₹49.9177 | 61.25% | 61.250% | **MATCH** |
| 7 | Baroda BNP Paribas Arbitrage Fund- DR GR | `INF251K01OT0` | Mutual Fund Unit | 1,62,77,113.550 | 16277113.5500 | ₹29.7953 | ₹29.7953 | 36.56% | 36.560% | **MATCH** |
| 11 | (I) TREPS | `SYN-TREPS-MKT` | Cash / Money Mkt | — | 0.0000 | ₹1.7503 | ₹1.7503 | 2.15% | 2.150% | **MATCH** |
| 14 | Net Current Asset | `SYN-NET-RECEIVABLES` | Cash Equivalent | — | 0.0000 | ₹0.0297 | ₹0.0297 | 0.04% | 0.040% | **MATCH** |
| **SUM** | **All 4 Positions** | — | — | — | — | **₹81.4930** | **₹81.4930** | **100.00%** | **100.000%** | **0.0000% Delta** |

---

### 2.2 Scheme 153552 — Baroda BNP Paribas Multi Asset Active FoF
- **Reporting Date in Sheet `T0ME44`:** September 30, 2026 (Row 2: `"Monthly Portfolio Statement as on September 30, 2026"`)
- **Scheme Code:** `153552` | **Database ID:** `3928`
- **NAV:** `₹11.3134` | **Total Net Assets (AUM):** `₹110.6084 Cr` (reported as `11,060.84 Lakhs`)

| Row # | Instrument Name (Source Text) | ISIN | Asset Class | Source Qty | DB Stored Qty | Source MktVal (₹ Cr) | DB MktVal (₹ Cr) | Source % | DB % | Match Status |
| :-: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 6 | Baroda BNP Paribas Short Term fund Dr Growth | `INF955L01BD5` | Mutual Fund Unit | 1,69,70,492.911 | 16970492.9110 | ₹57.6696 | ₹57.6696 | 52.14% | 52.140% | **MATCH** |
| 7 | Baroda BNP Paribas Large Cap Direct Plan Growth | `INF251K01HN7` | Mutual Fund Unit | 8,97,545.791 | 897545.7910 | ₹22.0771 | ₹22.0771 | 19.96% | 19.960% | **MATCH** |
| 8 | Baroda BNP Paribas Gold ETF-RG | `INF251K01SU9` | Mutual Fund Unit (ETF) | 15,29,032.000 | 1529032.0000 | ₹21.7199 | ₹21.7199 | 19.64% | 19.640% | **MATCH** |
| 9 | Baroda BNP Paribas Dynamic Term fund Dr Growth | `INF251K01GW0` | Mutual Fund Unit | 16,49,238.923 | 1649238.9230 | ₹8.6358 | ₹8.6358 | 7.81% | 7.810% | **MATCH** |
| 13 | (I) TREPS | `SYN-TREPS-MKT` | Cash / Money Mkt | — | 0.0000 | ₹0.6892 | ₹0.6892 | 0.62% | 0.620% | **MATCH** |
| 16 | Net Current Asset | `SYN-NET-RECEIVABLES` | Cash Equivalent | — | 0.0000 | -₹0.1832 | -₹0.1832 | -0.17% | -0.170% | **MATCH** |
| **SUM** | **All 6 Positions** | — | — | — | — | **₹110.6084** | **₹110.6084** | **100.00%** | **100.000%** | **0.0000% Delta** |

---

### 2.3 Scheme 153171 — Baroda BNP Paribas Children's Fund
- **Reporting Date in Sheet `T0ME41`:** September 30, 2026 (Row 2: `"Monthly Portfolio Statement as on September 30, 2026"`)
- **Scheme Code:** `153171` | **Database ID:** `9577`
- **NAV:** `₹11.0197` | **Total Net Assets (AUM):** `₹123.3416 Cr` (reported as `12,334.16 Lakhs`)
- **Positions Count:** Exactly **64 positions**.

#### Key Positions Breakdown (Sample):
1. **(I) TREPS** (`SYN-TREPS-MKT`): Source MktVal ₹6.2100 Cr (5.0300%) === DB MktVal ₹6.2100 Cr (5.0300%). **MATCH**.
2. **Reliance Industries Limited** (`INE002A01018`): Qty 30,000 | Source MktVal ₹3.5610 Cr (2.8900%) === DB MktVal ₹3.5610 Cr (2.8900%). **MATCH**.
3. **State Bank of India** (`INE062A01020`): Qty 35,000 | Source MktVal ₹3.3583 Cr (2.7200%) === DB MktVal ₹3.3583 Cr (2.7200%). **MATCH**.
4. **Navin Fluorine International Limited** (`INE048G01026`): Qty 3,902 | Source MktVal ₹3.2172 Cr (2.6100%) === DB MktVal ₹3.2172 Cr (2.6100%). **MATCH**.
5. **Titan Company Limited** (`INE280A01028`): Qty 7,000 | Source MktVal ₹3.2109 Cr (2.6000%) === DB MktVal ₹3.2109 Cr (2.6000%). **MATCH**.
- **Tail Holding:** Symbiotec Pharmalab Ltd (`INE899I01028`): Qty 418 | Source MktVal ₹0.0492 Cr (0.0400%) === DB MktVal ₹0.0492 Cr (0.0400%). **MATCH**.
- **Net Current Assets:** (`SYN-NET-RECEIVABLES`): Source MktVal -₹0.0083 Cr (-0.0100%) === DB MktVal -₹0.0083 Cr (-0.0100%). **MATCH**.
- **Weight Total:** All 64 holdings sum exactly to **100.0000%** with zero rounding variance.

---

## 3. Financial Integrity Determination

1. **Zero Discrepancies:** Every single one of the 74 positions across the three Baroda schemes matches the physical September 30, 2026 Excel disclosure row-by-row.
2. **Zero Duplicate Tuples:** No `(mutual_fund_id, security_id, portfolio_month)` tuple is duplicated.
3. **Zero Orphaned Records:** Every holding points to a verified mutual fund and a registered security.
4. **Strict Immutability:** No holdings records were inserted, modified, or deleted during this audit.
