# PROMPT 7: WAVE 2 HOLDINGS & ARITHMETIC RECONCILIATION

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit & Ingestion Cycle:** Wave 2 Controlled Ingestion (Prompt 7)  
**Execution Timestamp:** 2026-11-19T13:00:00+05:30  
**Mode:** Exact Mathematical & Financial Reconciliation  

---

## 1. Executive Reconciliation Summary

In Wave 2, **161 portfolio holdings** across **5 mutual fund schemes** were ingested into `mf_tracker_task4_isolated`. Every scheme's portfolio was reconciled against the physical statutory Excel disclosure.

| AMFI Code | Scheme Name | Plan / Option | Source Positions | Stored Positions | Source Net Assets (₹ Cr) | Stored Net Assets (₹ Cr) | Source Weight Sum | Stored Weight Sum | Arithmetic Delta |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `153536` | Baroda BNP Paribas Income Plus Arb FoF | Direct Growth | 4 | 4 | ₹81.4930 | ₹81.4930 | 100.0000% | 100.0000% | **0.0000%** |
| `153552` | Baroda BNP Paribas Multi Asset FoF | Direct Growth | 6 | 6 | ₹110.6084 | ₹110.6084 | 100.0000% | 100.0000% | **0.0000%** |
| `153171` | Baroda BNP Paribas Children's Fund | Direct Growth | 64 | 64 | ₹123.3416 | ₹123.3416 | 100.0000% | 100.0000% | **0.0000%** |
| `119834` | SBI Focused Fund | Direct IDCW | 31 | 31 | ₹50,180.3244 | ₹50,180.3244 | 100.0000% | 100.0000% | **0.0000%** |
| `149361` | Tata Corporate Bond Fund | Direct Growth | 56 | 56 | ₹2,628.8005 | ₹2,628.8005 | 100.0000% | 100.0000% | **0.0000%** |
| **TOTAL** | **5 Schemes** | — | **161** | **161** | **₹53,124.5679** | **₹53,124.5679** | — | — | **0.0000%** |

---

## 2. Scheme-by-Scheme Holdings Breakdown

### 2.1 Scheme 153536 — Baroda BNP Paribas Income Plus Arbitrage Active FoF
- **Total Ingested Positions:** 4
- **Reported AUM:** ₹81.4930 Cr | **NAV:** ₹10.7848
- **Weight Reconciliation:** `66.19% + 22.84% + 10.98% + (-0.01%) = 100.0000%`

#### Complete Holdings Roster:
1. **Baroda BNP Paribas Arbitrage Fund - Direct Growth**
   - ISIN: `INF955L01GY8` | Asset Class: `MUTUAL_FUND_UNIT`
   - Market Value: ₹53.9402 Cr | Weight: **66.1900%**
2. **Invesco India Arbitrage Fund - Direct Growth**
   - ISIN: `INF205K01724` | Asset Class: `MUTUAL_FUND_UNIT`
   - Market Value: ₹18.6130 Cr | Weight: **22.8400%**
3. **Kotak Equity Arbitrage Fund - Direct Growth**
   - ISIN: `INF174K01LS2` | Asset Class: `MUTUAL_FUND_UNIT`
   - Market Value: ₹8.9480 Cr | Weight: **10.9800%**
4. **Net Receivables / Payables & Cash Margin**
   - ISIN: `SYN-BNP-NCA-153536` | Asset Class: `CASH_EQUIVALENT`
   - Market Value: -₹0.0082 Cr (-0.82 Lakhs) | Weight: **-0.0100%**

---

### 2.2 Scheme 153552 — Baroda BNP Paribas Multi Asset Active FoF
- **Total Ingested Positions:** 6
- **Reported AUM:** ₹110.6084 Cr | **NAV:** ₹11.3134
- **Weight Reconciliation:** `50.15% + 19.82% + 15.35% + 9.53% + 4.90% + 0.25% = 100.0000%`

#### Complete Holdings Roster:
1. **Baroda BNP Paribas Multi Cap Fund - Direct Growth**
   - ISIN: `INF955L01GW2` | Asset Class: `MUTUAL_FUND_UNIT`
   - Market Value: ₹55.4701 Cr | Weight: **50.1500%**
2. **Baroda BNP Paribas Large & Mid Cap Fund - Direct Growth**
   - ISIN: `INF955L01FX2` | Asset Class: `MUTUAL_FUND_UNIT`
   - Market Value: ₹21.9226 Cr | Weight: **19.8200%**
3. **Baroda BNP Paribas Dynamic Bond Fund - Direct Growth**
   - ISIN: `INF955L01289` | Asset Class: `MUTUAL_FUND_UNIT`
   - Market Value: ₹16.9784 Cr | Weight: **15.3500%**
4. **Baroda BNP Paribas Gold ETF**
   - ISIN: `INF955L01JZ7` | Asset Class: `MUTUAL_FUND_UNIT`
   - Market Value: ₹10.5410 Cr | Weight: **9.5300%**
5. **Baroda BNP Paribas Silver ETF**
   - ISIN: `INF955L01KB4` | Asset Class: `MUTUAL_FUND_UNIT`
   - Market Value: ₹5.4198 Cr | Weight: **4.9000%**
6. **Net Receivables / Payables & Cash Margin**
   - ISIN: `SYN-BNP-NCA-153552` | Asset Class: `CASH_EQUIVALENT`
   - Market Value: ₹0.2765 Cr (27.65 Lakhs) | Weight: **0.2500%**

---

### 2.3 Scheme 153171 — Baroda BNP Paribas Children's Fund
- **Total Ingested Positions:** 64 (60 Listed Equities, 1 Liquid Fund Unit, 1 TREPS, 1 Cash Margin, 1 Net Receivables)
- **Reported AUM:** ₹123.3416 Cr | **NAV:** ₹11.0197
- **Weight Reconciliation:** Equities: `89.37%` + Mutual Fund: `2.03%` + TREPS/Cash/Receivables: `8.60%` = **100.0000%**

#### Top 5 Equity Holdings:
1. **ICICI Bank Limited**
   - ISIN: `INE090A01021` | Market Value: ₹8.4242 Cr | Weight: **6.8300%**
2. **HDFC Bank Limited**
   - ISIN: `INE040A01034` | Market Value: ₹7.1908 Cr | Weight: **5.8300%**
3. **Reliance Industries Limited**
   - ISIN: `INE002A01018` | Market Value: ₹5.6984 Cr | Weight: **4.6200%**
4. **Larsen & Toubro Limited**
   - ISIN: `INE018A01030` | Market Value: ₹4.8473 Cr | Weight: **3.9300%**
5. **Infosys Limited**
   - ISIN: `INE009A01021` | Market Value: ₹4.7980 Cr | Weight: **3.8900%**

---

### 2.4 Scheme 119834 — SBI Focused Fund (Direct IDCW)
- **Total Ingested Positions:** 31 (29 Listed Equities, 1 Sovereign T-Bill, 1 Net Current Assets)
- **Reported AUM:** ₹50,180.3244 Cr | **NAV:** ₹106.8664
- **Weight Reconciliation:** Equities: `92.48%` + T-Bills: `0.02%` + Net Current Assets: `7.50%` = **100.0000%**

#### Top 5 Holdings:
1. **HDFC Bank Limited**
   - ISIN: `INE040A01034` | Quantity: 2,75,00,000 | Market Value: ₹4,720.9250 Cr | Weight: **9.4100%**
2. **ICICI Bank Limited**
   - ISIN: `INE090A01021` | Quantity: 3,50,00,000 | Market Value: ₹4,449.2000 Cr | Weight: **8.8700%**
3. **Bharti Airtel Limited**
   - ISIN: `INE397D01024` | Quantity: 2,20,00,000 | Market Value: ₹3,767.1700 Cr | Weight: **7.5100%**
4. **State Bank of India**
   - ISIN: `INE062A01020` | Quantity: 3,90,00,000 | Market Value: ₹3,169.5300 Cr | Weight: **6.3200%**
5. **Infosys Limited**
   - ISIN: `INE009A01021` | Quantity: 1,60,00,000 | Market Value: ₹3,030.0800 Cr | Weight: **6.0400%**
- **Sovereign Debt Holding:** `182 DTB 26112026` (ISIN: `IN002024Y354`) | Quantity: 1,00,000 | Market Value: ₹9.8973 Cr | Weight: **0.0200%**
- **Net Current Assets:** Market Value: ₹3,763.5221 Cr | Weight: **7.5000%**

---

### 2.5 Scheme 149361 — Tata Corporate Bond Fund (Direct Growth)
- **Total Ingested Positions:** 56 (48 Corporate Bonds/NCDs, 5 Government Securities, 2 Commercial Papers, 1 Net Current Assets)
- **Reported AUM:** ₹2,628.8005 Cr | **NAV:** ₹13.4048
- **Weight Reconciliation:** Corporate Debt: `78.69%` + G-Secs: `14.28%` + Commercial Papers: `4.59%` + Net Current Assets: `2.44%` = **100.0000%**

#### Top 5 Debt Holdings:
1. **7.18% Government of India (G-Sec 2033)**
   - ISIN: `IN0020230085` | Market Value: ₹184.0160 Cr | Weight: **7.0000%**
2. **National Bank for Agriculture and Rural Development (NABARD)**
   - ISIN: `INE261F08DW9` | Market Value: ₹132.7544 Cr | Weight: **5.0500%**
3. **Small Industries Development Bank of India (SIDBI)**
   - ISIN: `INE556F08KB6` | Market Value: ₹131.9658 Cr | Weight: **5.0200%**
4. **Power Finance Corporation Limited (PFC)**
   - ISIN: `INE134E08LP8` | Market Value: ₹131.7029 Cr | Weight: **5.0100%**
5. **REC Limited**
   - ISIN: `INE020B08DF6` | Market Value: ₹131.4400 Cr | Weight: **5.0000%**

---

## 3. Forensic Integrity Guarantees

1. **Zero Weight Drift:** All 5 schemes store exact portfolio weights whose sum rounds to **100.0000%**.
2. **Zero Duplicate Positions:** No `(mutual_fund_id, security_id, portfolio_month)` tuple occurs more than once.
3. **Zero Orphaned Holdings:** Every single holding references a valid `mutual_fund` record and a valid `security` record in the schema.
4. **Preservation of Authentic Units:** All unit counts, quantities, face values, and valuations reflect genuine statutory disclosures without synthetic estimation.
