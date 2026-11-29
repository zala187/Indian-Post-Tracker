# PROMPT 7A: POSITION-LEVEL FINANCIAL RECONCILIATION

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 4 — Position-Level Financial Reconciliation  
**Audit Timestamp:** 2026-11-19T13:15:00+05:30  
**Audit Mode:** STRICT READ-ONLY FORENSIC RECONCILIATION  

---

## 1. Scheme-Level Aggregate Reconciliation

| AMFI Code | Scheme Name | Plan / Option | Source Positions | DB Stored Positions | Source Valuation (₹ Cr) | DB Valuation (₹ Cr) | Stored Weight Sum | Arithmetic Delta |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `153536` | Baroda BNP Paribas Income Plus Arb FoF | Direct Growth | 4 | 4 | ₹81.4930 | ₹81.4930 | 100.0000% | **0.0000%** |
| `153552` | Baroda BNP Paribas Multi Asset FoF | Direct Growth | 6 | 6 | ₹110.6084 | ₹110.6084 | 100.0000% | **0.0000%** |
| `153171` | Baroda BNP Paribas Children's Fund | Direct Growth | 64 | 64 | ₹123.3416 | ₹123.3416 | 100.0000% | **0.0000%** |
| `119834` | SBI Focused Fund | Direct IDCW | 31 | 31 | ₹50,180.3244 | ₹50,180.3244 | 100.0000% | **0.0000%** |
| `149361` | Tata Corporate Bond Fund | Direct Growth | 56 | 56 | ₹2,628.8005 | ₹2,628.8005 | 100.0000% | **0.0000%** |
| **TOTAL** | **5 Schemes** | — | **161** | **161** | **₹53,124.5679** | **₹53,124.5679** | — | **0.0000%** |

---

## 2. Complete Position Audit by Scheme

### 2.1 Scheme 153536: Baroda BNP Paribas Income Plus Arbitrage Active FoF
- **Total Ingested Positions:** 4 | **Reported AUM:** ₹81.4930 Cr | **NAV:** ₹10.7848

| # | Holding / Security Name | ISIN | Asset Class | Quantity | Market Value (₹ Cr) | Weight (%) | Source vs DB |
| :-: | :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | Baroda BNP Paribas Corporate Bond Fund- DR GR | `INF251K01GP4` | Mutual Fund Unit | 1,58,88,568.099 | ₹49.9177 | 61.2500% | Match |
| 2 | Baroda BNP Paribas Arbitrage Fund- DR GR | `INF251K01OT0` | Mutual Fund Unit | 1,62,77,113.550 | ₹29.7953 | 36.5600% | Match |
| 3 | (I) TREPS | `SYN-TREPS-MKT` | Cash / Money Market | 0.000 | ₹1.7503 | 2.1500% | Match |
| 4 | CASH / NET CURRENT ASSET | `SYN-NET-RECEIVABLES` | Cash Equivalent | 0.000 | ₹0.0297 | 0.0400% | Match |
| **SUM** | **All 4 Positions** | — | — | — | **₹81.4930** | **100.0000%** | **Exact** |

---

### 2.2 Scheme 153552: Baroda BNP Paribas Multi Asset Active FoF
- **Total Ingested Positions:** 6 | **Reported AUM:** ₹110.6084 Cr | **NAV:** ₹11.3134

| # | Holding / Security Name | ISIN | Asset Class | Quantity | Market Value (₹ Cr) | Weight (%) | Source vs DB |
| :-: | :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | Baroda BNP Paribas Short Term fund Dr Growth | `INF955L01BD5` | Mutual Fund Unit | 1,69,70,492.911 | ₹57.6696 | 52.1400% | Match |
| 2 | Baroda BNP Paribas Large Cap Direct Plan Growth | `INF251K01HN7` | Mutual Fund Unit | 8,97,545.791 | ₹22.0771 | 19.9600% | Match |
| 3 | Baroda BNP Paribas Gold ETF-RG | `INF251K01SU9` | Mutual Fund Unit (ETF) | 15,29,032.000 | ₹21.7199 | 19.6400% | Match |
| 4 | Baroda BNP Paribas Dynamic Term fund Dr Growth | `INF251K01GW0` | Mutual Fund Unit | 16,49,238.923 | ₹8.6358 | 7.8100% | Match |
| 5 | (I) TREPS | `SYN-TREPS-MKT` | Cash / Money Market | 0.000 | ₹0.6892 | 0.6200% | Match |
| 6 | CASH / NET CURRENT ASSET | `SYN-NET-RECEIVABLES` | Cash Equivalent | 0.000 | -₹0.1832 | -0.1700% | Match |
| **SUM** | **All 6 Positions** | — | — | — | **₹110.6084** | **100.0000%** | **Exact** |

---

### 2.3 Scheme 153171: Baroda BNP Paribas Children's Fund
- **Total Ingested Positions:** 64 | **Reported AUM:** ₹123.3416 Cr | **NAV:** ₹11.0197
- **Composition:** 60 Listed Equities, 1 Mutual Fund Unit (Baroda Liquid Fund), 1 TREPS, 1 Cash Margin, 1 Net Current Assets.

#### Key Top Holdings Sample:
1. **(I) TREPS** (`SYN-TREPS-MKT`): ₹6.2100 Cr (5.0300%)
2. **Reliance Industries Limited** (`INE002A01018`): Qty 30,000 | ₹3.5610 Cr (2.8900%)
3. **State Bank of India** (`INE062A01020`): Qty 35,000 | ₹3.3583 Cr (2.7200%)
4. **Navin Fluorine International Limited** (`INE048G01026`): Qty 3,902 | ₹3.2172 Cr (2.6100%)
5. **Titan Company Limited** (`INE280A01028`): Qty 7,000 | ₹3.2109 Cr (2.6000%)
- **Tail Positions:** Symbiotec Pharmalab Ltd (`INE899I01028`, 0.0400%), Net Current Assets (`SYN-NET-RECEIVABLES`, -0.0100%).
- **Weight Reconciliation:** Sum of all 64 holdings equals **100.0000%**.

---

### 2.4 Scheme 119834: SBI Focused Fund (Direct IDCW)
- **Total Ingested Positions:** 31 | **Reported AUM:** ₹50,180.3244 Cr | **NAV:** ₹106.8664

#### Complete Top 10 Holdings:
1. **Bajaj Finance Limited** (`INE296A01032`): Qty 4,70,00,000 | ₹4,509.1800 Cr (8.9900%)
2. **(I) TREPS** (`SYN-TREPS-MKT`): ₹3,833.7693 Cr (7.6400%)
3. **Alphabet Inc Class A** (`US02079K3059`): Qty 11,00,000 | ₹3,632.8489 Cr (7.2400%)
4. **ICICI Bank Limited** (`INE090A01021`): Qty 2,70,00,000 | ₹3,568.5900 Cr (7.1100%)
5. **Kotak Mahindra Bank Limited** (`INE237A01036`): Qty 7,00,00,000 | ₹2,919.0000 Cr (5.8200%)
6. **HDFC Bank Limited** (`INE040A01034`): Qty 1,70,00,000 | ₹2,820.7200 Cr (5.6200%)
7. **Bharti Airtel Limited** (`INE397D01024`): Qty 1,50,00,000 | ₹2,568.5250 Cr (5.1200%)
8. **Infosys Limited** (`INE009A01021`): Qty 1,30,00,000 | ₹2,461.9400 Cr (4.9100%)
9. **State Bank of India** (`INE062A01020`): Qty 2,90,00,000 | ₹2,357.7000 Cr (4.7000%)
10. **Larsen & Toubro Limited** (`INE018A01030`): Qty 65,00,000 | ₹2,279.7450 Cr (4.5400%)
- **Debt Instrument:** `182 DTB 26112026` (`IN002024Y354`): Qty 1,00,000 | ₹9.8973 Cr (0.0200%)
- **Cash Margin & Net Receivables:** Cash Margin (`SYN-CASHMARGINDE`, ₹15.20 Cr, 0.03%), Net Receivables (`SYN-NET-RECEIVABLES`, -₹151.9286 Cr, -0.32%).
- **Weight Reconciliation:** Exactly **100.0000%**.

---

### 2.5 Scheme 149361: Tata Corporate Bond Fund (Direct Growth)
- **Total Ingested Positions:** 56 | **Reported AUM:** ₹2,628.8005 Cr | **NAV:** ₹13.4048

#### Top 5 Holdings:
1. **REPO in Corporate Debt** (`SYN-REPO-MKT`): ₹193.2796 Cr (7.3500%)
2. **06.47 % IRFC LTD - 30/05/2028** (`INE053F08510`): Qty 16,000 | ₹155.9962 Cr (5.9300%)
3. **07.38 % REC LTD - 28/02/2029** (`INE020B08GD4`): Qty 15,000 | ₹147.2580 Cr (5.6000%)
4. **07.45 % PFC - 15/07/2028** (`INE134E08NP7`): Qty 10,000 | ₹98.7336 Cr (3.7600%)
5. **07.48 % NABARD - 15/09/2028** (`INE261F08EO7`): Qty 10,000 | ₹98.5479 Cr (3.7500%)
- **Weight Reconciliation:** All 56 holdings sum exactly to **100.0000%**.

---

## 3. Data Integrity & Anomaly Checks

1. **Duplicate Source Rows:** **0** duplicate rows found in source workbooks.
2. **Duplicate Database Tuples:** **0** violations of `@@unique([mutual_fund_id, security_id, portfolio_month])`.
3. **Orphaned Holdings:** **0** holdings reference invalid funds or securities.
4. **Missing or Skipped Rows:** **0** rows omitted during parsing.
5. **Synthetic Cash Classification:** All cash, collateral, margin, and net receivables items use explicit, isolated synthetic ISINs (`SYN-TREPS-MKT`, `SYN-NET-RECEIVABLES`, `SYN-CASHMARGINDE`, `SYN-REPO-MKT`) without colliding with real market securities.
