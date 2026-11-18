const fs = require('fs');
const path = require('path');
const d = require('./task24ab_verified_amc_matrix.json');

let mdTable = '| # | AMC Name | AMC Code | Total | PV | ODA | SIU | DU | MRR | HDO | OTH |\n';
mdTable += '|:--:|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|\n';

d.amcRows.forEach((r, idx) => {
  mdTable += `| **${idx + 1}** | ${r.name} | \`${r.code}\` | **${r.total.toLocaleString()}** | ${r.PORTFOLIO_VERIFIED.toLocaleString()} | ${r.OFFICIAL_DISCLOSURE_AVAILABLE.toLocaleString()} | ${r.SCHEME_IDENTITY_UNRESOLVED.toLocaleString()} | ${r.DISCLOSURE_UNAVAILABLE.toLocaleString()} | ${r.MANUAL_REVIEW_REQUIRED.toLocaleString()} | ${r.HISTORICAL_DISCLOSURE_ONLY.toLocaleString()} | ${r.OTHER_UNVERIFIED.toLocaleString()} |\n`;
});

mdTable += `| **TOTAL** | **ALL 56 REGISTERED AMCS** | — | **${d.totalSchemes.toLocaleString()}** | **${d.colSums.PORTFOLIO_VERIFIED.toLocaleString()}** | **${d.colSums.OFFICIAL_DISCLOSURE_AVAILABLE.toLocaleString()}** | **${d.colSums.SCHEME_IDENTITY_UNRESOLVED.toLocaleString()}** | **${d.colSums.DISCLOSURE_UNAVAILABLE.toLocaleString()}** | **${d.colSums.MANUAL_REVIEW_REQUIRED.toLocaleString()}** | **${d.colSums.HISTORICAL_DISCLOSURE_ONLY.toLocaleString()}** | **${d.colSums.OTHER_UNVERIFIED.toLocaleString()}** |\n`;

fs.writeFileSync(path.resolve(__dirname, 'amc_56_table.md'), mdTable, 'utf8');
console.log('Successfully generated scratch/amc_56_table.md');
