const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function auditHoldings() {
  console.log('======================================================================');
  console.log('   TASK 15: FORENSIC AUDIT - SECTION 4: PORTFOLIO HOLDINGS AUDIT      ');
  console.log('======================================================================\n');

  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  console.log(`Total fund_holdings in DB: ${totalHoldings}`);
  console.log(`Total securities in DB:    ${totalSecurities}`);

  // 1. Check Duplicates in fund_holdings
  const duplicates = await prisma.$queryRaw`
    SELECT mutual_fund_id, security_id, portfolio_month, COUNT(*) as cnt
    FROM fund_holdings
    GROUP BY mutual_fund_id, security_id, portfolio_month
    HAVING COUNT(*) > 1
  `;
  console.log(`\n1. DUPLICATE HOLDINGS CHECK:`);
  console.log(`   - Duplicate (mutual_fund_id, security_id, portfolio_month) records: ${duplicates.length}`);

  // 2. Portfolio Weight Recalculation across all 1,536 verified funds
  const weightSummary = await prisma.$queryRaw`
    SELECT 
      mf.id,
      mf.scheme_code,
      mf.scheme_name,
      mf.category,
      SUM(fh.percentage_of_nav) as total_weight,
      COUNT(fh.id) as holdings_count
    FROM mutual_funds mf
    JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
    WHERE mf.portfolio_status = 'PORTFOLIO_VERIFIED'
    GROUP BY mf.id, mf.scheme_code, mf.scheme_name, mf.category
  `;

  console.log(`\n2. WEIGHT RECALCULATION AUDIT (Total Evaluated: ${weightSummary.length} funds):`);
  let normalWeights = 0;
  let deviatingWeights = [];
  let minWeight = 999999;
  let maxWeight = -999999;

  for (const w of weightSummary) {
    const val = parseFloat(w.total_weight);
    if (val < minWeight) minWeight = val;
    if (val > maxWeight) maxWeight = val;

    if (val >= 98.99 && val <= 101.51) {
      normalWeights++;
    } else {
      deviatingWeights.push({
        code: w.scheme_code,
        name: w.scheme_name,
        category: w.category,
        weight: val.toFixed(2),
        holdings: w.holdings_count,
      });
    }
  }

  console.log(`   - Funds with Weight in Statutory Range [99.0% - 101.5%]: ${normalWeights} / ${weightSummary.length} (${((normalWeights/weightSummary.length)*100).toFixed(2)}%)`);
  console.log(`   - Funds with Weight Deviating (< 99.0% or > 101.5%):     ${deviatingWeights.length}`);
  console.log(`   - Min Total Weight: ${minWeight.toFixed(2)}%`);
  console.log(`   - Max Total Weight: ${maxWeight.toFixed(2)}%`);
  if (deviatingWeights.length > 0) {
    console.log('   - Deviating Funds:');
    for (const d of deviatingWeights.slice(0, 10)) {
      console.log(`     * ${d.code}: ${d.name} -> Weight: ${d.weight}% (${d.category})`);
    }
  }

  // 3. Asset Classification Breakdown in Securities
  const assetTypes = await prisma.security.groupBy({
    by: ['assetType'],
    _count: { id: true }
  });
  console.log(`\n3. MASTER SECURITIES ASSET CLASSIFICATION BREAKDOWN:`);
  for (const at of assetTypes) {
    console.log(`   - ${at.assetType.padEnd(20)}: ${at._count.id} securities`);
  }

  // Holdings Breakdown by Security AssetType
  const holdingsByAssetType = await prisma.$queryRaw`
    SELECT s.asset_type, COUNT(fh.id) as holdings_count, SUM(fh.market_value_in_inr) as total_val
    FROM fund_holdings fh
    JOIN securities s ON fh.security_id = s.id
    GROUP BY s.asset_type
  `;
  console.log(`\n   Holdings Distribution by Asset Type:`);
  for (const h of holdingsByAssetType) {
    const valCr = (parseFloat(h.total_val) / 10000000).toFixed(2);
    console.log(`   - ${h.asset_type.padEnd(20)}: ${h.holdings_count.toString().padStart(6)} holdings | Market Value: ₹${valCr} Cr`);
  }

  // 4. ISIN Format Integrity
  const allSecurities = await prisma.security.findMany({ select: { isin: true, name: true, assetType: true } });
  let validIsinCount = 0;
  let syntheticCount = 0;
  let invalidIsinCount = 0;
  const invalidSamples = [];

  for (const s of allSecurities) {
    if (s.isin.startsWith('SYN-')) {
      syntheticCount++;
    } else if (/^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(s.isin)) {
      validIsinCount++;
    } else {
      invalidIsinCount++;
      if (invalidSamples.length < 5) invalidSamples.push(s);
    }
  }

  console.log(`\n4. ISIN FORMAT INTEGRITY AUDIT:`);
  console.log(`   - Standard Statutory ISINs (INE/INF/IN00): ${validIsinCount}`);
  console.log(`   - Synthetic Cash/Margin Identifiers:     ${syntheticCount}`);
  console.log(`   - Non-standard / Invalid ISINs:           ${invalidIsinCount}`);
  if (invalidSamples.length > 0) {
    console.log('   - Sample Non-standard ISINs:', invalidSamples);
  }

  // 5. Specific Securities Verification
  console.log(`\n5. SPECIFIC SECURITIES AUDIT:`);
  const devyani = await prisma.security.findUnique({ where: { isin: 'INE872J01023' } });
  console.log(`   - Devyani International (INE872J01023): AssetType = ${devyani?.assetType} (Expected: EQUITY)`);
  const bata = await prisma.security.findUnique({ where: { isin: 'INE176A01028' } });
  console.log(`   - Bata India (INE176A01028):           AssetType = ${bata?.assetType} (Expected: EQUITY)`);

  const treps = await prisma.security.findUnique({ where: { isin: 'SYN-RBI-REV-REPO' } });
  console.log(`   - Triparty Repo (SYN-RBI-REV-REPO):     AssetType = ${treps?.assetType} (Expected: CASH_EQUIVALENT)`);

  // Check Nippon Growth (118668) exact holdings breakdown
  const nipponGrowth = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118668' },
    include: {
      holdings: {
        include: { security: true }
      }
    }
  });

  const ngEquities = nipponGrowth.holdings.filter(h => h.security.assetType === 'EQUITY');
  const ngCash = nipponGrowth.holdings.filter(h => h.security.assetType === 'CASH_EQUIVALENT');
  const ngMfs = nipponGrowth.holdings.filter(h => h.security.assetType === 'MUTUAL_FUND_UNIT');
  const ngDebt = nipponGrowth.holdings.filter(h => h.security.assetType === 'DEBT');

  console.log(`\n6. NIPPON GROWTH (118668) EXACT 104-HOLDING RECONCILIATION:`);
  console.log(`   - Total Holdings:             ${nipponGrowth.holdings.length} (Expected: 104)`);
  console.log(`   - Listed Equities:            ${ngEquities.length} (Expected: 100)`);
  console.log(`   - Cash Equivalent / Margins:  ${ngCash.length} (Expected: 4)`);
  console.log(`   - Debt:                       ${ngDebt.length} (Expected: 0)`);
  console.log(`   - Mutual Fund Units:          ${ngMfs.length} (Expected: 0)`);
  const ngTotalWeight = nipponGrowth.holdings.reduce((sum, h) => sum + Number(h.percentageOfNav), 0);
  console.log(`   - Total Portfolio Weight:     ${ngTotalWeight.toFixed(2)}% (Expected: 100.00%)`);

  await prisma.$disconnect();
}

auditHoldings().catch(console.error);
