const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const prisma = new PrismaClient();

async function checkWeights() {
  console.log('======================================================================');
  console.log('        SECTION 4: FINANCIAL DATA VALIDATION & ZEN50 INVESTIGATION    ');
  console.log('======================================================================\n');

  // 1. Min and Max sum of weights for newly verified schemes
  const weightSums = await prisma.$queryRaw`
    SELECT 
      mf.id,
      mf.scheme_code,
      mf.scheme_name,
      a.code as amc_code,
      ROUND(SUM(fh.percentage_of_nav)::numeric, 4) as total_weight,
      COUNT(fh.id) as holdings_count
    FROM mutual_funds mf
    JOIN amcs a ON a.id = mf.amc_id
    JOIN fund_holdings fh ON fh.mutual_fund_id = mf.id
    WHERE a.code IN ('dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf')
    GROUP BY mf.id, mf.scheme_code, mf.scheme_name, a.code
    ORDER BY total_weight ASC;
  `;
  
  console.log('Total newly verified schemes checked:', weightSums.length);
  console.log('Lowest weight sum:', weightSums[0]);
  console.log('Highest weight sum:', weightSums[weightSums.length - 1]);
  
  const outsideTolerance = weightSums.filter(w => Number(w.total_weight) < 99.0 || Number(w.total_weight) > 101.5);
  console.log('Schemes outside 99.0% - 101.5% tolerance:', outsideTolerance.length);

  // Distribution of weight sums
  console.log('\nWeight sum distribution:');
  const exact100 = weightSums.filter(w => Number(w.total_weight) === 100.0).length;
  const gt99lt100 = weightSums.filter(w => Number(w.total_weight) >= 99.0 && Number(w.total_weight) < 100.0).length;
  const gt100le1015 = weightSums.filter(w => Number(w.total_weight) > 100.0 && Number(w.total_weight) <= 101.5).length;
  console.log(`  Exactly 100.00%: ${exact100}`);
  console.log(`  99.00% - 99.99%: ${gt99lt100}`);
  console.log(`  100.01% - 101.50%: ${gt100le1015}`);

  // 2. Investigate Zerodha scheme 153905 (ZEN50)
  const zen50Fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '153905' },
    include: {
      holdings: true,
      syncLogs: { orderBy: { startedAt: 'desc' }, take: 2 }
    }
  });
  console.log('\n--- ZEN50 (153905) DATABASE STATUS ---');
  console.log('Scheme Code:     ', zen50Fund ? zen50Fund.schemeCode : 'NOT FOUND');
  console.log('Scheme Name:     ', zen50Fund ? zen50Fund.schemeName : 'NOT FOUND');
  console.log('Portfolio Status:', zen50Fund ? zen50Fund.portfolioStatus : 'NOT FOUND');
  console.log('Holdings in DB:  ', zen50Fund ? zen50Fund.holdings.length : 'NOT FOUND');
  console.log('Sync Logs:       ', JSON.stringify(zen50Fund ? zen50Fund.syncLogs : [], null, 2));

  // 3. Inspect the actual Excel file for ZEN50
  const zen50FilePath = path.resolve('backend/data/verified-disclosures/49_zerodha_nifty50etf_2026_10.xlsx');
  console.log('\n--- ZEN50 (49_zerodha_nifty50etf_2026_10.xlsx) EXCEL INSPECTION ---');
  const wb = xlsx.readFile(zen50FilePath);
  console.log('Sheets in workbook:', wb.SheetNames);
  const ws = wb.Sheets['ZEN50'];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  console.log(`Total rows in ZEN50 sheet: ${rows.length}`);
  
  // Find where holdings start and calculate weight sum
  let sumWeight = 0;
  let holdingCount = 0;
  let weightColIdx = -1;
  let isinColIdx = -1;

  for (let r = 0; r < Math.min(rows.length, 15); r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const val = String(row[c]).toLowerCase();
      if (val.includes('isin')) isinColIdx = c;
      if (val.includes('% to') || val.includes('percentage') || val.includes('weight') || val.includes('% of nav') || val.includes('% to aum')) {
        weightColIdx = c;
      }
    }
    if (isinColIdx !== -1 && weightColIdx !== -1) {
      console.log(`Header found at row ${r}: ISIN col ${isinColIdx}, Weight col ${weightColIdx}`);
      break;
    }
  }

  // Calculate sum of weights directly from Excel rows
  const sampleHoldings = [];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const isin = String(row[isinColIdx] || '').trim();
    if (/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isin)) {
      const rawWeight = parseFloat(row[weightColIdx]);
      if (!isNaN(rawWeight)) {
        const weightVal = rawWeight <= 1.0 ? rawWeight * 100 : rawWeight;
        sumWeight += weightVal;
        holdingCount++;
        if (holdingCount <= 3 || holdingCount === 50) {
          sampleHoldings.push({ rowIdx: r, name: row[1], isin, rawWeight, computedPct: weightVal });
        }
      }
    }
  }
  console.log(`Excel ISIN Holding Count: ${holdingCount}`);
  console.log(`Excel Computed Sum of Weights: ${sumWeight.toFixed(4)}%`);
  console.log('Sample rows from Excel:', sampleHoldings);

  // Check if there are non-equity / cash rows in Excel
  console.log('\nChecking all rows in ZEN50 for cash or other items:');
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const rowStr = row.join(' ');
    if (/cash|treps|net current|reverse repo|repo|total/i.test(rowStr)) {
      console.log(`Row ${r}: ${JSON.stringify(row.filter(c => c !== ''))}`);
    }
  }
}

checkWeights().catch(console.error).finally(() => prisma.$disconnect());
