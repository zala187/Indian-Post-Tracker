const fs = require('fs');
const path = require('path');
const xlsx = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

const filePath = path.resolve(__dirname, '../ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const wsBaf = wb.Sheets['BAF'];
const rows = xlsx.utils.sheet_to_json(wsBaf, { header: 1 });

const totalNavRow = rows[267];
const totalNavMktVal = totalNavRow[6];
const totalNavPct = totalNavRow[7];

console.log('Total Net Assets Row 267:');
console.log('  Market Value (Rs. Lakhs):', totalNavMktVal);
console.log('  % to NAV:', totalNavPct);

// Let's inspect the sections:
// Section 1: Equities (Listed + CCD)
const listedEquitiesMkt = rows[11][6];
const listedEquitiesPct = rows[11][7];
const ccdMkt = rows[115][6];
const ccdPct = rows[115][7];
const totalEquitySectionMkt = rows[4][6];
const totalEquitySectionPct = rows[4][7];

// REITs & InvITs
const reitsMkt = rows[5][6];
const reitsPct = rows[5][7];
const invitsMkt = rows[253][6];
const invitsPct = rows[253][7];

// Debt Instruments
const totalDebtSectionMkt = rows[120][6];
const totalDebtSectionPct = rows[120][7];
const listedDebtMkt = rows[122][6];
const listedDebtPct = rows[122][7];
const gsecsMkt = rows[124][6];
const gsecsPct = rows[124][7];
const ncdsMkt = rows[166][6];
const ncdsPct = rows[166][7];
const ptcsMkt = rows[218][6];
const ptcsPct = rows[218][7];

// Money Market
const totalMoneyMkt = rows[230][6];
const totalMoneyPct = rows[230][7];
const cdsMkt = rows[232][6];
const cdsPct = rows[232][7];
const tbillsMkt = rows[239][6];
const tbillsPct = rows[239][7];

// Cash / Other Current Assets
const repoMkt = rows[251][6];
const repoPct = rows[251][7];
const trepsMkt = rows[261][6];
const trepsPct = rows[261][7];
const cashMarginMkt = rows[264][6];
const cashMarginPct = rows[264][7];
const ncaMkt = rows[266][6];
const ncaPct = rows[266][7];

console.log('\n--- OFFICIAL SECTION HEADERS & BREAKDOWN ---');
console.log(`1. Listed Equities (Row 11): ${listedEquitiesMkt.toFixed(2)} Lakhs | ${(listedEquitiesPct*100).toFixed(4)}%`);
console.log(`   CCD (Row 115): ${ccdMkt.toFixed(2)} Lakhs | ${(ccdPct*100).toFixed(4)}%`);
console.log(`   Total Equity (ex-REIT): ${(listedEquitiesMkt + ccdMkt).toFixed(2)} Lakhs | ${((listedEquitiesPct + ccdPct)*100).toFixed(4)}%`);
console.log(`   [Workbook Row 4 (includes REITs)]: ${totalEquitySectionMkt.toFixed(2)} Lakhs | ${(totalEquitySectionPct*100).toFixed(4)}%`);

console.log(`\n2. REITs & InvITs:`);
console.log(`   REITs (Row 5): ${reitsMkt.toFixed(2)} Lakhs | ${(reitsPct*100).toFixed(4)}%`);
console.log(`   InvITs (Row 253): ${invitsMkt.toFixed(2)} Lakhs | ${(invitsPct*100).toFixed(4)}%`);
console.log(`   Combined REITs + InvITs: ${(reitsMkt + invitsMkt).toFixed(2)} Lakhs | ${((reitsPct + invitsPct)*100).toFixed(4)}%`);

console.log(`\n3. Debt Instruments (Row 120): ${totalDebtSectionMkt.toFixed(2)} Lakhs | ${(totalDebtSectionPct*100).toFixed(4)}%`);
console.log(`   Government Securities (Row 124): ${gsecsMkt.toFixed(2)} Lakhs | ${(gsecsPct*100).toFixed(4)}%`);
console.log(`   NCDs / Corporate Bonds (Row 166): ${ncdsMkt.toFixed(2)} Lakhs | ${(ncdsPct*100).toFixed(4)}%`);
console.log(`   Securitized Debt PTCs (Row 218): ${ptcsMkt.toFixed(2)} Lakhs | ${(ptcsPct*100).toFixed(4)}%`);

console.log(`\n4. Money Market Instruments (Row 230): ${totalMoneyMkt.toFixed(2)} Lakhs | ${(totalMoneyPct*100).toFixed(4)}%`);
console.log(`   Certificate of Deposits (Row 232): ${cdsMkt.toFixed(2)} Lakhs | ${(cdsPct*100).toFixed(4)}%`);
console.log(`   Treasury Bills (Row 239): ${tbillsMkt.toFixed(2)} Lakhs | ${(tbillsPct*100).toFixed(4)}%`);

console.log(`\n5. Cash & Net Current Assets:`);
console.log(`   Reverse Repo (Row 251): ${repoMkt.toFixed(2)} Lakhs | ${(repoPct*100).toFixed(4)}%`);
console.log(`   TREPS (Row 261): ${trepsMkt.toFixed(2)} Lakhs | ${(trepsPct*100).toFixed(4)}%`);
console.log(`   Cash Margin - Derivatives (Row 264): ${cashMarginMkt.toFixed(2)} Lakhs | ${(cashMarginPct*100).toFixed(4)}%`);
console.log(`   Net Current Assets (Row 266): ${ncaMkt.toFixed(2)} Lakhs | ${(ncaPct*100).toFixed(4)}%`);
const totalCashMkt = repoMkt + trepsMkt + cashMarginMkt + ncaMkt;
const totalCashPct = repoPct + trepsPct + cashMarginPct + ncaPct;
console.log(`   Combined Cash & NCA: ${totalCashMkt.toFixed(2)} Lakhs | ${(totalCashPct*100).toFixed(4)}%`);

console.log(`\n--- RECONCILIATION OF REPORTED VS ACTUAL ---`);
console.log(`Reported Equity: 71.01% vs Actual Listed: ${(listedEquitiesPct*100).toFixed(2)}% | Actual Total Equity (with CCD): ${((listedEquitiesPct + ccdPct)*100).toFixed(2)}%`);
console.log(`Reported REITs/InvITs: 3.98% vs Actual Combined: ${((reitsPct + invitsPct)*100).toFixed(2)}% (REITs: ${(reitsPct*100).toFixed(2)}% + InvITs: ${(invitsPct*100).toFixed(2)}%)`);
console.log(`Reported Sovereign Debt: 11.57% vs Actual G-Secs (Row 124): ${(gsecsPct*100).toFixed(2)}% + T-Bills (Row 239): ${(tbillsPct*100).toFixed(2)}% -> ${( (gsecsPct + tbillsPct)*100 ).toFixed(2)}% ?? Wait, let's check!`);
console.log(`Reported Corporate Bonds: 5.92% vs Actual NCDs (Row 166): ${(ncdsPct*100).toFixed(2)}%`);
console.log(`Reported Debt Summary: 20.34% vs Detailed Debt: 19.94% (Diff: 0.40%)`);
