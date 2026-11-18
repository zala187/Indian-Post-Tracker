const fs = require('fs');
const list = require('./task3-all-644-securities.json');

console.log('Total records:', list.length);

// Generate section content
let md = `\n\n---\n\n## 6. Count Discrepancy Resolution & Audit of All 644 Securities (644 = 636 + 8)\n\n`;
md += `### 6.1 The Discrepancy Identified & Solved\n\n`;
md += `In the earlier summary verdict, the text stated:\n`;
md += `> "636 securities with official, verified ISINs (495 equities, 139 debt instruments, 1 mutual fund unit)"\n\n`;
md += `which summed to 635 records (missing 1 record). Direct inspection of all database records in \`mf_tracker_v2\` reveals the exact missing record:\n\n`;
md += `**The Missing Record**: **Security ID \`2296\` — \`INTREP011026\` (\`TREPS 01-OCT-2026\`)**\n`;
md += `- **Asset Type**: \`CASH_EQUIVALENT\`\n`;
md += `- **Disclosed ISIN**: \`INTREP011026\` (12-character format: country prefix \`IN\` + instrument descriptor \`TREP011026\`)\n`;
md += `- **Disclosed Name**: \`TREPS 01-OCT-2026\`\n`;
md += `- **Holding Fund**: Groww Large Cap Fund (Scheme Code \`119133\`)\n`;
md += `- **Source Disclosure**: Official Groww Monthly Portfolio (\`78_groww_monthly_portfolio_2024_09.xlsx\`, Sheet \`IB01\`, Row 71)\n`;
md += `- **Disclosed Holding**: 11,980 units, Market Value ₹11.98 Cr (₹11,98,00,000 INR), 9.03% of Fund NAV\n`;
md += `- **Why it has an ISIN-like string**: Groww AMC explicitly entered \`INTREP011026\` in the statutory ISIN column for its Triparty Repo holdings. Because this string matches the standard 12-character alphanumeric format (\`^[A-Z]{2}[A-Z0-9]{9}[0-9]$\`), the database parser recorded it under \`isin = 'INTREP011026'\` rather than assigning an internal \`SYN-\` prefix.\n\n`;

md += `### 6.2 The Exact Reconciled Asset-Type Breakdown\n\n`;
md += `\`\`\`\n`;
md += `+----------------------------------------------------------------------------------------------------------------+\n`;
md += `|                                    EXACT MATHEMATICAL RECONCILIATION                                           |\n`;
md += `+-------------------+-----------------------------+-------------------------------+------------------------------+\n`;
md += `| Asset Type        | Standard 12-Char ISINs (636)| Synthetic/Non-Standard (8)    | Total Database Securities(644|\n`;
md += `+-------------------+-----------------------------+-------------------------------+------------------------------+\n`;
md += `| EQUITY            | 495                         | 0                             | 495                          |\n`;
md += `| DEBT              | 139                         | 0                             | 139                          |\n`;
md += `| MUTUAL_FUND_UNIT  | 1 (INF879O01068)            | 0                             | 1                            |\n`;
md += `| CASH_EQUIVALENT   | 1 (INTREP011026)            | 8 (SYN-*)                     | 9                            |\n`;
md += `+-------------------+-----------------------------+-------------------------------+------------------------------+\n`;
md += `| TOTAL             | 636                         | 8                             | 644                          |\n`;
md += `+-------------------+-----------------------------+-------------------------------+------------------------------+\n`;
md += `\`\`\`\n\n`;

md += `### 6.3 Reconciling the 8 Non-Standard Records\n\n`;
md += `All 8 non-standard records are classified under asset type \`CASH_EQUIVALENT\`:\n`;
md += `1. **ID 477** — \`SYN-TRP011026\` (\`TRP_011026\`): Overnight CCIL Repo (PPFAS)\n`;
md += `2. **ID 24** — \`SYN-TREPS-MKT\` (\`TREPS\`): Triparty Repo (SBI & HDFC)\n`;
md += `3. **ID 26** — \`SYN-RBI-REV-REPO\` (\`Triparty Repo\`): Reverse Repo (Nippon India)\n`;
md += `4. **ID 1222** — \`SYN-REP5300926\` (\`REP5_300926\`): 5-day CCIL Repo (PPFAS)\n`;
md += `5. **ID 1223** — \`SYN-REP4300926\` (\`REP4_300926\`): 4-day CCIL Repo (PPFAS)\n`;
md += `6. **ID 270** — \`SYN-MARGINAMOUNT\` (\`Margin amount for Derivative positions\`): Exchange margin cash (SBI)\n`;
md += `7. **ID 375** — \`SYN-CASHMARGINCC\` (\`Cash Margin - CCIL\`): CCIL clearing cash (Nippon India)\n`;
md += `8. **ID 25** — \`SYN-NET-RECEIVABLES\` (\`Net Receivable/Payable\`): Statutory accounting net balancing item\n\n`;
md += `*(7 are genuine source-derived money market liquidity deployments; 1 is an accounting balancing item).*\n\n`;

md += `### 6.4 Complete Inventory of All 644 Securities in the 15 Verified Schemes\n\n`;
md += `| # | DB ID | ISIN | Security Name | Asset Type | Sector | Ticker | ISIN Category |\n`;
md += `|---|---|---|---|---|---|---|---|\n`;

list.forEach((s, idx) => {
  const isinCat = s.isValidIsin ? 'Standard 12-char ISIN' : 'Synthetic Non-standard';
  const tickerStr = s.ticker ? `\`${s.ticker}\`` : '—';
  const sectorStr = s.sector ? s.sector.replace(/\|/g, '/') : '—';
  const nameStr = s.name.replace(/\|/g, '/');
  md += `| ${idx + 1} | ${s.id} | \`${s.isin}\` | ${nameStr} | \`${s.assetType}\` | ${sectorStr} | ${tickerStr} | ${isinCat} |\n`;
});

fs.writeFileSync('backend/scripts/task3-reconciliation-section.md', md);
console.log('Generated task3-reconciliation-section.md, length:', md.length);
