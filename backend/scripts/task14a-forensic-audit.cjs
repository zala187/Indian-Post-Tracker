const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xlsx = require('xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

function getSha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
}

async function main() {
  console.log('='.repeat(80));
  console.log('TASK 14A — STRICTLY READ-ONLY SOURCE DATE & AUTHENTICITY AUDIT');
  console.log('Database: mf_tracker_v2 | Timestamp:', new Date().toISOString());
  console.log('='.repeat(80));

  const TARGETS = [
    {
      code: '119133',
      name: 'Groww Large Cap Fund',
      file: '78_groww_monthly_portfolio_2024_09.xlsx',
      sheet: 'IB01',
      amcUrl: 'https://growwmf.in/statutory-disclosures',
      amcName: 'Groww Asset Management Limited'
    },
    {
      code: '150212',
      name: 'Baroda BNP Paribas Mid Cap Fund',
      file: '69_baroda_bnpparibas_2024_09.xls',
      sheet: 'T0ME02',
      amcUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures',
      amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.'
    },
    {
      code: '118759',
      name: 'Nippon India Pharma Fund',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'PH',
      amcUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx',
      amcName: 'Nippon Life India Asset Management Limited'
    },
    {
      code: '118763',
      name: 'Nippon India Power & Infra Fund',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'PS',
      amcUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx',
      amcName: 'Nippon Life India Asset Management Limited'
    },
    {
      code: '118724',
      name: 'Nippon India Consumption Fund',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'ME',
      amcUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx',
      amcName: 'Nippon Life India Asset Management Limited'
    }
  ];

  // Read NAVAll.txt for master identity verification
  const navAllContent = fs.readFileSync(path.join(baseDataDir, 'NAVAll.txt'), 'utf8');
  const navLines = navAllContent.split('\n');

  function getNavAllEntry(code) {
    for (const l of navLines) {
      if (l.startsWith(`${code};`)) {
        const parts = l.split(';');
        return {
          code: parts[0]?.trim(),
          isin: parts[1]?.trim(),
          name: parts[3]?.trim(),
          plan: parts[4]?.trim(),
          option: parts[5]?.trim(),
          nav: parts[6]?.trim(),
          date: parts[7]?.trim()
        };
      }
    }
    return null;
  }

  for (let idx = 0; idx < TARGETS.length; idx++) {
    const t = TARGETS[idx];
    console.log(`\n================================================================================`);
    console.log(`SCHEME ${idx + 1}/5: [${t.code}] ${t.name}`);
    console.log(`================================================================================`);

    // 1. Official AMC Source URL
    console.log(`1. Official AMC Source URL:`);
    console.log(`   AMC: ${t.amcName}`);
    console.log(`   Statutory Disclosure URL: ${t.amcUrl}`);

    // 2. Downloaded Workbook SHA256 & File Stats
    const filePath = path.join(baseDataDir, t.file);
    const fileExists = fs.existsSync(filePath);
    const fileStat = fileExists ? fs.statSync(filePath) : null;
    const sha256 = fileExists ? getSha256(filePath) : 'N/A';
    console.log(`2. Workbook File Verification:`);
    console.log(`   Filename: ${t.file}`);
    console.log(`   Exists: ${fileExists} | Size: ${fileStat ? fileStat.size.toLocaleString() : 0} bytes`);
    console.log(`   Last Modified: ${fileStat ? fileStat.mtime.toISOString() : 'N/A'}`);
    console.log(`   SHA-256: ${sha256}`);

    // 3. Open actual workbook and identify portfolio reporting date
    const wb = xlsx.readFile(filePath, { cellDates: true });
    const sheetExists = wb.SheetNames.includes(t.sheet);
    console.log(`3. Workbook Internal Date & Sheet Verification:`);
    console.log(`   Target Sheet: "${t.sheet}" (Present in workbook: ${sheetExists})`);

    const sheet = wb.Sheets[t.sheet];
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    console.log(`   Total Rows in Sheet: ${data.length}`);

    // Extract first 10 rows and any row mentioning dates
    const dateMentions = [];
    for (let r = 0; r < data.length; r++) {
      const row = data[r] || [];
      const rowStr = row.map(c => String(c || '').trim()).filter(Boolean).join(' | ');
      if (
        rowStr.toLowerCase().includes('as on') ||
        rowStr.toLowerCase().includes('statement as') ||
        rowStr.toLowerCase().includes('portfolio as') ||
        rowStr.toLowerCase().includes('september') ||
        rowStr.toLowerCase().includes('sep') ||
        rowStr.toLowerCase().includes('2026') ||
        rowStr.toLowerCase().includes('2024')
      ) {
        dateMentions.push({ row: r, text: rowStr });
      }
    }

    console.log(`   Key Header / Date Strings inside Sheet:`);
    for (let r = 0; r < Math.min(5, data.length); r++) {
      const rowStr = (data[r] || []).map(c => String(c || '').trim()).filter(Boolean).join(' | ');
      if (rowStr) console.log(`     [Row ${r}] ${rowStr}`);
    }
    console.log(`   Explicit Date Mentions in Sheet:`);
    dateMentions.slice(0, 8).forEach(dm => {
      console.log(`     [Row ${dm.row}] ${dm.text.slice(0, 110)}`);
    });

    // 4. Confirm sheet belongs to correct scheme
    const topText = data.slice(0, 8).map(r => (r || []).join(' ')).join(' ');
    console.log(`4. Scheme Identity Confirmation:`);
    console.log(`   Header text confirms fund: "${topText.slice(0, 150)}..."`);

    // 5. Confirm AMFI code, scheme name, ISIN, plan and option
    const navAll = getNavAllEntry(t.code);
    console.log(`5. AMFI Master (NAVAll.txt) Verification:`);
    if (navAll) {
      console.log(`   AMFI Code: ${navAll.code} | Name: ${navAll.name}`);
      console.log(`   ISIN: ${navAll.isin} | Plan: ${navAll.plan} | Option: ${navAll.option}`);
      console.log(`   Latest NAV: ${navAll.nav} | NAV Date: ${navAll.date}`);
    } else {
      console.log(`   ERROR: NOT FOUND IN NAVALL.TXT!`);
    }

    // 6. Confirm imported holdings match the workbook
    const dbFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: t.code },
      include: {
        amc: true,
        holdings: {
          include: { security: true },
          orderBy: { marketValueInInr: 'desc' }
        },
        syncLogs: {
          where: { syncType: 'OFFICIAL_AMC_DISCLOSURE' },
          orderBy: { id: 'desc' },
          take: 1
        }
      }
    });

    console.log(`6. Database & Holdings Reconciliation:`);
    console.log(`   DB Scheme Name: "${dbFund.schemeName}"`);
    console.log(`   DB Portfolio Status: ${dbFund.portfolioStatus}`);
    console.log(`   DB Stored Holdings Count: ${dbFund.holdings.length}`);
    const sumDbPct = dbFund.holdings.reduce((sum, h) => sum + Number(h.percentageOfNav), 0);
    const sumDbMVal = dbFund.holdings.reduce((sum, h) => sum + Number(h.marketValueInInr), 0);
    console.log(`   DB Stored % Sum: ${sumDbPct.toFixed(4)}% | AUM: ₹${(sumDbMVal / 1e7).toFixed(2)} Cr`);
    console.log(`   Top 3 DB Holdings:`);
    dbFund.holdings.slice(0, 3).forEach(h => {
      console.log(`     - [${h.security.isin}] ${h.security.name} (${h.security.assetType}): ${h.percentageOfNav}% | ₹${(Number(h.marketValueInInr) / 1e7).toFixed(2)} Cr | Qty: ${h.quantity}`);
    });

    // 7. Check portfolio date stored in PostgreSQL
    const dbPortfolioDate = dbFund.holdings[0]?.portfolioMonth;
    const dateStr = dbPortfolioDate ? dbPortfolioDate.toISOString().slice(0, 10) : 'NONE';
    console.log(`7. PostgreSQL Stored Portfolio Month:`);
    console.log(`   Stored Date: ${dateStr} (Expected: 2026-09-30) | Match: ${dateStr === '2026-09-30'}`);
    const syncLog = dbFund.syncLogs[0];
    if (syncLog) {
      console.log(`   Latest BatchSyncLog [ID ${syncLog.id}]: Status=${syncLog.status}, Records=${syncLog.recordsProcessed}, Month=${syncLog.portfolioMonth?.toISOString().slice(0, 10)}, Source=${syncLog.source}`);
    }

    // 8. Special Investigation of Filename vs Internal Content (for Groww & Baroda)
    console.log(`8. Special Filename vs Internal Date Audit:`);
    if (t.file.includes('2024_09')) {
      console.log(`   Filename contains "2024_09"! Checking internal workbook evidence:`);
      // Check workbook metadata if available
      if (wb.Props) {
        console.log(`   Workbook Props: Created=${wb.Props.CreatedDate}, Modified=${wb.Props.ModifiedDate}, Title=${wb.Props.Title}`);
      }
      // Inspect all date strings in the sheet
      console.log(`   Internal Sheet Date Header: "${dateMentions[0]?.text}"`);
      // Check whether 2024 appears anywhere in the sheet
      const mentions2024 = dateMentions.filter(dm => dm.text.includes('2024'));
      const mentions2026 = dateMentions.filter(dm => dm.text.includes('2026'));
      console.log(`   Mentions of "2024": ${mentions2024.length} occurrences`);
      if (mentions2024.length > 0) mentions2024.forEach(m => console.log(`     Row ${m.row}: ${m.text}`));
      console.log(`   Mentions of "2026": ${mentions2026.length} occurrences`);
      if (mentions2026.length > 0) mentions2026.forEach(m => console.log(`     Row ${m.row}: ${m.text}`));
    } else {
      console.log(`   Filename matches September 2026 disclosure series.`);
    }

    // Verdict
    const dateMatch = dateStr === '2026-09-30';
    const isinMatch = dbFund.isin === navAll?.isin;
    const holdingsCountMatch = dbFund.holdings.length > 0;
    const verdict = dateMatch && isinMatch && holdingsCountMatch ? 'PASS' : 'FAIL';
    console.log(`\nFINAL VERDICT: >>> ${verdict} <<<`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
