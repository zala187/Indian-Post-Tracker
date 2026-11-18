

---

## 6. Count Discrepancy Resolution & Audit of All 644 Securities (644 = 636 + 8)

### 6.1 The Discrepancy Identified & Solved

In the earlier summary verdict, the text stated:
> "636 securities with official, verified ISINs (495 equities, 139 debt instruments, 1 mutual fund unit)"

which summed to 635 records (missing 1 record). Direct inspection of all database records in `mf_tracker_v2` reveals the exact missing record:

**The Missing Record**: **Security ID `2296` — `INTREP011026` (`TREPS 01-OCT-2026`)**
- **Asset Type**: `CASH_EQUIVALENT`
- **Disclosed ISIN**: `INTREP011026` (12-character format: country prefix `IN` + instrument descriptor `TREP011026`)
- **Disclosed Name**: `TREPS 01-OCT-2026`
- **Holding Fund**: Groww Large Cap Fund (Scheme Code `119133`)
- **Source Disclosure**: Official Groww Monthly Portfolio (`78_groww_monthly_portfolio_2024_09.xlsx`, Sheet `IB01`, Row 71)
- **Disclosed Holding**: 11,980 units, Market Value ₹11.98 Cr (₹11,98,00,000 INR), 9.03% of Fund NAV
- **Why it has an ISIN-like string**: Groww AMC explicitly entered `INTREP011026` in the statutory ISIN column for its Triparty Repo holdings. Because this string matches the standard 12-character alphanumeric format (`^[A-Z]{2}[A-Z0-9]{9}[0-9]$`), the database parser recorded it under `isin = 'INTREP011026'` rather than assigning an internal `SYN-` prefix.

### 6.2 The Exact Reconciled Asset-Type Breakdown

```
+----------------------------------------------------------------------------------------------------------------+
|                                    EXACT MATHEMATICAL RECONCILIATION                                           |
+-------------------+-----------------------------+-------------------------------+------------------------------+
| Asset Type        | Standard 12-Char ISINs (636)| Synthetic/Non-Standard (8)    | Total Database Securities(644|
+-------------------+-----------------------------+-------------------------------+------------------------------+
| EQUITY            | 495                         | 0                             | 495                          |
| DEBT              | 139                         | 0                             | 139                          |
| MUTUAL_FUND_UNIT  | 1 (INF879O01068)            | 0                             | 1                            |
| CASH_EQUIVALENT   | 1 (INTREP011026)            | 8 (SYN-*)                     | 9                            |
+-------------------+-----------------------------+-------------------------------+------------------------------+
| TOTAL             | 636                         | 8                             | 644                          |
+-------------------+-----------------------------+-------------------------------+------------------------------+
```

### 6.3 Reconciling the 8 Non-Standard Records

All 8 non-standard records are classified under asset type `CASH_EQUIVALENT`:
1. **ID 477** — `SYN-TRP011026` (`TRP_011026`): Overnight CCIL Repo (PPFAS)
2. **ID 24** — `SYN-TREPS-MKT` (`TREPS`): Triparty Repo (SBI & HDFC)
3. **ID 26** — `SYN-RBI-REV-REPO` (`Triparty Repo`): Reverse Repo (Nippon India)
4. **ID 1222** — `SYN-REP5300926` (`REP5_300926`): 5-day CCIL Repo (PPFAS)
5. **ID 1223** — `SYN-REP4300926` (`REP4_300926`): 4-day CCIL Repo (PPFAS)
6. **ID 270** — `SYN-MARGINAMOUNT` (`Margin amount for Derivative positions`): Exchange margin cash (SBI)
7. **ID 375** — `SYN-CASHMARGINCC` (`Cash Margin - CCIL`): CCIL clearing cash (Nippon India)
8. **ID 25** — `SYN-NET-RECEIVABLES` (`Net Receivable/Payable`): Statutory accounting net balancing item

*(7 are genuine source-derived money market liquidity deployments; 1 is an accounting balancing item).*

### 6.4 Complete Inventory of All 644 Securities in the 15 Verified Schemes

| # | DB ID | ISIN | Security Name | Asset Type | Sector | Ticker | ISIN Category |
|---|---|---|---|---|---|---|---|
| 1 | 1 | `INE040A01034` | HDFC Bank Limited | `EQUITY` | Banks | `HDFCBANK` | Standard 12-char ISIN |
| 2 | 2 | `INE002A01018` | Reliance Industries Limited | `EQUITY` | Petroleum Products | `RELIANCE` | Standard 12-char ISIN |
| 3 | 3 | `INE090A01021` | ICICI Bank Limited | `EQUITY` | Banks | `ICICIBANK` | Standard 12-char ISIN |
| 4 | 4 | `INE009A01021` | Infosys Limited | `EQUITY` | IT - Software | `INFY` | Standard 12-char ISIN |
| 5 | 5 | `INE467B01029` | Tata Consultancy Services Limited | `EQUITY` | IT - Software | `TCS` | Standard 12-char ISIN |
| 6 | 6 | `INE154A01025` | ITC Limited | `EQUITY` | Diversified FMCG | `ITC` | Standard 12-char ISIN |
| 7 | 7 | `INE018A01030` | Larsen & Toubro Limited | `EQUITY` | Construction | `LT` | Standard 12-char ISIN |
| 8 | 8 | `INE397D01024` | Bharti Airtel Limited | `EQUITY` | Telecom - Services | `BHARTIARTL` | Standard 12-char ISIN |
| 9 | 9 | `INE238A01034` | Axis Bank Limited | `EQUITY` | Banks | `AXISBANK` | Standard 12-char ISIN |
| 10 | 11 | `INE935N01020` | Dixon Technologies (India) Limited | `EQUITY` | Consumer Durables | `DIXON` | Standard 12-char ISIN |
| 11 | 12 | `INE974X01010` | Tube Investments of India Limited | `EQUITY` | Auto Components | `TIINDIA` | Standard 12-char ISIN |
| 12 | 13 | `INE120A01034` | Carborundum Universal Limited | `EQUITY` | Industrial Products | `CARBORUNIV` | Standard 12-char ISIN |
| 13 | 24 | `SYN-TREPS-MKT` | TREPS | `CASH_EQUIVALENT` | Cash & Cash Equivalents | `TREPS` | Synthetic Non-standard |
| 14 | 25 | `SYN-NET-RECEIVABLES` | Net Receivable/Payable | `CASH_EQUIVALENT` | Cash & Cash Equivalents | `NET-ASSETS` | Synthetic Non-standard |
| 15 | 26 | `SYN-RBI-REV-REPO` | Triparty Repo | `CASH_EQUIVALENT` | Cash & Cash Equivalents | `REV-REPO` | Synthetic Non-standard |
| 16 | 167 | `INE237A01036` | Kotak Mahindra Bank Limited | `EQUITY` | Banks | `KOTAKBANK` | Standard 12-char ISIN |
| 17 | 168 | `INE280A01028` | Titan Company Limited | `EQUITY` | Consumer Durables | `TITAN` | Standard 12-char ISIN |
| 18 | 170 | `INE685A01028` | Torrent Pharmaceuticals Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `TORNTPHARM` | Standard 12-char ISIN |
| 19 | 172 | `INE918I01026` | Bajaj Finserv Limited | `EQUITY` | Finance | `BAJAJFINSV` | Standard 12-char ISIN |
| 20 | 173 | `INE917I01010` | Bajaj Auto Limited | `EQUITY` | Automobiles | `BAJAJ-AUTO` | Standard 12-char ISIN |
| 21 | 174 | `INE758T01015` | Eternal Limited | `EQUITY` | Retailing | `ETERNAL` | Standard 12-char ISIN |
| 22 | 176 | `INE326A01037` | Lupin Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `LUPIN` | Standard 12-char ISIN |
| 23 | 177 | `INE121A01024` | Cholamandalam Invest & Finance Co Ltd | `EQUITY` | Finance | `CHOLAFIN` | Standard 12-char ISIN |
| 24 | 178 | `INE079A01024` | Ambuja Cements Limited | `EQUITY` | Cement & Cement Products | `AMBUJACEM` | Standard 12-char ISIN |
| 25 | 179 | `INE646L01027` | InterGlobe Aviation Limited | `EQUITY` | Transport Services | `INDIGO` | Standard 12-char ISIN |
| 26 | 181 | `INE1TAE01010` | Tata Motors Limited | `EQUITY` | Agricultural, Commercial & Construction Vehicles | `TMCV` | Standard 12-char ISIN |
| 27 | 182 | `INE733E01010` | NTPC Limited | `EQUITY` | Power | `NTPC` | Standard 12-char ISIN |
| 28 | 183 | `INE634S01028` | Mankind Pharma Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `MANKIND` | Standard 12-char ISIN |
| 29 | 184 | `INE062A01020` | State Bank of India | `EQUITY` | Banks | `SBIN` | Standard 12-char ISIN |
| 30 | 185 | `INE854D01024` | United Spirits Limited | `EQUITY` | Beverages | `UNITDSPR` | Standard 12-char ISIN |
| 31 | 186 | `INE027H01010` | Max Healthcare Institute Limited | `EQUITY` | Healthcare Services | `MAXHEALTH` | Standard 12-char ISIN |
| 32 | 187 | `INE346A01027` | ICICI Prudential AMC Ltd | `EQUITY` | Capital Markets | `ICICIAMC` | Standard 12-char ISIN |
| 33 | 188 | `INE095A01012` | IndusInd Bank Limited | `EQUITY` | Banks | `INDUSINDBK` | Standard 12-char ISIN |
| 34 | 189 | `INE01EA01019` | Vishal Mega Mart Limited | `EQUITY` | Retailing | `VMM` | Standard 12-char ISIN |
| 35 | 190 | `INE192A01025` | Tata Consumer Products Limited | `EQUITY` | Agricultural Food & other Products | `TATACONSUM` | Standard 12-char ISIN |
| 36 | 191 | `INE00H001014` | SWIGGY LIMITED | `EQUITY` | Retailing | `SWIGGY` | Standard 12-char ISIN |
| 37 | 192 | `INE0V6F01027` | Hyundai Motor India Limited | `EQUITY` | Automobiles | `HYUNDAI` | Standard 12-char ISIN |
| 38 | 193 | `INE176B01034` | Havells India Ltd. | `EQUITY` | Consumer Durables | `HAVELLS` | Standard 12-char ISIN |
| 39 | 194 | `INE742F01042` | Adani Port & Special Economic Zone Ltd | `EQUITY` | Transport Infrastructure | `ADANIPORTS` | Standard 12-char ISIN |
| 40 | 195 | `INE066A01021` | Eicher Motors Limited | `EQUITY` | Automobiles | `EICHERMOT` | Standard 12-char ISIN |
| 41 | 196 | `INE647A01010` | SRF Ltd. | `EQUITY` | Chemicals & Petrochemicals | `SRF` | Standard 12-char ISIN |
| 42 | 197 | `INE976I01016` | Tata Capital Ltd | `EQUITY` | Finance | `TATACAP` | Standard 12-char ISIN |
| 43 | 198 | `INE016A01026` | Dabur India Ltd. | `EQUITY` | Personal Products | `DABUR` | Standard 12-char ISIN |
| 44 | 199 | `INE640G01020` | SBI Funds Management Ltd | `EQUITY` | Capital Markets | `SBIFUNDS` | Standard 12-char ISIN |
| 45 | 200 | `INE067A01029` | CG Power and Industrial Solutions Limited | `EQUITY` | Electrical Equipment | `CGPOWER` | Standard 12-char ISIN |
| 46 | 201 | `INE101A01026` | Mahindra & Mahindra Limited | `EQUITY` | Automobiles | `M&M` | Standard 12-char ISIN |
| 47 | 202 | `INE263A01024` | Bharat Electronics Limited | `EQUITY` | Aerospace & Defense | `BEL` | Standard 12-char ISIN |
| 48 | 203 | `INE0J1Y01017` | Life Insurance Corporation of India | `EQUITY` | Insurance | `LICI` | Standard 12-char ISIN |
| 49 | 204 | `INE155A01022` | Tata Motors Passenger Vehicles Ltd. | `EQUITY` | Automobiles | `TMPV` | Standard 12-char ISIN |
| 50 | 205 | `INE271C01023` | DLF Limited | `EQUITY` | Realty | `DLF` | Standard 12-char ISIN |
| 51 | 206 | `INE298A01020` | Cummins India Limited | `EQUITY` | Industrial Products | `CUMMINSIND` | Standard 12-char ISIN |
| 52 | 207 | `INE0HOQ01053` | Billionbrains Garage Ventures Ltd | `EQUITY` | Capital Markets | `GROWW` | Standard 12-char ISIN |
| 53 | 208 | `INE721I01024` | National Stock Exchange of India Limited | `EQUITY` | Capital Markets | — | Standard 12-char ISIN |
| 54 | 209 | `INE038A01020` | Hindalco Industries Limited | `EQUITY` | Non - Ferrous Metals | `HINDALCO` | Standard 12-char ISIN |
| 55 | 210 | `IN0020250042` | 6.68% GOI MAT 070740 | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 56 | 217 | `INE775A01035` | Samvardhana Motherson International Ltd | `EQUITY` | Auto Components | `MOTHERSON` | Standard 12-char ISIN |
| 57 | 218 | `INE361B01024` | Divi's Laboratories Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `DIVISLAB` | Standard 12-char ISIN |
| 58 | 221 | `INE021A01026` | Asian Paints Limited | `EQUITY` | Consumer Durables | `ASIANPAINT` | Standard 12-char ISIN |
| 59 | 225 | `INE795G01014` | HDFC Life Insurance Company Limited | `EQUITY` | Insurance | `HDFCLIFE` | Standard 12-char ISIN |
| 60 | 226 | `INE192R01011` | Avenue Supermarts Limited | `EQUITY` | Retailing | `DMART` | Standard 12-char ISIN |
| 61 | 227 | `INE761H01022` | Page Industries Limited | `EQUITY` | Textiles & Apparels | `PAGEIND` | Standard 12-char ISIN |
| 62 | 230 | `INE070A01015` | Shree Cement Ltd. | `EQUITY` | Cement & Cement Products | `SHREECEM` | Standard 12-char ISIN |
| 63 | 231 | `INE200M01039` | Varun Beverages Ltd. | `EQUITY` | Beverages | `VBL` | Standard 12-char ISIN |
| 64 | 233 | `INE044A01036` | Sun Pharmaceutical Industries Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `SUNPHARMA` | Standard 12-char ISIN |
| 65 | 234 | `INE669C01036` | Tech Mahindra Limited | `EQUITY` | IT - Software | `TECHM` | Standard 12-char ISIN |
| 66 | 236 | `INE423A01024` | Adani Enterprises Limited | `EQUITY` | Metals & Minerals Trading | `ADANIENT` | Standard 12-char ISIN |
| 67 | 237 | `INE073K01018` | Sona BLW Precision Forgings Limited | `EQUITY` | Auto Components | `SONACOMS` | Standard 12-char ISIN |
| 68 | 239 | `INE152A01029` | Thermax Ltd. | `EQUITY` | Electrical Equipment | `THERMAX` | Standard 12-char ISIN |
| 69 | 240 | `INE030A01027` | Hindustan Unilever Limited | `EQUITY` | Diversified FMCG | `HINDUNILVR` | Standard 12-char ISIN |
| 70 | 241 | `INE1CDF01017` | Vedanta Aluminium Metal Limited | `EQUITY` | Non - Ferrous Metals | `VAML` | Standard 12-char ISIN |
| 71 | 243 | `INE603J01030` | PI Industries Ltd. | `EQUITY` | Fertilizers & Agrochemicals | `PIIND` | Standard 12-char ISIN |
| 72 | 244 | `INE513A01022` | Schaeffler India Limited | `EQUITY` | Auto Components | `SCHAEFFLER` | Standard 12-char ISIN |
| 73 | 246 | `INE726G01019` | ICICI Prudential Life Insurance Company Limited | `EQUITY` | Insurance | `ICICILIFE` | Standard 12-char ISIN |
| 74 | 247 | `INE765G01017` | ICICI Lombard General Insurance Company Limited | `EQUITY` | Insurance | `ICICIGI` | Standard 12-char ISIN |
| 75 | 248 | `INE019A01038` | JSW Steel Limited | `EQUITY` | Ferrous Metals | `JSWSTEEL` | Standard 12-char ISIN |
| 76 | 249 | `INE481G01011` | UltraTech Cement Limited | `EQUITY` | Cement & Cement Products | `ULTRACEMCO` | Standard 12-char ISIN |
| 77 | 250 | `INE02RE01045` | Brainbees Solutions Ltd. | `EQUITY` | Retailing | `FIRSTCRY` | Standard 12-char ISIN |
| 78 | 252 | `INE081A01020` | Tata Steel Limited | `EQUITY` | Ferrous Metals | `TATASTEEL` | Standard 12-char ISIN |
| 79 | 253 | `INE931S01010` | Adani Energy Solutions Limited | `EQUITY` | Power | `ADANIENSOL` | Standard 12-char ISIN |
| 80 | 255 | `INE121J01017` | Indus Towers Limited | `EQUITY` | Telecom - Services | `INDUSTOWER` | Standard 12-char ISIN |
| 81 | 256 | `INE205A01025` | Vedanta Limited | `EQUITY` | Diversified Metals | `VEDL` | Standard 12-char ISIN |
| 82 | 257 | `INE0FS801015` | Motherson Sumi Wiring India Ltd. | `EQUITY` | Auto Components | `MSUMI` | Standard 12-char ISIN |
| 83 | 258 | `INE2J8701016` | SKF India (Industrial) Ltd. | `EQUITY` | Industrial Products | `SKFINDUS` | Standard 12-char ISIN |
| 84 | 259 | `INE813H01021` | Torrent Power Ltd. | `EQUITY` | Power | `TORNTPOWER` | Standard 12-char ISIN |
| 85 | 260 | `INE640A01023` | SKF India Ltd. | `EQUITY` | Auto Components | `SKFINDIA` | Standard 12-char ISIN |
| 86 | 261 | `INE059A01026` | Cipla Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `CIPLA` | Standard 12-char ISIN |
| 87 | 262 | `INE216A01030` | Britannia Industries Limited | `EQUITY` | Food Products | `BRITANNIA` | Standard 12-char ISIN |
| 88 | 263 | `INE694L01019` | Vedanta Power Ltd. | `EQUITY` | Power | `VEDPOWER` | Standard 12-char ISIN |
| 89 | 264 | `INE704J01044` | Vedanta Oil and Gas Ltd. | `EQUITY` | Oil | `VOGL` | Standard 12-char ISIN |
| 90 | 265 | `INE1CLE01013` | Vedanta Iron and Steel Ltd. | `EQUITY` | Ferrous Metals | `VISL` | Standard 12-char ISIN |
| 91 | 266 | `IN002026Y063` | 182 DAY T-BILL 12.11.26 | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 92 | 267 | `IN002025Z344` | 364 DAY T-BILL 19.11.26 | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 93 | 268 | `IN002026X222` | 91 DAY T-BILL 03.12.26 | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 94 | 270 | `SYN-MARGINAMOUNT` | Margin amount for Derivative positions | `CASH_EQUIVALENT` | — | — | Synthetic Non-standard |
| 95 | 272 | `INE745G01043` | Multi Commodity Exchange of India Ltd. | `EQUITY` | Capital Markets | `MCX` | Standard 12-char ISIN |
| 96 | 273 | `INE949L01017` | AU Small Finance Bank Limited | `EQUITY` | Banks | `AUBANK` | Standard 12-char ISIN |
| 97 | 274 | `INE171A01029` | The Federal Bank  Limited | `EQUITY` | Banks | `FEDERALBNK` | Standard 12-char ISIN |
| 98 | 275 | `INE663F01032` | Info Edge (India) Limited | `EQUITY` | Retailing | `NAUKRI` | Standard 12-char ISIN |
| 99 | 276 | `INE061F01013` | Fortis Healthcare Limited | `EQUITY` | Healthcare Services | `FORTIS` | Standard 12-char ISIN |
| 100 | 278 | `INE118H01025` | BSE Ltd | `EQUITY` | Capital Markets | `BSE` | Standard 12-char ISIN |
| 101 | 279 | `INE020B01018` | REC Limited | `EQUITY` | Finance | `RECLTD` | Standard 12-char ISIN |
| 102 | 281 | `INE982J01020` | One 97 Communications Limited | `EQUITY` | Financial Technology (Fintech) | `PAYTM` | Standard 12-char ISIN |
| 103 | 282 | `INE200A01026` | GE Vernova T&D India Limited | `EQUITY` | Electrical Equipment | `GVT&D` | Standard 12-char ISIN |
| 104 | 283 | `INE465A01025` | Bharat Forge Limited | `EQUITY` | Auto Components | `BHARATFORG` | Standard 12-char ISIN |
| 105 | 286 | `INE262H01021` | PERSISTENT SYSTEMS LTD | `EQUITY` | IT - Software | `PERSISTENT` | Standard 12-char ISIN |
| 106 | 288 | `INE068V01023` | Gland Pharma Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `GLAND` | Standard 12-char ISIN |
| 107 | 289 | `INE149A01033` | Cholamandalam Financial Holdings Ltd. | `EQUITY` | Finance | `CHOLAHLDNG` | Standard 12-char ISIN |
| 108 | 290 | `INE226A01021` | Voltas Limited | `EQUITY` | Consumer Durables | `VOLTAS` | Standard 12-char ISIN |
| 109 | 292 | `INE0ONG01011` | NTPC Green Energy Limited | `EQUITY` | Power | `NTPCGREEN` | Standard 12-char ISIN |
| 110 | 293 | `INE257A01026` | Bharat Heavy Electricals Limited | `EQUITY` | Electrical Equipment | `BHEL` | Standard 12-char ISIN |
| 111 | 294 | `INE180A01020` | Max Financial Services Limited | `EQUITY` | Insurance | `MFSL` | Standard 12-char ISIN |
| 112 | 296 | `INE702C01027` | APL Apollo Tubes Limited | `EQUITY` | Industrial Products | `APLAPOLLO` | Standard 12-char ISIN |
| 113 | 297 | `INE053A01029` | The Indian Hotels Company Limited | `EQUITY` | Leisure Services | `INDHOTEL` | Standard 12-char ISIN |
| 114 | 298 | `INE540L01014` | Alkem Laboratories Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `ALKEM` | Standard 12-char ISIN |
| 115 | 301 | `INE134E01011` | Power Finance Corporation Limited | `EQUITY` | Finance | `PFC` | Standard 12-char ISIN |
| 116 | 302 | `INE571A01038` | IPCA Laboratories Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `IPCALAB` | Standard 12-char ISIN |
| 117 | 304 | `INE208A01029` | Ashok Leyland Limited | `EQUITY` | Agricultural, Commercial & Construction Vehicles | `ASHOKLEY` | Standard 12-char ISIN |
| 118 | 307 | `INE811K01011` | Prestige Estates Projects Limited | `EQUITY` | Realty | `PRESTIGE` | Standard 12-char ISIN |
| 119 | 308 | `INE388Y01029` | FSN E-Commerce Ventures Limited | `EQUITY` | Retailing | `NYKAA` | Standard 12-char ISIN |
| 120 | 309 | `INE562A01011` | Indian Bank | `EQUITY` | Banks | `INDIANB` | Standard 12-char ISIN |
| 121 | 310 | `INE797F01020` | Jubilant Foodworks Limited | `EQUITY` | Leisure Services | `JUBLFOOD` | Standard 12-char ISIN |
| 122 | 311 | `INE195A01028` | Supreme Industries Ltd. | `EQUITY` | Industrial Products | `SUPREMEIND` | Standard 12-char ISIN |
| 123 | 312 | `INE342J01019` | ZF Commercial Vehicle Control Systems India Limited | `EQUITY` | Auto Components | `ZFCVINDIA` | Standard 12-char ISIN |
| 124 | 313 | `INE944F01028` | Radico Khaitan Limited | `EQUITY` | Beverages | `RADICO` | Standard 12-char ISIN |
| 125 | 314 | `INE589A01014` | NLC India Limited | `EQUITY` | Power | `NLCINDIA` | Standard 12-char ISIN |
| 126 | 318 | `INE756I01012` | HDB Financial Services Limited | `EQUITY` | Finance | `HDBFS` | Standard 12-char ISIN |
| 127 | 320 | `INE660A01013` | Sundaram Finance Limited | `EQUITY` | Finance | `SUNDARMFIN` | Standard 12-char ISIN |
| 128 | 321 | `INE849A01020` | Trent Limited | `EQUITY` | Retailing | `TRENT` | Standard 12-char ISIN |
| 129 | 322 | `INE787D01026` | Balkrishna Industries Limited | `EQUITY` | Auto Components | `BALKRISIND` | Standard 12-char ISIN |
| 130 | 324 | `INE732I01021` | Angel One Limited | `EQUITY` | Capital Markets | `ANGELONE` | Standard 12-char ISIN |
| 131 | 327 | `INE976G01028` | RBL Bank Limited | `EQUITY` | Banks | `RBLBANK` | Standard 12-char ISIN |
| 132 | 332 | `INE913H01037` | Endurance Technologies Ltd. | `EQUITY` | Auto Components | `ENDURANCE` | Standard 12-char ISIN |
| 133 | 333 | `INE774D01024` | Mahindra & Mahindra Financial Services Ltd. | `EQUITY` | Finance | `M&MFIN` | Standard 12-char ISIN |
| 134 | 334 | `INE324D01010` | LG Electronics India Limited | `EQUITY` | Consumer Durables | `LGEINDIA` | Standard 12-char ISIN |
| 135 | 335 | `INE00R701025` | Dalmia Bharat Limited | `EQUITY` | Cement & Cement Products | `DALBHARAT` | Standard 12-char ISIN |
| 136 | 336 | `INE686F01025` | United Breweries Limited | `EQUITY` | Beverages | `UBL` | Standard 12-char ISIN |
| 137 | 337 | `INE692A01016` | Union Bank of India | `EQUITY` | Banks | `UNIONBANK` | Standard 12-char ISIN |
| 138 | 338 | `INE472A01039` | Blue Star Limited | `EQUITY` | Consumer Durables | `BLUESTARCO` | Standard 12-char ISIN |
| 139 | 339 | `INE006I01046` | Astral Ltd. | `EQUITY` | Industrial Products | `ASTRAL` | Standard 12-char ISIN |
| 140 | 340 | `INE864I01014` | MTAR Technologies Limited | `EQUITY` | Electrical Equipment | `MTARTECH` | Standard 12-char ISIN |
| 141 | 341 | `INE379A01028` | ITC Hotels Limited | `EQUITY` | Leisure Services | `ITCHOTELS` | Standard 12-char ISIN |
| 142 | 342 | `INE00F201020` | Prudent Corporate Advisory Services Limited | `EQUITY` | Capital Markets | `PRUDENT` | Standard 12-char ISIN |
| 143 | 343 | `INE09N301011` | GUJARAT FLUOROCHEMICALS LIMITED | `EQUITY` | Chemicals & Petrochemicals | `FLUOROCHEM` | Standard 12-char ISIN |
| 144 | 344 | `INE066F01020` | Hindustan Aeronautics Limited | `EQUITY` | Aerospace & Defense | `HAL` | Standard 12-char ISIN |
| 145 | 345 | `INE202B01038` | Piramal Finance Limited | `EQUITY` | Finance | `PIRAMALFIN` | Standard 12-char ISIN |
| 146 | 346 | `INE356A01018` | MphasiS Limited. | `EQUITY` | IT - Software | `MPHASIS` | Standard 12-char ISIN |
| 147 | 347 | `INE094A01015` | Hindustan Petroleum Corp. Ltd. | `EQUITY` | Petroleum Products | `HINDPETRO` | Standard 12-char ISIN |
| 148 | 348 | `INE387A01021` | Sundram Fasteners Limited | `EQUITY` | Auto Components | `SUNDRMFAST` | Standard 12-char ISIN |
| 149 | 349 | `INE111A01025` | Container Corporation of India Limited | `EQUITY` | Transport Services | `CONCOR` | Standard 12-char ISIN |
| 150 | 350 | `INE872J01023` | Devyani International Limited | `EQUITY` | Leisure Services | `DEVYANI` | Standard 12-char ISIN |
| 151 | 351 | `INE259A01022` | Colgate Palmolive (India) Limited | `EQUITY` | Personal Products | `COLPAL` | Standard 12-char ISIN |
| 152 | 352 | `INE169A01031` | Coromandel International Limited | `EQUITY` | Fertilizers & Agrochemicals | `COROMANDEL` | Standard 12-char ISIN |
| 153 | 353 | `INE325A01013` | Timken India Limited | `EQUITY` | Industrial Products | `TIMKEN` | Standard 12-char ISIN |
| 154 | 354 | `INE084A01016` | Bank of India | `EQUITY` | Banks | `BANKINDIA` | Standard 12-char ISIN |
| 155 | 355 | `INE470A01017` | 3M India Limited | `EQUITY` | Diversified | `3MINDIA` | Standard 12-char ISIN |
| 156 | 356 | `INE844O01030` | Gujarat Energy Ltd. | `EQUITY` | Gas | `GUJENERGY` | Standard 12-char ISIN |
| 157 | 357 | `INE127D01025` | HDFC Asset Management Co. Ltd. | `EQUITY` | Capital Markets | `HDFCAMC` | Standard 12-char ISIN |
| 158 | 358 | `INE584A01023` | NMDC Limited | `EQUITY` | Minerals & Mining | `NMDC` | Standard 12-char ISIN |
| 159 | 359 | `INE0UOS01011` | Sanofi Consumer Healthcare India Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `SANOFICONR` | Standard 12-char ISIN |
| 160 | 360 | `INE823G01014` | JK Cement Limited | `EQUITY` | Cement & Cement Products | `JKCEMENT` | Standard 12-char ISIN |
| 161 | 361 | `INE377Y01014` | Bajaj Housing Finance Limited | `EQUITY` | Finance | `BAJAJHFL` | Standard 12-char ISIN |
| 162 | 362 | `INE159A01016` | GlaxoSmithKline Pharmaceuticals Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `GLAXO` | Standard 12-char ISIN |
| 163 | 363 | `INE372A01015` | Apar Industries Limited | `EQUITY` | Electrical Equipment | `APARINDS` | Standard 12-char ISIN |
| 164 | 364 | `INE07T201019` | Restaurant Brands Asia Limited | `EQUITY` | Leisure Services | `RBA` | Standard 12-char ISIN |
| 165 | 366 | `INE299U01018` | Crompton Greaves Consumer Electricals Limited | `EQUITY` | Consumer Durables | `CROMPTON` | Standard 12-char ISIN |
| 166 | 367 | `INE176A01028` | Bata India Limited | `EQUITY` | Consumer Durables | `BATAINDIA` | Standard 12-char ISIN |
| 167 | 368 | `INE288B01029` | Deepak Nitrite Limited | `EQUITY` | Chemicals & Petrochemicals | `DEEPAKNTR` | Standard 12-char ISIN |
| 168 | 369 | `INE151A01013` | Tata Communications Limited | `EQUITY` | Telecom - Services | `TATACOMM` | Standard 12-char ISIN |
| 169 | 370 | `INE058A01010` | Sanofi India Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `SANOFI` | Standard 12-char ISIN |
| 170 | 371 | `INE1TUG01013` | GSPL Transmission Ltd. | `EQUITY` | Gas | `GSPLTRANS` | Standard 12-char ISIN |
| 171 | 375 | `SYN-CASHMARGINCC` | Cash Margin - CCIL | `CASH_EQUIVALENT` | — | — | Synthetic Non-standard |
| 172 | 378 | `INE752E01010` | Power Grid Corporation of India Limited | `EQUITY` | Power | `POWERGRID` | Standard 12-char ISIN |
| 173 | 380 | `INE522F01014` | Coal India Limited | `EQUITY` | Consumable Fuels | `COALINDIA` | Standard 12-char ISIN |
| 174 | 382 | `INE118A01012` | Bajaj Holdings & Investment Limited | `EQUITY` | Finance | `BAJAJHLDNG` | Standard 12-char ISIN |
| 175 | 384 | `INE860A01027` | HCL Technologies Limited | `EQUITY` | IT - Software | `HCLTECH` | Standard 12-char ISIN |
| 176 | 391 | `INE585B01010` | Maruti Suzuki India Limited | `EQUITY` | Automobiles | `MARUTI` | Standard 12-char ISIN |
| 177 | 392 | `INE010B01027` | Zydus Lifesciences Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `ZYDUSLIFE` | Standard 12-char ISIN |
| 178 | 394 | `INE089A01031` | Dr. Reddy's Laboratories Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `DRREDDY` | Standard 12-char ISIN |
| 179 | 395 | `INE203G01027` | Indraprastha Gas Limited | `EQUITY` | Gas | `IGL` | Standard 12-char ISIN |
| 180 | 396 | `INE768C01028` | Zydus Wellness Limited | `EQUITY` | Food Products | `ZYDUSWELL` | Standard 12-char ISIN |
| 181 | 397 | `INE022Q01020` | Indian Energy Exchange Limited | `EQUITY` | Capital Markets | `IEX` | Standard 12-char ISIN |
| 182 | 398 | `INE347G01014` | Petronet LNG Limited | `EQUITY` | Gas | `PETRONET` | Standard 12-char ISIN |
| 183 | 399 | `INE126A01031` | EID Parry India Limited | `EQUITY` | Food Products | `EIDPARRY` | Standard 12-char ISIN |
| 184 | 400 | `INE002S01010` | Mahanagar Gas Limited | `EQUITY` | Gas | `MGL` | Standard 12-char ISIN |
| 185 | 401 | `INE410P01011` | Narayana Hrudayalaya Limited | `EQUITY` | Healthcare Services | `NH` | Standard 12-char ISIN |
| 186 | 402 | `INE736A01011` | Central Depository Services (India) Limited | `EQUITY` | Capital Markets | `CDSL` | Standard 12-char ISIN |
| 187 | 404 | `INE536H01010` | CIE Automotive India Limited | `EQUITY` | Auto Components | `CIEINDIA` | Standard 12-char ISIN |
| 188 | 405 | `INE925R01014` | CMS Info System Limited | `EQUITY` | Commercial Services & Supplies | `CMSINFO` | Standard 12-char ISIN |
| 189 | 406 | `INE288A01013` | Maharashtra Scooters Limited | `EQUITY` | Finance | `MAHSCOOTER` | Standard 12-char ISIN |
| 190 | 407 | `INE725G01011` | ICRA Limited | `EQUITY` | Capital Markets | `ICRA` | Standard 12-char ISIN |
| 191 | 408 | `INE317F01035` | Nesco Limited | `EQUITY` | Commercial Services & Supplies | `NESCO` | Standard 12-char ISIN |
| 192 | 409 | `INE277A01016` | Swaraj Engines Limited | `EQUITY` | Industrial Products | `SWARAJENG` | Standard 12-char ISIN |
| 193 | 411 | `INE296A01032` | Bajaj Finance Limited | `EQUITY` | Finance | `BAJFINANCE` | Standard 12-char ISIN |
| 194 | 413 | `INE476A01022` | Canara Bank | `EQUITY` | Banks | `CANBK` | Standard 12-char ISIN |
| 195 | 421 | `INE213A01029` | Oil & Natural Gas Corporation Limited | `EQUITY` | Oil | `ONGC` | Standard 12-char ISIN |
| 196 | 424 | `INE494B01023` | TVS Motor Company Limited | `EQUITY` | Automobiles | `TVSMOTOR` | Standard 12-char ISIN |
| 197 | 426 | `INE047A01021` | Grasim Industries Limited | `EQUITY` | Cement & Cement Products | `GRASIM` | Standard 12-char ISIN |
| 198 | 430 | `INE092T01019` | IDFC First Bank Limited | `EQUITY` | Banks | `IDFCFIRSTB` | Standard 12-char ISIN |
| 199 | 433 | `INE041025011` | Embassy Office Parks REIT | `EQUITY` | Realty | `EMBASSY` | Standard 12-char ISIN |
| 200 | 434 | `INE1JAR25012` | Knowledge Realty Trust | `EQUITY` | Realty | — | Standard 12-char ISIN |
| 201 | 435 | `INE0FDU25010` | Brookfield India Real Estate Trust | `EQUITY` | Realty | `BIRET` | Standard 12-char ISIN |
| 202 | 436 | `US02079K3059` | Alphabet Inc. | `EQUITY` | IT - Software | `GOOGL` | Standard 12-char ISIN |
| 203 | 437 | `US30303M1027` | Meta Platforms Registered Shares A | `EQUITY` | Computer Software: Programming, Data Processing ## | `META` | Standard 12-char ISIN |
| 204 | 438 | `US5949181045` | Microsoft Corp | `EQUITY` | Computer Software: Prepackaged Software ## | `MSFT` | Standard 12-char ISIN |
| 205 | 439 | `US0231351067` | Amazon Com Inc | `EQUITY` | Catalog/Specialty Distribution ## | `AMZN` | Standard 12-char ISIN |
| 206 | 440 | `INE476A16F78` | Canara Bank (18/12/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 207 | 441 | `INE237AD6109` | Kotak Mahindra Bank Limited (18/12/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 208 | 442 | `INE562A16QG2` | Indian Bank (22/01/2027) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 209 | 443 | `INE160A16VR2` | Punjab National Bank (01/10/2026) # | `DEBT` | IND A1+ | — | Standard 12-char ISIN |
| 210 | 444 | `INE261F16AE9` | National Bank For Agriculture and Rural Development (19/01/2027) | `DEBT` | ICRA A1+ | — | Standard 12-char ISIN |
| 211 | 445 | `INE261F16AD1` | National Bank For Agriculture and Rural Development (14/01/2027) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 212 | 446 | `INE556F16BL5` | Small Industries Dev Bank of India (13/10/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 213 | 447 | `INE476A16E38` | Canara Bank (11/11/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 214 | 448 | `INE237AD6117` | Kotak Mahindra Bank Limited (08/01/2027) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 215 | 449 | `INE090AD6279` | ICICI Bank Limited (27/01/2027) | `DEBT` | ICRA A1+ | — | Standard 12-char ISIN |
| 216 | 450 | `INE261F16AF6` | National Bank For Agriculture and Rural Development (22/01/2027) | `DEBT` | ICRA A1+ | — | Standard 12-char ISIN |
| 217 | 451 | `INE261F16AH2` | National Bank For Agriculture and Rural Development (28/01/2027) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 218 | 452 | `INE556F16BR2` | Small Industries Dev Bank of India (10/11/2026) | `DEBT` | CARE A1+ | — | Standard 12-char ISIN |
| 219 | 453 | `INE040A16HW5` | HDFC Bank Limited (13/11/2026) | `DEBT` | CARE A1+ | — | Standard 12-char ISIN |
| 220 | 454 | `INE040A16IK8` | HDFC Bank Limited (22/01/2027) | `DEBT` | CARE A1+ | — | Standard 12-char ISIN |
| 221 | 455 | `INE028A16LF7` | Bank of Baroda (04/02/2027) | `DEBT` | CARE A1+ | — | Standard 12-char ISIN |
| 222 | 456 | `INE028A16LH3` | Bank of Baroda (05/02/2027) | `DEBT` | CARE A1+ | — | Standard 12-char ISIN |
| 223 | 457 | `INE238AD6BP3` | Axis Bank Limited (27/11/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 224 | 458 | `INE160A16UE2` | Punjab National Bank (05/02/2027) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 225 | 459 | `INE556F16CE8` | Small Industries Dev Bank of India (11/06/2027) # | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 226 | 460 | `INE028A16KK9` | Bank of Baroda (25/11/2026) | `DEBT` | IND A1+ | — | Standard 12-char ISIN |
| 227 | 461 | `INE476A16K06` | Canara Bank (30/11/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 228 | 462 | `INE028A16MQ2` | Bank of Baroda (07/12/2026) | `DEBT` | IND A1+ | — | Standard 12-char ISIN |
| 229 | 463 | `INE514E14TQ3` | Export Import Bank of India (14/12/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 230 | 464 | `INE514E14TW1` | Export Import Bank of India (10/12/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 231 | 465 | `INE296A14I67` | Bajaj Finance Limited (26/10/2026) | `DEBT` | ICRA A1+ | — | Standard 12-char ISIN |
| 232 | 466 | `INE242A14ZC6` | Indian Oil Corporation Limited (08/12/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 233 | 467 | `INE029A14BY2` | Bharat Petroleum Corporation Limited (11/12/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 234 | 468 | `INE763G14N92` | ICICI Securities Limited (11/12/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 235 | 469 | `INE660A14ZE5` | Sundaram Finance Limited (17/08/2027) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 236 | 470 | `INE296A14D13` | Bajaj Finance Limited (04/11/2026) | `DEBT` | ICRA A1+ | — | Standard 12-char ISIN |
| 237 | 471 | `INE134E14AZ1` | Power Finance Corporation Limited (18/11/2026) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 238 | 472 | `INE296A14K48` | Bajaj Finance Limited (27/08/2027) | `DEBT` | CRISIL A1+ | — | Standard 12-char ISIN |
| 239 | 473 | `IN002025Z294` | 364 Days Tbill (MD 15/10/2026) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 240 | 474 | `IN002025Z419` | 364 Days Tbill (MD 15/01/2027) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 241 | 475 | `IN002026Z136` | 364 Days Tbill (MD 01/07/2027) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 242 | 476 | `INF879O01068` | Parag Parikh Liquid Fund- Direct Plan- Growth | `MUTUAL_FUND_UNIT` | — | — | Standard 12-char ISIN |
| 243 | 477 | `SYN-TRP011026` | TRP_011026 | `CASH_EQUIVALENT` | — | — | Synthetic Non-standard |
| 244 | 1105 | `INE935A01035` | Glenmark Pharmaceuticals Ltd. | `EQUITY` | Pharmaceuticals & Biotechnology | `GLENMARK` | Standard 12-char ISIN |
| 245 | 1108 | `INE591G01025` | Coforge Limited | `EQUITY` | IT - Software | `COFORGE` | Standard 12-char ISIN |
| 246 | 1110 | `INE196A01026` | Marico Limited | `EQUITY` | Agricultural Food & other Products | `MARICO` | Standard 12-char ISIN |
| 247 | 1112 | `INE406A01037` | Aurobindo Pharma Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `AUROPHARMA` | Standard 12-char ISIN |
| 248 | 1121 | `INE438A01022` | Apollo Tyres Ltd. | `EQUITY` | Auto Components | `APOLLOTYRE` | Standard 12-char ISIN |
| 249 | 1123 | `INE749A01030` | Jindal Steel Ltd. | `EQUITY` | Ferrous Metals | `JINDALSTEL` | Standard 12-char ISIN |
| 250 | 1126 | `INE323A01026` | Bosch Limited | `EQUITY` | Auto Components | `BOSCHLTD` | Standard 12-char ISIN |
| 251 | 1128 | `INE212H01026` | AIA Engineering Ltd. | `EQUITY` | Industrial Products | `AIAENG` | Standard 12-char ISIN |
| 252 | 1129 | `INE148O01028` | Delhivery Limited | `EQUITY` | Transport Services | `DELHIVERY` | Standard 12-char ISIN |
| 253 | 1130 | `INE036D01028` | Karur Vysya Bank Limited | `EQUITY` | Banks | `KARURVYSYA` | Standard 12-char ISIN |
| 254 | 1133 | `INE891D01026` | Redington Ltd. | `EQUITY` | Commercial Services & Supplies | `REDINGTON` | Standard 12-char ISIN |
| 255 | 1134 | `INE575P01011` | Star Health and Allied Insurance Company Ltd | `EQUITY` | Insurance | `STARHEALTH` | Standard 12-char ISIN |
| 256 | 1135 | `INE417T01026` | PB Fintech Limited | `EQUITY` | Financial Technology (Fintech) | `POLICYBZR` | Standard 12-char ISIN |
| 257 | 1137 | `INE298J01013` | Nippon Life India Asset Management Limited | `EQUITY` | Capital Markets | `NAM-INDIA` | Standard 12-char ISIN |
| 258 | 1139 | `INE102D01028` | Godrej Consumer Products Ltd. | `EQUITY` | Personal Products | `GODREJCP` | Standard 12-char ISIN |
| 259 | 1141 | `INE914M01019` | Aster DM Quality Care Limited | `EQUITY` | Healthcare Services | `ASTERDM` | Standard 12-char ISIN |
| 260 | 1145 | `INE042A01014` | Escorts Kubota Limited | `EQUITY` | Agricultural, Commercial & Construction Vehicles | `ESCORTS` | Standard 12-char ISIN |
| 261 | 1146 | `INE093A01041` | Hexaware Technologies Ltd. | `EQUITY` | IT - Software | `HEXT` | Standard 12-char ISIN |
| 262 | 1147 | `INE491A01021` | City Union Bank Limited | `EQUITY` | Banks | `CUB` | Standard 12-char ISIN |
| 263 | 1154 | `INE012A01025` | ACC Ltd. | `EQUITY` | Cement & Cement Products | `ACC` | Standard 12-char ISIN |
| 264 | 1156 | `INE034A01011` | Arvind Limited | `EQUITY` | Textiles & Apparels | `ARVIND` | Standard 12-char ISIN |
| 265 | 1157 | `INE769A01020` | Aarti Industries Limited | `EQUITY` | Chemicals & Petrochemicals | `AARTIIND` | Standard 12-char ISIN |
| 266 | 1158 | `INE881D01027` | Oracle Financial Services Software | `EQUITY` | IT - Software | `OFSS` | Standard 12-char ISIN |
| 267 | 1162 | `INE389H01022` | KEC International Limited | `EQUITY` | Construction | `KEC` | Standard 12-char ISIN |
| 268 | 1163 | `INE825A01020` | Vardhman Textiles Limited | `EQUITY` | Textiles & Apparels | `VTL` | Standard 12-char ISIN |
| 269 | 1164 | `INE386A01023` | Vesuvius India Limited | `EQUITY` | Industrial Products | `VESUVIUS` | Standard 12-char ISIN |
| 270 | 1166 | `INE225D01027` | Symphony Ltd. | `EQUITY` | Consumer Durables | `SYMPHONY` | Standard 12-char ISIN |
| 271 | 1167 | `INE128S01021` | Five-Star Business Finance Limited | `EQUITY` | Finance | `FIVESTAR` | Standard 12-char ISIN |
| 272 | 1168 | `INE343G01021` | Bharti Hexacom Limited | `EQUITY` | Telecom - Services | `BHARTIHEXA` | Standard 12-char ISIN |
| 273 | 1172 | `INE461C01038` | Greenply Industries Ltd. | `EQUITY` | Consumer Durables | `GREENPLY` | Standard 12-char ISIN |
| 274 | 1173 | `INE060A01024` | Navneet Education Ltd. | `EQUITY` | Household Products | `NAVNETEDUL` | Standard 12-char ISIN |
| 275 | 1174 | `INE544R01021` | Greenlam Industries Limited | `EQUITY` | Consumer Durables | `GREENLAM` | Standard 12-char ISIN |
| 276 | 1175 | `INE435G01025` | Dhanuka Agritech Ltd. | `EQUITY` | Fertilizers & Agrochemicals | `DHANUKA` | Standard 12-char ISIN |
| 277 | 1176 | `INE548C01032` | Emami Limited | `EQUITY` | Personal Products | `EMAMILTD` | Standard 12-char ISIN |
| 278 | 1177 | `INE199G01027` | Jagran Prakashan Ltd. | `EQUITY` | Media | `JAGRAN` | Standard 12-char ISIN |
| 279 | 1178 | `INE08ZM01014` | Greenpanel Industries Limited | `EQUITY` | Consumer Durables | `GREENPANEL` | Standard 12-char ISIN |
| 280 | 1179 | `INE634I01029` | KNR Construction limited. | `EQUITY` | Construction | `KNRCON` | Standard 12-char ISIN |
| 281 | 1182 | `INE403D08207` | 8.95% Bharti Telecom NCD Ser XVII (MD 04/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 282 | 1183 | `IN1620160227` | 7.39% Haryana SDL (MD 09/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 283 | 1184 | `IN2920160180` | 7.37% Rajasthan SDL (MD 09/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 284 | 1185 | `IN2120160071` | 7.4% Madhya Pradesh SDL (MD 09/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 285 | 1186 | `IN1520220154` | 7.57% Gujarat SDL (MD 09/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 286 | 1187 | `IN1020160371` | 7.42% Andhra Pradesh SDL (MD 09/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 287 | 1188 | `INE476A16K97` | Canara Bank (23/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 288 | 1189 | `INE238AD6BO6` | Axis Bank Limited (26/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 289 | 1190 | `INE040A16JY7` | HDFC Bank Limited (04/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 290 | 1191 | `INE040A16HY1` | HDFC Bank Limited (19/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 291 | 1193 | `INE556F16BU6` | Small Industries Dev Bank of India (18/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 292 | 1195 | `INE562A16QO6` | Indian Bank (10/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 293 | 1196 | `INE028A16MW0` | Bank of Baroda (11/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 294 | 1197 | `INE238AD6CA3` | Axis Bank Limited (16/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 295 | 1198 | `INE238AD6CB1` | Axis Bank Limited (17/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 296 | 1199 | `INE237AD6158` | Kotak Mahindra Bank Limited (21/12/2026) # | `DEBT` | — | — | Standard 12-char ISIN |
| 297 | 1203 | `INE476A16J90` | Canara Bank (08/12/2026) # | `DEBT` | — | — | Standard 12-char ISIN |
| 298 | 1204 | `INE514E14TS9` | Export Import Bank of India (04/11/2026) # | `DEBT` | — | — | Standard 12-char ISIN |
| 299 | 1205 | `INE556F14MR4` | Small Industries Dev Bank of India (02/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 300 | 1206 | `INE115A14FY0` | LIC Housing Finance Limited (26/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 301 | 1207 | `INE134E14BA2` | Power Finance Corporation Limited (09/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 302 | 1208 | `INE976I14RX5` | Tata Capital Limited (04/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 303 | 1209 | `INE261F14QG5` | National Bank For Agriculture and Rural Development (11/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 304 | 1210 | `INE261F14QD2` | National Bank For Agriculture and Rural Development (27/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 305 | 1211 | `INE763G14O34` | ICICI Securities Limited (22/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 306 | 1212 | `INE976I14RV9` | Tata Capital Limited (23/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 307 | 1213 | `INE700G14VU1` | HDFC Securities Limited (26/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 308 | 1214 | `INE028E14XX2` | Kotak Securities Limited (27/11/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 309 | 1215 | `INE514E14TT7` | Export Import Bank of India (04/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 310 | 1216 | `INE296A14K14` | Bajaj Finance Limited (03/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 311 | 1218 | `INE296A14K22` | Bajaj Finance Limited (07/12/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 312 | 1219 | `IN002026Y030` | 182 Days Tbill (MD 22/10/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 313 | 1220 | `IN002026X156` | 91 Days Tbill (MD 15/10/2026) | `DEBT` | — | — | Standard 12-char ISIN |
| 314 | 1221 | `INF0RQ622028` | Corporate Debt Market Development Fund - Class A2 Units | `DEBT` | — | — | Standard 12-char ISIN |
| 315 | 1222 | `SYN-REP5300926` | REP5_300926 | `CASH_EQUIVALENT` | Cash & Equivalents | — | Synthetic Non-standard |
| 316 | 1223 | `SYN-REP4300926` | REP4_300926 | `CASH_EQUIVALENT` | Cash & Equivalents | — | Synthetic Non-standard |
| 317 | 1238 | `INE421D01022` | CCL Products (India) Limited | `EQUITY` | Agricultural Food & other Products | `CCL` | Standard 12-char ISIN |
| 318 | 1244 | `INE075A01022` | Wipro Ltd. | `EQUITY` | IT - Software | `WIPRO` | Standard 12-char ISIN |
| 319 | 1245 | `INE976A01021` | West Coast Paper Mills Limited | `EQUITY` | Paper, Forest & Jute Products | `WSTCSTPAPR` | Standard 12-char ISIN |
| 320 | 1246 | `INE04VU01023` | Seshaasai Technologies Limited | `EQUITY` | Financial Technology (Fintech) | `STYL` | Standard 12-char ISIN |
| 321 | 1248 | `INE710A01016` | VST Industries Limited | `EQUITY` | Cigarettes & Tobacco Products | `VSTIND` | Standard 12-char ISIN |
| 322 | 1250 | `INE597I01028` | Sharda Motor Industries Ltd. | `EQUITY` | Auto Components | `SHARDAMOTR` | Standard 12-char ISIN |
| 323 | 1255 | `INE209A01019` | Sundrop Brands Ltd | `EQUITY` | Food Products | `SUNDROP` | Standard 12-char ISIN |
| 324 | 1264 | `INE076B01028` | Siyaram Silk Mills Limited | `EQUITY` | Textiles & Apparels | `SIYSIL` | Standard 12-char ISIN |
| 325 | 1268 | `INE076B04022` | Siyaram Silk Mills Limited (Preference Share) | `EQUITY` | Textiles & Apparels | — | Standard 12-char ISIN |
| 326 | 1269 | `INE076B04014` | Siyaram Silk Mills Limited (Preference Share) | `EQUITY` | Textiles & Apparels | — | Standard 12-char ISIN |
| 327 | 1282 | `IN3120250623` | 7.21% Tamilnadu SDL (MD 21/01/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 328 | 1283 | `IN3320200295` | 7.08% Uttar Pradesh SDL (MD 17/02/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 329 | 1284 | `IN1920240232` | 7.08% Karnataka SDL (MD 12/08/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 330 | 1285 | `IN2220220171` | 7.72% Maharashtra SDL (MD 01/03/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 331 | 1286 | `IN2220220239` | 7.72% Maharashtra SDL (MD 23/03/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 332 | 1287 | `IN1920250272` | 7.38% Karnataka SDL (MD 04/09/2034) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 333 | 1288 | `IN2220220254` | 7.73% Maharashtra SDL (MD 29/03/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 334 | 1289 | `INE976I07DF6` | 8.15% Tata Capital Ltd NCD (MD 11/06/2029) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 335 | 1290 | `IN2220220122` | 7.76% Maharashtra SDL (MD 04/10/2030) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 336 | 1291 | `INE115A07QU9` | 7.75% LIC Housing Fin Ltd NCD Tr444 (MD23/08/29) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 337 | 1292 | `INE556F08KX8` | 7.49% SIDBI NCD Ser VIII (MD 11/06/2029) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 338 | 1293 | `INE556F08KW0` | 7.42% SIDBI NCD Sr VII (MD 12/03/2029) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 339 | 1294 | `INE041007217` | 7.49% Embassy Off Park RE NCD Sr XVII (22/06/2029) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 340 | 1295 | `IN2220210073` | 6.78% Maharashtra SDL (MD 25/05/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 341 | 1296 | `IN3120220188` | 7.82% Tamilnadu SDL (MD 27/10/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 342 | 1297 | `IN1520220071` | 7.61% Gujarat SDL (MD 03/08/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 343 | 1298 | `IN2220230055` | 7.33% Maharashtra SDL (MD 31/05/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 344 | 1299 | `INE261F08EJ7` | 7.64% NABARD Sr 25B NCD (MD 06/12/2029) | `DEBT` | ICRA AAA | — | Standard 12-char ISIN |
| 345 | 1300 | `INE296A07TJ4` | 7.3763% Bajaj Fina NCD (MD 26/06/2028) # | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 346 | 1301 | `INE261F08EL3` | 7.40 % NABARD NCD Sr 25D (MD 29/04/2030) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 347 | 1302 | `IN1520250136` | 7.01% Gujarat SDL (MD 03/09/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 348 | 1303 | `IN3120250722` | 7.12% Tamilnadu SDL (MD 18/02/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 349 | 1304 | `IN1920230316` | 7.36% Karnataka SDL (MD 13/03/2034) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 350 | 1305 | `IN2120240246` | 7.14% Madhya Pradesh SDL (MD 19/03/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 351 | 1306 | `IN3320200329` | 7.17% Uttar Pradesh SDL (MD 10/03/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 352 | 1307 | `IN3120230021` | 7.39% Tamilnadu SDL (MD 10/05/2033) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 353 | 1308 | `IN1920230068` | 7.7% Karnataka SDL (MD 08/11/2033) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 354 | 1309 | `IN1920220168` | 7.6% Karnataka SDL (MD 04/01/2033) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 355 | 1310 | `IN2220220197` | 7.7% Maharashtra SDL (MD 08/03/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 356 | 1311 | `IN0020240076` | 7.02% GOI (MD 18/06/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 357 | 1312 | `IN3120240020` | 7.5% Tamilnadu SDL (MD 24/04/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 358 | 1313 | `INE556F08KY6` | 7.39% SIDBI NCD Ser IX (MD 21/03/2030) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 359 | 1314 | `INE296A07UB9` | 7.7% Bajaj Fin Ltd NCD (MD 20/09/2029) # | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 360 | 1315 | `INE261F08EV2` | 7.16% NABARD NCD SR 27A (MD 14/12/2029) # | `DEBT` | ICRA AAA | — | Standard 12-char ISIN |
| 361 | 1316 | `INE296A07RD1` | 7.60% Bajaj Fin Ltd NCD Opt 1 (MD 11/02/2030) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 362 | 1317 | `INE0KUG08076` | 7.03%National Bk Fin Infra tranch I NCD (MD8/4/30) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 363 | 1318 | `INE115A07RG6` | 7.07% LIC Hsg Fin Tr 455 NCD (MD 29/04/2030) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 364 | 1319 | `INE296A07TL0` | 7.38% Bajaj Finance Ltd NCD Opt II (MD 28/06/2030) # | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 365 | 1320 | `INE0KUG08100` | 6.86% National Bk Fin Infra TR I (MD 13/11/2030) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 366 | 1321 | `IN1920210169` | 6.89% Karnataka SDL (MD 15/12/2033) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 367 | 1322 | `IN2020180070` | 8.48% Kerala SDL (MD 08/08/2030) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 368 | 1323 | `INE219X07520` | 7.07% IndiGrid Inf NCD SR AF (20/06/2030) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 369 | 1324 | `IN1920200327` | 6.75% Karnataka SDL (MD 14/10/2033) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 370 | 1325 | `IN1020180361` | 8.43% Andhra Pradesh SDL (MD 05/12/2030) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 371 | 1326 | `IN2920220190` | 7.84% Rajasthan SDL (MD 27/10/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 372 | 1327 | `IN2920220042` | 7.83% Rajasthan SDL (MD 22/06/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 373 | 1328 | `IN2920220349` | 7.78% Rajasthan SDL (MD 29/03/2033) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 374 | 1329 | `IN2220230071` | 7.34% Maharashtra SDL (MD 14/06/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 375 | 1330 | `IN1520210213` | 7.12% Gujarat SDL (MD 02/03/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 376 | 1331 | `IN3120240376` | 7.1% Tamilnadu SDL (MD 27/11/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 377 | 1332 | `IN2220200231` | 7.05% Maharashtra SDL (MD 07/10/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 378 | 1333 | `IN1920240331` | 7.03% Karnataka SDL (MD 26/09/2033) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 379 | 1334 | `IN1920210144` | 6.88% Karnataka SDL (MD 08/12/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 380 | 1335 | `IN1920250132` | 7.15% Karnataka SDL (MD 28/07/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 381 | 1336 | `IN2820180106` | 8.61% Punjab SDL (MD 14/11/2028) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 382 | 1337 | `IN1020140134` | 8.5% Andhra Pradesh SDL (MD 28/03/2029) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 383 | 1338 | `IN2920220018` | 7.7% Rajasthan SDL (MD 18/05/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 384 | 1339 | `INE219X07215` | 7.7% IndiGRID Infra Trust Ser 3 (MD 06/05/2028) | `DEBT` | CRISIL AAA | — | Standard 12-char ISIN |
| 385 | 1340 | `IN2220230063` | 7.32% Maharashtra SDL (MD 31/05/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 386 | 1341 | `IN3120210510` | 7.3% Tamilnadu SDL (MD 30/03/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 387 | 1342 | `IN1920240299` | 7.22% Karnataka SDL (MD 05/09/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 388 | 1343 | `IN3120240616` | 7.21% Tamilnadu SDL (MD 05/09/2032) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 389 | 1344 | `IN3120210171` | 6.97% Tamilnadu SDL (MD 18/08/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 390 | 1345 | `IN3120210213` | 6.97% Tamilnadu SDL (MD 13/10/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 391 | 1346 | `IN1920210151` | 6.83% Karnataka SDL (MD 15/12/2031) | `DEBT` | Sovereign | — | Standard 12-char ISIN |
| 392 | 1352 | `INE414G01012` | Muthoot Finance Ltd. | `EQUITY` | Finance | `MUTHOOTFIN` | Standard 12-char ISIN |
| 393 | 1354 | `INE814H01029` | Adani Power Limited | `EQUITY` | Power | `ADANIPOWER` | Standard 12-char ISIN |
| 394 | 1355 | `INE343H01029` | Solar Industries India Limited | `EQUITY` | Chemicals & Petrochemicals | `SOLARINDS` | Standard 12-char ISIN |
| 395 | 1360 | `INE0VDM01015` | Meesho Ltd | `EQUITY` | Retailing | `MEESHO` | Standard 12-char ISIN |
| 396 | 1361 | `INE956O01016` | Lenskart Solutions Limited | `EQUITY` | Retailing | `LENSKART` | Standard 12-char ISIN |
| 397 | 1365 | `INE473B01035` | Hatsun Agro Product Limited | `EQUITY` | Food Products | `HATSUN` | Standard 12-char ISIN |
| 398 | 1370 | `INE179A01014` | Procter & Gamble Hygiene and Health Care Ltd. | `EQUITY` | Personal Products | `PGHH` | Standard 12-char ISIN |
| 399 | 1372 | `INE775A08105` | Samvardhana Motherson International Ltd. | `EQUITY` | Auto Components | — | Standard 12-char ISIN |
| 400 | 1374 | `US29414B1044` | Epam Systems Inc | `EQUITY` | IT - Services | `EPAM` | Standard 12-char ISIN |
| 401 | 1384 | `INE463A01038` | Berger Paints (I) Limited | `EQUITY` | Consumer Durables | `BERGEPAINT` | Standard 12-char ISIN |
| 402 | 1386 | `INE376G01013` | Biocon Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `BIOCON` | Standard 12-char ISIN |
| 403 | 1388 | `INE358A01014` | Abbott India Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `ABBOTINDIA` | Standard 12-char ISIN |
| 404 | 1401 | `INE214T01019` | LTM Ltd. | `EQUITY` | IT - Software | `LTM` | Standard 12-char ISIN |
| 405 | 1409 | `INE274F01020` | Westlife Foodworld Limited | `EQUITY` | Leisure Services | `WESTLIFE` | Standard 12-char ISIN |
| 406 | 1413 | `INE331A01037` | The Ramco Cements Limited | `EQUITY` | Cement & Cement Products | `RAMCOCEM` | Standard 12-char ISIN |
| 407 | 1415 | `INE121E01018` | JSW Energy Ltd. | `EQUITY` | Power | `JSWENERGY` | Standard 12-char ISIN |
| 408 | 1424 | `INE158A01026` | Hero MotoCorp Limited | `EQUITY` | Automobiles | `HEROMOTOCO` | Standard 12-char ISIN |
| 409 | 1425 | `INE600L01024` | Dr. Lal Path Labs Ltd. | `EQUITY` | Healthcare Services | `LALPATHLAB` | Standard 12-char ISIN |
| 410 | 1427 | `INE177A01018` | Ingersoll Rand (India) Ltd. | `EQUITY` | Industrial Products | `INGERRAND` | Standard 12-char ISIN |
| 411 | 1428 | `INE19RI01016` | Tenneco Clean Air India Ltd. | `EQUITY` | Auto Components | `TENNIND` | Standard 12-char ISIN |
| 412 | 1430 | `INE217B01036` | Kajaria Ceramics Limited | `EQUITY` | Consumer Durables | `KAJARIACER` | Standard 12-char ISIN |
| 413 | 1431 | `INE131B01039` | Relaxo Footwears Ltd. | `EQUITY` | Consumer Durables | `RELAXO` | Standard 12-char ISIN |
| 414 | 1434 | `INE622W01025` | ACME Solar Holdings Ltd. | `EQUITY` | Power | `ACMESOLAR` | Standard 12-char ISIN |
| 415 | 1435 | `INE671A01010` | Honeywell Automation India Ltd. | `EQUITY` | Industrial Manufacturing | `HONAUT` | Standard 12-char ISIN |
| 416 | 1436 | `INE825V01034` | Vedant Fashions Limited | `EQUITY` | Retailing | `MANYAVAR` | Standard 12-char ISIN |
| 417 | 1442 | `INE118D01016` | Nuvoco Vistas Corporation Ltd. | `EQUITY` | Cement & Cement Products | `NUVOCO` | Standard 12-char ISIN |
| 418 | 1443 | `INE201P01022` | G R Infraprojects Limited | `EQUITY` | Construction | `GRINFRA` | Standard 12-char ISIN |
| 419 | 1444 | `INE018E01016` | SBI Cards and Payment Services Limited | `EQUITY` | Finance | `SBICARD` | Standard 12-char ISIN |
| 420 | 1449 | `INE03JT01014` | Go Digit General Insurance Limited | `EQUITY` | Insurance | `GODIGIT` | Standard 12-char ISIN |
| 421 | 1452 | `INE916U01025` | Sheela Foam Limited | `EQUITY` | Consumer Durables | `SFL` | Standard 12-char ISIN |
| 422 | 1453 | `INE845D01014` | Ganesha Ecosphere Ltd. | `EQUITY` | Textiles & Apparels | `GANECOS` | Standard 12-char ISIN |
| 423 | 1457 | `INE970X01018` | Lemon Tree Hotels Limited | `EQUITY` | Leisure Services | `LEMONTREE` | Standard 12-char ISIN |
| 424 | 1742 | `INE947Q01028` | Laurus Labs Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `LAURUSLABS` | Standard 12-char ISIN |
| 425 | 1760 | `INE570L01029` | Sai Life Sciences Ltd. | `EQUITY` | Pharmaceuticals & Biotechnology | `SAILIFE` | Standard 12-char ISIN |
| 426 | 1761 | `INE572E01012` | PNB Housing Finance Limited | `EQUITY` | Finance | `PNBHOUSING` | Standard 12-char ISIN |
| 427 | 1765 | `INE437A01024` | Apollo Hospitals Enterprise Limited | `EQUITY` | Healthcare Services | `APOLLOHOSP` | Standard 12-char ISIN |
| 428 | 1766 | `INE0CZ201020` | Anthem Biosciences Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `ANTHEM` | Standard 12-char ISIN |
| 429 | 1773 | `INE419M01035` | TD Power Systems Limited | `EQUITY` | Electrical Equipment | `TDPOWERSYS` | Standard 12-char ISIN |
| 430 | 1782 | `INE280B01018` | Elantas Beck India Limited | `EQUITY` | Chemicals & Petrochemicals | `ELANTAS` | Standard 12-char ISIN |
| 431 | 1784 | `INE0LCL01028` | Avalon Technologies Limited | `EQUITY` | Electrical Equipment | `AVALON` | Standard 12-char ISIN |
| 432 | 1787 | `INE732A01036` | Kirloskar Brothers Limited | `EQUITY` | Industrial Products | `KIRLOSBROS` | Standard 12-char ISIN |
| 433 | 1788 | `INE146L01010` | Kirloskar Oil Engines Limited | `EQUITY` | Industrial Products | `KIRLOSENG` | Standard 12-char ISIN |
| 434 | 1790 | `INE119A01028` | Balrampur Chini Mills Limited | `EQUITY` | Agricultural Food & other Products | `BALRAMCHIN` | Standard 12-char ISIN |
| 435 | 1793 | `INE716A01013` | Whirlpool of India Limited | `EQUITY` | Consumer Durables | `WHIRLPOOL` | Standard 12-char ISIN |
| 436 | 1795 | `INE540H01012` | Voltamp Transformers Limited | `EQUITY` | Electrical Equipment | `VOLTAMP` | Standard 12-char ISIN |
| 437 | 1797 | `INE738I01010` | eClerx Services Limited | `EQUITY` | Commercial Services & Supplies | `ECLERX` | Standard 12-char ISIN |
| 438 | 1798 | `INE00LO01017` | CRAFTSMAN AUTOMATION LIMITED | `EQUITY` | Auto Components | `CRAFTSMAN` | Standard 12-char ISIN |
| 439 | 1800 | `INE088F01024` | Paradeep Phosphates Limited | `EQUITY` | Fertilizers & Agrochemicals | `PARADEEP` | Standard 12-char ISIN |
| 440 | 1801 | `INE031B01049` | Ajanta Pharma Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `AJANTPHARM` | Standard 12-char ISIN |
| 441 | 1803 | `INE673O01025` | TBO Tek Limited | `EQUITY` | Leisure Services | `TBOTEK` | Standard 12-char ISIN |
| 442 | 1805 | `INE811A01038` | Kirloskar Pneumatic Company Limited | `EQUITY` | Industrial Products | `KIRLPNU` | Standard 12-char ISIN |
| 443 | 1809 | `INE05HV01027` | Central Mine Planning & Design Institute Limited | `EQUITY` | Commercial Services & Supplies | `CMPDI` | Standard 12-char ISIN |
| 444 | 1810 | `INE872H01027` | Lumax Auto Technologies Limited | `EQUITY` | Auto Components | `LUMAXTECH` | Standard 12-char ISIN |
| 445 | 1812 | `INE220B01022` | Kalpataru Projects International Limited | `EQUITY` | Construction | `KPIL` | Standard 12-char ISIN |
| 446 | 1813 | `INE439A01020` | Asahi India Glass Limited | `EQUITY` | Auto Components | `ASAHIINDIA` | Standard 12-char ISIN |
| 447 | 1815 | `INE398R01022` | Syngene International Limited | `EQUITY` | Healthcare Services | `SYNGENE` | Standard 12-char ISIN |
| 448 | 1816 | `INE0UH301010` | Omnitech Engineering Limited | `EQUITY` | Industrial Manufacturing | `OMNI` | Standard 12-char ISIN |
| 449 | 1818 | `INE699H01024` | AWL Agri Business Limited | `EQUITY` | Agricultural Food & other Products | `AWL` | Standard 12-char ISIN |
| 450 | 1819 | `INE048G01026` | Navin Fluorine International Limited | `EQUITY` | Chemicals & Petrochemicals | `NAVINFLUOR` | Standard 12-char ISIN |
| 451 | 1821 | `INE284A01012` | Esab India Limited | `EQUITY` | Industrial Products | `ESABINDIA` | Standard 12-char ISIN |
| 452 | 1822 | `INE182A01018` | Pfizer Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `PFIZER` | Standard 12-char ISIN |
| 453 | 1823 | `INE304W01038` | Bluestone Jewellery and Lifestyle Limited | `EQUITY` | Consumer Durables | `BLUESTONE` | Standard 12-char ISIN |
| 454 | 1824 | `INE967H01025` | Krishna Institute Of Medical Sciences Limited | `EQUITY` | Healthcare Services | `KIMS` | Standard 12-char ISIN |
| 455 | 1825 | `INE0CLI01024` | Rategain Travel Technologies Limited | `EQUITY` | IT - Software | `RATEGAIN` | Standard 12-char ISIN |
| 456 | 1828 | `INE16NZ01023` | Orkla India Limited | `EQUITY` | Food Products | `ORKLAINDIA` | Standard 12-char ISIN |
| 457 | 1829 | `INE235A01022` | Finolex Cables Limited | `EQUITY` | Industrial Products | `FINCABLES` | Standard 12-char ISIN |
| 458 | 1832 | `INE348L01012` | Mas Financial Services Limited | `EQUITY` | Finance | `MASFIN` | Standard 12-char ISIN |
| 459 | 1834 | `INE404A01024` | Aditya Birla Sun Life AMC Limited | `EQUITY` | Capital Markets | `ABSLAMC` | Standard 12-char ISIN |
| 460 | 1835 | `INE203A01020` | AstraZeneca Pharma India Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `ASTRAZEN` | Standard 12-char ISIN |
| 461 | 1837 | `INE686Y01026` | Fine Organic Industries Limited | `EQUITY` | Chemicals & Petrochemicals | `FINEORG` | Standard 12-char ISIN |
| 462 | 1838 | `INE191H01014` | PVR INOX Limited | `EQUITY` | Entertainment | `PVRINOX` | Standard 12-char ISIN |
| 463 | 1839 | `INE0LP301011` | PhysicsWallah Limited | `EQUITY` | Other Consumer Services | `PWL` | Standard 12-char ISIN |
| 464 | 1841 | `INE858B01029` | ISGEC Heavy Engineering Limited | `EQUITY` | Construction | `ISGEC` | Standard 12-char ISIN |
| 465 | 1842 | `INE00WC01027` | Affle 3i Limited | `EQUITY` | IT - Services | `AFFLE` | Standard 12-char ISIN |
| 466 | 1843 | `INE199A01012` | Procter & Gamble Health Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `PGHL` | Standard 12-char ISIN |
| 467 | 1844 | `INE953O01021` | Sansera Engineering Limited | `EQUITY` | Auto Components | `SANSERA` | Standard 12-char ISIN |
| 468 | 1845 | `INE930H01031` | K.P.R. Mill Limited | `EQUITY` | Textiles & Apparels | `KPRMILL` | Standard 12-char ISIN |
| 469 | 1846 | `INE12UN01015` | Shadowfax Technologies Limited | `EQUITY` | Transport Services | `SHADOWFAX` | Standard 12-char ISIN |
| 470 | 1847 | `INE887G01027` | Gokaldas Exports Limited | `EQUITY` | Textiles & Apparels | `GOKEX` | Standard 12-char ISIN |
| 471 | 1848 | `INE386C01029` | Astra Microwave Products Limited | `EQUITY` | Aerospace & Defense | `ASTRAMICRO` | Standard 12-char ISIN |
| 472 | 1850 | `INE600K01018` | Galaxy Surfactants Limited | `EQUITY` | Chemicals & Petrochemicals | `GALAXYSURF` | Standard 12-char ISIN |
| 473 | 1851 | `INE536A01023` | Grindwell Norton Limited | `EQUITY` | Industrial Products | `GRINDWELL` | Standard 12-char ISIN |
| 474 | 1852 | `INE933K01021` | Bajaj Consumer Care Limited | `EQUITY` | Personal Products | `BAJAJCON` | Standard 12-char ISIN |
| 475 | 1854 | `INE511C01022` | Poonawalla Fincorp Limited | `EQUITY` | Finance | `POONAWALLA` | Standard 12-char ISIN |
| 476 | 1857 | `INE348B01021` | Century Plyboards (India) Limited | `EQUITY` | Consumer Durables | `CENTURYPLY` | Standard 12-char ISIN |
| 477 | 1860 | `INE202Z01029` | TSF Investments  Limited | `EQUITY` | Finance | `TSFINV` | Standard 12-char ISIN |
| 478 | 1861 | `INE138Y01010` | KFin Technologies Limited | `EQUITY` | Capital Markets | `KFINTECH` | Standard 12-char ISIN |
| 479 | 1866 | `INE659A01023` | Sudarshan Chemical Industries Limited | `EQUITY` | Chemicals & Petrochemicals | `SUDARSCHEM` | Standard 12-char ISIN |
| 480 | 1868 | `INE075I01017` | Healthcare Global Enterprises Limited | `EQUITY` | Healthcare Services | `HCG` | Standard 12-char ISIN |
| 481 | 1869 | `INE136B01020` | Cyient Limited | `EQUITY` | IT - Services | `CYIENT` | Standard 12-char ISIN |
| 482 | 1870 | `INE01QM01018` | eMudhra Limited | `EQUITY` | IT - Services | `EMUDHRA` | Standard 12-char ISIN |
| 483 | 1871 | `INE552Z01027` | Allied Blenders And Distillers Limited | `EQUITY` | Beverages | `ABDL` | Standard 12-char ISIN |
| 484 | 1872 | `INE142Z01019` | Orient Electric Limited | `EQUITY` | Consumer Durables | `ORIENTELEC` | Standard 12-char ISIN |
| 485 | 1876 | `INE570A01022` | ION Exchange (India) Limited | `EQUITY` | Other Utilities | `IONEXCHANG` | Standard 12-char ISIN |
| 486 | 1881 | `INE15B701018` | Pine Labs Limited | `EQUITY` | Financial Technology (Fintech) | `PINELABS` | Standard 12-char ISIN |
| 487 | 1882 | `INE594H01019` | Thyrocare Technologies Limited | `EQUITY` | Healthcare Services | `THYROCARE` | Standard 12-char ISIN |
| 488 | 1883 | `INE245A01021` | Tata Power Company Limited | `EQUITY` | Power | `TATAPOWER` | Standard 12-char ISIN |
| 489 | 1886 | `INE05C901015` | Juniper Green Energy Limited | `EQUITY` | Power | `JNPR` | Standard 12-char ISIN |
| 490 | 1887 | `INE707A01012` | Vindhya Telelinks Limited | `EQUITY` | Construction | `VINDHYATEL` | Standard 12-char ISIN |
| 491 | 1890 | `INE473A01011` | Linde India Limited | `EQUITY` | Chemicals & Petrochemicals | `LINDEINDIA` | Standard 12-char ISIN |
| 492 | 1891 | `INE850D01014` | Godrej Agrovet Limited | `EQUITY` | Food Products | `GODREJAGRO` | Standard 12-char ISIN |
| 493 | 1892 | `INE112L01020` | Metropolis Healthcare Limited | `EQUITY` | Healthcare Services | `METROPOLIS` | Standard 12-char ISIN |
| 494 | 1893 | `INE342G01023` | NIIT Learning Systems Limited | `EQUITY` | Other Consumer Services | `NIITMTS` | Standard 12-char ISIN |
| 495 | 1896 | `INE643A01035` | Jtekt India Limited | `EQUITY` | Auto Components | `JTEKTINDIA` | Standard 12-char ISIN |
| 496 | 1897 | `INE752H01013` | CARE Ratings Limited | `EQUITY` | Capital Markets | `CARERATING` | Standard 12-char ISIN |
| 497 | 1898 | `INE227W01023` | Clean Science and Technology Limited | `EQUITY` | Chemicals & Petrochemicals | `CLEAN` | Standard 12-char ISIN |
| 498 | 1901 | `INE010J01012` | Tejas Networks Limited | `EQUITY` | Telecom - Equipment & Accessories | `TEJASNET` | Standard 12-char ISIN |
| 499 | 1902 | `INE894V01022` | Belrise Industries Ltd. | `EQUITY` | Auto Components | `BELRISE` | Standard 12-char ISIN |
| 500 | 1903 | `INE302A01020` | Exide Industries Limited | `EQUITY` | Auto Components | `EXIDEIND` | Standard 12-char ISIN |
| 501 | 1905 | `INE0IX101010` | Data Patterns (India) Limited | `EQUITY` | Aerospace & Defense | `DATAPATTNS` | Standard 12-char ISIN |
| 502 | 1906 | `INE718I01012` | JSW Cement Limited | `EQUITY` | Cement & Cement Products | `JSWCEMENT` | Standard 12-char ISIN |
| 503 | 1907 | `INE340A01012` | Birla Corporation Limited | `EQUITY` | Cement & Cement Products | `BIRLACORPN` | Standard 12-char ISIN |
| 504 | 1908 | `INE189B01011` | Styrenix Performance Materials Limited | `EQUITY` | Chemicals & Petrochemicals | `STYRENIX` | Standard 12-char ISIN |
| 505 | 1909 | `INE690A01028` | TTK Prestige Limited | `EQUITY` | Consumer Durables | `TTKPRESTIG` | Standard 12-char ISIN |
| 506 | 1910 | `INE806T01020` | Sapphire Foods India Limited | `EQUITY` | Leisure Services | `SAPPHIRE` | Standard 12-char ISIN |
| 507 | 1911 | `INE764D01017` | V.S.T Tillers Tractors Limited | `EQUITY` | Agricultural, Commercial & Construction Vehicles | `VSTTILLERS` | Standard 12-char ISIN |
| 508 | 1912 | `INE115A01026` | LIC Housing Finance Limited | `EQUITY` | Finance | `LICHSGFIN` | Standard 12-char ISIN |
| 509 | 1913 | `INE324A01032` | Jindal Saw Limited | `EQUITY` | Industrial Products | `JINDALSAW` | Standard 12-char ISIN |
| 510 | 1914 | `INE0AQ201015` | Leela Palaces Hotels & Resorts Limited | `EQUITY` | Leisure Services | `THELEELA` | Standard 12-char ISIN |
| 511 | 1915 | `INE955D01029` | Genus Power Infrastructures Limited | `EQUITY` | Electrical Equipment | `GENUSPOWER` | Standard 12-char ISIN |
| 512 | 1916 | `INE462A01022` | Bayer Cropscience Limited | `EQUITY` | Fertilizers & Agrochemicals | `BAYERCROP` | Standard 12-char ISIN |
| 513 | 1917 | `INE668F01031` | Jyothy Labs Limited | `EQUITY` | Household Products | `JYOTHYLAB` | Standard 12-char ISIN |
| 514 | 1919 | `INE172A01027` | Castrol India Limited | `EQUITY` | Petroleum Products | `CASTROLIND` | Standard 12-char ISIN |
| 515 | 1921 | `INE320J01015` | RITES Limited | `EQUITY` | Construction | `RITES` | Standard 12-char ISIN |
| 516 | 1922 | `INE0JUS01029` | Harsha Engineers International Limited | `EQUITY` | Industrial Products | `HARSHA` | Standard 12-char ISIN |
| 517 | 1923 | `INE055A01016` | Aditya Birla Real Estate Limited | `EQUITY` | Realty | `ABREL` | Standard 12-char ISIN |
| 518 | 1926 | `INE0BS701011` | Premier Energies Limited | `EQUITY` | Electrical Equipment | `PREMIERENE` | Standard 12-char ISIN |
| 519 | 1928 | `INE101I01011` | Afcons Infrastructure Limited | `EQUITY` | Construction | `AFCONS` | Standard 12-char ISIN |
| 520 | 1929 | `INE457L01029` | PG Electroplast Limited | `EQUITY` | Consumer Durables | `PGEL` | Standard 12-char ISIN |
| 521 | 1930 | `INE085A01013` | Chambal Fertilizers & Chemicals Limited | `EQUITY` | Fertilizers & Agrochemicals | `CHAMBLFERT` | Standard 12-char ISIN |
| 522 | 1932 | `INE634A01018` | Honda India Power Products Limited | `EQUITY` | Industrial Manufacturing | `HONDAPOWER` | Standard 12-char ISIN |
| 523 | 1933 | `INE918Z01012` | Kaynes Technology India Limited | `EQUITY` | Industrial Manufacturing | `KAYNES` | Standard 12-char ISIN |
| 524 | 1934 | `INE743M01012` | RHI Magnesita India Limited | `EQUITY` | Industrial Products | `RHIM` | Standard 12-char ISIN |
| 525 | 1935 | `INE14LE01019` | Aditya Birla Lifestyle Brands Limited | `EQUITY` | Retailing | `ABLBL` | Standard 12-char ISIN |
| 526 | 1938 | `INE337A01034` | LG Balakrishnan & Bros Limited | `EQUITY` | Auto Components | `LGBBROSLTD` | Standard 12-char ISIN |
| 527 | 1939 | `INE258G01013` | Sumitomo Chemical India Limited | `EQUITY` | Fertilizers & Agrochemicals | `SUMICHEM` | Standard 12-char ISIN |
| 528 | 1940 | `INE216P01012` | Aavas Financiers Limited | `EQUITY` | Finance | `AAVAS` | Standard 12-char ISIN |
| 529 | 1941 | `INE758E01017` | Jio Financial Services Limited | `EQUITY` | Finance | `JIOFIN` | Standard 12-char ISIN |
| 530 | 1942 | `INE00IT01020` | Milky Mist Dairy Food Limited | `EQUITY` | Food Products | `MILKYMIST` | Standard 12-char ISIN |
| 531 | 1943 | `INE074A01025` | Praj Industries Limited | `EQUITY` | Industrial Manufacturing | `PRAJIND` | Standard 12-char ISIN |
| 532 | 1944 | `INE621L01012` | Texmaco Rail & Engineering Limited | `EQUITY` | Industrial Manufacturing | `TEXRAIL` | Standard 12-char ISIN |
| 533 | 1945 | `INE301A01014` | Raymond Limited | `EQUITY` | Industrial Manufacturing | `RAYMOND` | Standard 12-char ISIN |
| 534 | 1946 | `INE486A01021` | CESC Limited | `EQUITY` | Power | `CESC` | Standard 12-char ISIN |
| 535 | 1947 | `INE278H01035` | Sandhar Technologies Limited | `EQUITY` | Auto Components | `SANDHAR` | Standard 12-char ISIN |
| 536 | 1948 | `INE559R01029` | Landmark Cars Limited | `EQUITY` | Automobiles | `LANDMARK` | Standard 12-char ISIN |
| 537 | 1949 | `INE410B01037` | Vinati Organics Limited | `EQUITY` | Chemicals & Petrochemicals | `VINATIORGA` | Standard 12-char ISIN |
| 538 | 1950 | `INE09VQ01012` | Indigo Paints Limited | `EQUITY` | Consumer Durables | `INDIGOPNTS` | Standard 12-char ISIN |
| 539 | 1951 | `INE269B01029` | LMW Limited | `EQUITY` | Industrial Manufacturing | `LMW` | Standard 12-char ISIN |
| 540 | 1953 | `INE258B01022` | FDC Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `FDC` | Standard 12-char ISIN |
| 541 | 1955 | `INE03EI01018` | Max Estates Limited | `EQUITY` | Realty | `MAXESTATES` | Standard 12-char ISIN |
| 542 | 1956 | `INE497B01018` | Seamec Limited | `EQUITY` | Transport Services | `SEAMECLTD` | Standard 12-char ISIN |
| 543 | 1958 | `INE753U01022` | Divgi Torqtransfer Systems Limited | `EQUITY` | Auto Components | `DIVGIITTS` | Standard 12-char ISIN |
| 544 | 1959 | `INE321T01012` | Doms Industries Limited | `EQUITY` | Household Products | `DOMS` | Standard 12-char ISIN |
| 545 | 1960 | `INE04I401011` | KPIT Technologies Limited | `EQUITY` | IT - Software | `KPITTECH` | Standard 12-char ISIN |
| 546 | 1961 | `INE285A01027` | Elgi Equipments Limited | `EQUITY` | Industrial Products | `ELGIEQUIP` | Standard 12-char ISIN |
| 547 | 1962 | `INE791I01019` | Brigade Enterprises Limited | `EQUITY` | Realty | `BRIGADE` | Standard 12-char ISIN |
| 548 | 1963 | `INE171Z01026` | Bharat Dynamics Limited | `EQUITY` | Aerospace & Defense | `BDL` | Standard 12-char ISIN |
| 549 | 1964 | `INE449A01011` | Automotive Axles Limited | `EQUITY` | Auto Components | `AUTOAXLES` | Standard 12-char ISIN |
| 550 | 1965 | `INE094J01016` | UTI Asset Management Company Limited | `EQUITY` | Capital Markets | `UTIAMC` | Standard 12-char ISIN |
| 551 | 1966 | `INE596I01020` | Computer Age Management Services Limited | `EQUITY` | Capital Markets | `CAMS` | Standard 12-char ISIN |
| 552 | 1967 | `INE12UR01024` | Fujiyama Power Systems Limited | `EQUITY` | Electrical Equipment | `UTLSOLAR` | Standard 12-char ISIN |
| 553 | 1969 | `INE741K01010` | CreditAccess Grameen Limited | `EQUITY` | Finance | `CREDITACC` | Standard 12-char ISIN |
| 554 | 1970 | `INE0JA001018` | Venus Pipes And Tubes Limited | `EQUITY` | Industrial Products | `VENUSPIPES` | Standard 12-char ISIN |
| 555 | 1971 | `INE477A01020` | Can Fin Homes Limited | `EQUITY` | Finance | `CANFINHOME` | Standard 12-char ISIN |
| 556 | 1973 | `INE055S01018` | Cyient Dlm Ltd | `EQUITY` | Aerospace & Defense | `CYIENTDLM` | Standard 12-char ISIN |
| 557 | 1974 | `INE099Z01011` | Mishra Dhatu Nigam Limited | `EQUITY` | Aerospace & Defense | `MIDHANI` | Standard 12-char ISIN |
| 558 | 1975 | `INE218I01013` | Canara Robeco Asset Management Company Ltd | `EQUITY` | Capital Markets | `CRAMC` | Standard 12-char ISIN |
| 559 | 1976 | `INE599M01018` | Just Dial Limited | `EQUITY` | Retailing | `JUSTDIAL` | Standard 12-char ISIN |
| 560 | 1978 | `INE0KQN01018` | Bajel Projects Limited | `EQUITY` | Electrical Equipment | `BAJEL` | Standard 12-char ISIN |
| 561 | 1979 | `INE961O01016` | Rainbow Childrens Medicare Limited | `EQUITY` | Healthcare Services | `RAINBOW` | Standard 12-char ISIN |
| 562 | 1980 | `INE520A01027` | Zensar Technologies Limited | `EQUITY` | IT - Software | `ZENSARTECH` | Standard 12-char ISIN |
| 563 | 1982 | `INE0DK501011` | Piramal Pharma Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `PPLPHARMA` | Standard 12-char ISIN |
| 564 | 1983 | `INE063P01018` | Equitas Small Finance Bank Limited | `EQUITY` | Banks | `EQUITASBNK` | Standard 12-char ISIN |
| 565 | 1984 | `INE926X01010` | H.G. Infra Engineering Limited | `EQUITY` | Construction | `HGINFRA` | Standard 12-char ISIN |
| 566 | 1987 | `INE193E01025` | Bajaj Electricals Limited | `EQUITY` | Consumer Durables | `BAJAJELEC` | Standard 12-char ISIN |
| 567 | 1988 | `INE152M01016` | Triveni Turbine Limited | `EQUITY` | Electrical Equipment | `TRITURBINE` | Standard 12-char ISIN |
| 568 | 1989 | `INE0N2P01017` | Rishabh Instruments Ltd | `EQUITY` | Electrical Equipment | `RISHABH` | Standard 12-char ISIN |
| 569 | 1990 | `INE161A01038` | NIIT Limited | `EQUITY` | Other Consumer Services | `NIITLTD` | Standard 12-char ISIN |
| 570 | 1991 | `INE066P01011` | Inox Wind Limited | `EQUITY` | Electrical Equipment | `INOXWIND` | Standard 12-char ISIN |
| 571 | 1992 | `INE13B501022` | Saatvik Green Energy Limited | `EQUITY` | Electrical Equipment | `SAATVIKGL` | Standard 12-char ISIN |
| 572 | 1993 | `INE278Y01022` | Campus Activewear Limited | `EQUITY` | Consumer Durables | `CAMPUS` | Standard 12-char ISIN |
| 573 | 1994 | `INE922K01024` | India Shelter Finance Corporation Limited | `EQUITY` | Finance | `INDIASHLTR` | Standard 12-char ISIN |
| 574 | 1995 | `INE269A01021` | Sonata Software Limited | `EQUITY` | IT - Software | `SONATSOFTW` | Standard 12-char ISIN |
| 575 | 1996 | `INE836A01035` | Birlasoft Limited | `EQUITY` | IT - Software | `BSOFT` | Standard 12-char ISIN |
| 576 | 2000 | `INE884B01025` | Kirloskar Ferrous Industries Limited | `EQUITY` | Ferrous Metals | `KIRLFER` | Standard 12-char ISIN |
| 577 | 2001 | `INE633B01018` | Polyplex Corporation Limited | `EQUITY` | Industrial Products | `POLYPLEX` | Standard 12-char ISIN |
| 578 | 2002 | `INE0CAZ01013` | Urban Company Ltd. | `EQUITY` | Retailing | `URBANCO` | Standard 12-char ISIN |
| 579 | 2003 | `INE0FOO01011` | Shiprocket Limited | `EQUITY` | Transport Services | `SHIPROCKET` | Standard 12-char ISIN |
| 580 | 2004 | `INE128X01021` | Archean Chemical Industries Limited | `EQUITY` | Chemicals & Petrochemicals | `ACI` | Standard 12-char ISIN |
| 581 | 2005 | `INE045J01034` | Fineotex Chemical Limited | `EQUITY` | Chemicals & Petrochemicals | `FCL` | Standard 12-char ISIN |
| 582 | 2007 | `INE287B01021` | Subros Ltd | `EQUITY` | Industrial Products | `SUBROS` | Standard 12-char ISIN |
| 583 | 2008 | `INE873D01024` | Indoco Remedies Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `INDOCO` | Standard 12-char ISIN |
| 584 | 2010 | `INE0JPD01013` | Sanathan Textiles Limited | `EQUITY` | Textiles & Apparels | `SANATHAN` | Standard 12-char ISIN |
| 585 | 2012 | `INE004A01022` | Protean eGov Technologies Limited | `EQUITY` | IT - Services | `PROTEAN` | Standard 12-char ISIN |
| 586 | 2013 | `INE786A01032` | JK Lakshmi Cement Limited | `EQUITY` | Cement & Cement Products | `JKLAKSHMI` | Standard 12-char ISIN |
| 587 | 2014 | `INE637C01025` | Pokarna Limited | `EQUITY` | Consumer Durables | `POKARNA` | Standard 12-char ISIN |
| 588 | 2015 | `INE590T01012` | Karamtara Engineering Limited | `EQUITY` | Electrical Equipment | `KARAMTARA` | Standard 12-char ISIN |
| 589 | 2016 | `INE17IR01028` | Laser Power And Infra Limited | `EQUITY` | Industrial Products | `LASERPOWER` | Standard 12-char ISIN |
| 590 | 2017 | `INE16W401027` | Augmont Enterprises Limited | `EQUITY` | Non - Ferrous Metals | `AUGMONT` | Standard 12-char ISIN |
| 591 | 2018 | `INE0BJS01011` | Go Fashion (India) Limited | `EQUITY` | Retailing | `GOCOLORS` | Standard 12-char ISIN |
| 592 | 2019 | `INE195J01029` | PNC Infratech Limited | `EQUITY` | Construction | `PNCINFRA` | Standard 12-char ISIN |
| 593 | 2020 | `INE563J01010` | Astec LifeSciences Limited | `EQUITY` | Fertilizers & Agrochemicals | `ASTEC` | Standard 12-char ISIN |
| 594 | 2021 | `INE01A001028` | Stanley Lifestyles Limited | `EQUITY` | Consumer Durables | `STANLEY` | Standard 12-char ISIN |
| 595 | 2022 | `INE1KZI01025` | Tempsens Instruments (India) Limited | `EQUITY` | Industrial Manufacturing | `TEMPSENS` | Standard 12-char ISIN |
| 596 | 2023 | `INE00Q601028` | Studds Accessories Ltd | `EQUITY` | Auto Components | `STUDDS` | Standard 12-char ISIN |
| 597 | 2024 | `INE0QJW01029` | Lohia Corp Limited | `EQUITY` | Industrial Manufacturing | `LCL` | Standard 12-char ISIN |
| 598 | 2025 | `INE00WV01027` | CMR Green Technologies Limited | `EQUITY` | Industrial Products | `CMRGREEN` | Standard 12-char ISIN |
| 599 | 2026 | `INE02ID01020` | Raymond Lifestyle Limited | `EQUITY` | Textiles & Apparels | `RAYMONDLSL` | Standard 12-char ISIN |
| 600 | 2027 | `INE0ISX01025` | Kusumgar Limited | `EQUITY` | Textiles & Apparels | `KUSUMGAR` | Standard 12-char ISIN |
| 601 | 2028 | `INE256D01014` | Genus Prime Infra Limited | `EQUITY` | Chemicals & Petrochemicals | — | Standard 12-char ISIN |
| 602 | 2052 | `INE123W01016` | SBI Life Insurance Company Limited | `EQUITY` | Insurance | `SBILIFE` | Standard 12-char ISIN |
| 603 | 2058 | `INE117A01022` | ABB India Limited | `EQUITY` | Electrical Equipment | `ABB` | Standard 12-char ISIN |
| 604 | 2079 | `INE1NPP01017` | Siemens Energy India Limited | `EQUITY` | Electrical Equipment | `ENRIN` | Standard 12-char ISIN |
| 605 | 2083 | `INE322A01010` | Gillette India Limited | `EQUITY` | Personal Products | `GILLETTE` | Standard 12-char ISIN |
| 606 | 2084 | `INE230A01023` | EIH Limited | `EQUITY` | Leisure Services | `EIHOTEL` | Standard 12-char ISIN |
| 607 | 2113 | `INE717A01029` | Kennametal India Limited | `EQUITY` | Industrial Manufacturing | `KENNAMET` | Standard 12-char ISIN |
| 608 | 2141 | `INE043W01024` | VIJAYA DIAGNOSTIC CENTRE LIMITED | `EQUITY` | Healthcare Services | `VIJAYA` | Standard 12-char ISIN |
| 609 | 2150 | `INE995S01015` | Niva Bupa Health Insurance Company Limited | `EQUITY` | Insurance | `NIVABUPA` | Standard 12-char ISIN |
| 610 | 2162 | `INE531A01024` | Kansai Nerolac Paints Limited | `EQUITY` | Consumer Durables | `KANSAINER` | Standard 12-char ISIN |
| 611 | 2166 | `INE168P01015` | Emcure Pharmaceuticals Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `EMCURE` | Standard 12-char ISIN |
| 612 | 2169 | `INE133A01011` | JSW Dulux Limited | `EQUITY` | Consumer Durables | — | Standard 12-char ISIN |
| 613 | 2171 | `INE839M01018` | Schneider Electric Infrastructure Limited | `EQUITY` | Electrical Equipment | `SCHNEIDER` | Standard 12-char ISIN |
| 614 | 2190 | `INE766P01016` | Mahindra Logistics Limited | `EQUITY` | Transport Services | `MAHLOG` | Standard 12-char ISIN |
| 615 | 2191 | `INE07Y701011` | Hitachi Energy India Limited | `EQUITY` | Electrical Equipment | `POWERINDIA` | Standard 12-char ISIN |
| 616 | 2193 | `INE366I01010` | VRL Logistics Limited | `EQUITY` | Transport Services | `VRLLOG` | Standard 12-char ISIN |
| 617 | 2195 | `INE498B01024` | Shoppers Stop Limited | `EQUITY` | Retailing | `SHOPERSTOP` | Standard 12-char ISIN |
| 618 | 2196 | `INE804L01022` | MedPlus Health Services Limited | `EQUITY` | Retailing | `MEDPLUS` | Standard 12-char ISIN |
| 619 | 2208 | `INE985S01024` | TeamLease Services Limited | `EQUITY` | Commercial Services & Supplies | `TEAMLEASE` | Standard 12-char ISIN |
| 620 | 2210 | `INE586V01016` | TCI Express Limited | `EQUITY` | Transport Services | `TCIEXP` | Standard 12-char ISIN |
| 621 | 2214 | `INE108V01019` | Awfis Space Solutions Limited | `EQUITY` | Commercial Services & Supplies | `AWFIS` | Standard 12-char ISIN |
| 622 | 2217 | `INE647O01011` | Aditya Birla Fashion and Retail Limited | `EQUITY` | Retailing | `ABFRL` | Standard 12-char ISIN |
| 623 | 2262 | `INE721A01047` | Shriram Finance Limited | `EQUITY` | Finance | `SHRIRAMFIN` | Standard 12-char ISIN |
| 624 | 2295 | `INE2KCE01013` | Kwality Wall’s (India) Limited | `EQUITY` | Food Products | `KWIL` | Standard 12-char ISIN |
| 625 | 2296 | `INTREP011026` | TREPS 01-OCT-2026 | `CASH_EQUIVALENT` | Cash & Equivalents | — | Standard 12-char ISIN |
| 626 | 2300 | `INE00FF01025` | Acutaas Chemicals Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `ACUTAAS` | Standard 12-char ISIN |
| 627 | 2303 | `INE211B01039` | The Phoenix Mills Limited | `EQUITY` | Realty | `PHOENIXLTD` | Standard 12-char ISIN |
| 628 | 2396 | `INE877V01027` | Suraksha Diagnostic Limited | `EQUITY` | Healthcare Services | `SURAKSHA` | Standard 12-char ISIN |
| 629 | 2400 | `INE09XN01023` | Akums Drugs and Pharmaceuticals Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `AKUMS` | Standard 12-char ISIN |
| 630 | 2406 | `INE869T01028` | Molbio Diagnostics Limited | `EQUITY` | Healthcare Equipment & Supplies | `MOLBIO` | Standard 12-char ISIN |
| 631 | 2409 | `INE338H01029` | Concord Biotech Limited | `EQUITY` | Pharmaceuticals & Biotechnology | `CONCORDBIO` | Standard 12-char ISIN |
| 632 | 2527 | `INE318A01026` | Pidilite Industries Limited | `EQUITY` | Chemicals & Petrochemicals | `PIDILITIND` | Standard 12-char ISIN |
| 633 | 2792 | `INE239A01024` | Nestle India Limited | `EQUITY` | Food Products | `NESTLEIND` | Standard 12-char ISIN |
| 634 | 2801 | `INE670K01029` | Lodha Developers Limited | `EQUITY` | Realty | `LODHA` | Standard 12-char ISIN |
| 635 | 2806 | `INE0DYJ01015` | SYRMA SGS TECHNOLOGY LIMITED | `EQUITY` | Industrial Manufacturing | `SYRMA` | Standard 12-char ISIN |
| 636 | 2809 | `INE208C01025` | AEGIS LOGISTICS LTD | `EQUITY` | Gas | `AEGISLOG` | Standard 12-char ISIN |
| 637 | 2810 | `INE819V01029` | Aditya Infotech Limited | `EQUITY` | Industrial Manufacturing | `CPPLUS` | Standard 12-char ISIN |
| 638 | 2814 | `INE1C6T01020` | Emmvee Photovoltaic Power Limited | `EQUITY` | Electrical Equipment | `EMMVEE` | Standard 12-char ISIN |
| 639 | 2815 | `INE794A01010` | Neuland Laboratories Ltd | `EQUITY` | Pharmaceuticals & Biotechnology | `NEULANDLAB` | Standard 12-char ISIN |
| 640 | 2825 | `INE364U01010` | Adani Green Energy Limited | `EQUITY` | Power | `ADANIGREEN` | Standard 12-char ISIN |
| 641 | 2826 | `INE267A01025` | Hindustan Zinc Limited | `EQUITY` | Non - Ferrous Metals | `HINDZINC` | Standard 12-char ISIN |
| 642 | 2832 | `INE0YD401026` | Jain Resource Recycling Limited | `EQUITY` | Diversified Metals | `JAINREC` | Standard 12-char ISIN |
| 643 | 2833 | `INE040H01021` | Suzlon Energy Limited | `EQUITY` | Electrical Equipment | `SUZLON` | Standard 12-char ISIN |
| 644 | 2840 | `INE0NT901020` | Netweb Technologies India Limited | `EQUITY` | IT - Services | `NETWEB` | Standard 12-char ISIN |
