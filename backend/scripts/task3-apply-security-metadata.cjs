const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('='.repeat(70));
  console.log('TASK 3: SECURITY METADATA & ASSET TYPE MAPPING EXECUTION');
  console.log('='.repeat(70));

  // 1. Database Safety Verification
  const dbCheck = await prisma.$queryRaw`SELECT current_database() as db;`;
  const currentDb = dbCheck[0].db;
  console.log(`\n[Safety 1] Current Database: "${currentDb}"`);
  if (currentDb !== 'mf_tracker_v2') {
    throw new Error(`ABORT: Refusing to modify database "${currentDb}". Target must be "mf_tracker_v2"!`);
  }

  // 2. Backup existing securities table
  const preBackup = await prisma.security.findMany();
  const backupPath = path.join(__dirname, '../data/backups/task3_pre_update_securities_backup.json');
  fs.writeFileSync(backupPath, JSON.stringify(preBackup, null, 2));
  console.log(`[Safety 2] Backed up ${preBackup.length} securities to ${backupPath}`);

  // 3. Load NSE Equity master
  const equityCsv = fs.readFileSync(path.join(__dirname, '../data/EQUITY_L.csv'), 'utf8');
  const lines = equityCsv.split(/\r?\n/);
  const nseMap = new Map();

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cols = line.split(',');
    if (cols.length >= 7) {
      const symbol = cols[0].trim();
      const isin = cols[6].trim();
      if (isin && symbol) {
        nseMap.set(isin, symbol);
      }
    }
  }

  // Foreign equities & REITs
  const specialTickerMap = new Map([
    ['US02079K3059', 'GOOGL'],
    ['US30303M1027', 'META'],
    ['US5949181045', 'MSFT'],
    ['US0231351067', 'AMZN'],
    ['US29414B1044', 'EPAM'],
    ['INE041025011', 'EMBASSY'],
    ['INE0FDU25010', 'BIRET']
  ]);

  let debtCount = 0;
  let tickerCount = 0;

  for (const s of preBackup) {
    let newAssetType = s.assetType;
    let newMaturityDate = s.maturityDate;
    let newTicker = s.ticker;

    // Check if debt but marked as equity
    if (s.assetType === 'EQUITY') {
      const isGsec = s.isin.startsWith('IN00');
      const isDebtInName = /\(\d{2}\/\d{2}\/\d{4}\)|\bTbill\b|\bBond\b|\bNCD\b|\bDebenture\b|\bCP\b/i.test(s.name);
      const isDebtIsin = /^INE[A-Z0-9]{3}1[4-9]/.test(s.isin);

      if (isGsec || isDebtInName || isDebtIsin) {
        newAssetType = 'DEBT';
        debtCount++;

        const dateMatch = s.name.match(/\((\d{2})\/(\d{2})\/(\d{4})\)/);
        if (dateMatch) {
          newMaturityDate = new Date(`${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`);
        }
      }
    }

    // Map Ticker for Equities
    if (newAssetType === 'EQUITY') {
      const matchedSymbol = nseMap.get(s.isin) || specialTickerMap.get(s.isin);
      if (matchedSymbol && matchedSymbol !== s.ticker) {
        newTicker = matchedSymbol;
        tickerCount++;
      }
    }

    // Apply updates if changed
    if (newAssetType !== s.assetType || newMaturityDate !== s.maturityDate || newTicker !== s.ticker) {
      await prisma.security.update({
        where: { id: s.id },
        data: {
          assetType: newAssetType,
          maturityDate: newMaturityDate,
          ticker: newTicker
        }
      });
    }
  }

  console.log(`\n[Execution Results]`);
  console.log(`  - Reclassified to DEBT: ${debtCount} securities`);
  console.log(`  - Updated with Authentic Tickers: ${tickerCount} securities`);

  // 4. Verification of database integrity
  const targetCodes = [
    '122639', '118668', '118989', '119598', '119018',
    '147481', '143269', '148958', '119727', '119721',
    '118778', '118650', '118759', '119133', '141808'
  ];

  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
    select: { id: true }
  });
  const fundIds = funds.map(f => f.id);

  const holdingsCount = await prisma.fundHolding.count({
    where: { mutualFundId: { in: fundIds } }
  });

  console.log(`\n[Verification Check]`);
  console.log(`  - Verified Funds: ${funds.length} (Expected 15)`);
  console.log(`  - Verified Holdings: ${holdingsCount} (Expected 1255)`);

  const updatedSecurities = await prisma.security.findMany();
  const byType = await prisma.security.groupBy({
    by: ['assetType'],
    _count: { id: true }
  });
  console.log(`  - Securities by Asset Type:`, byType);

  const tickerCountInDb = await prisma.security.count({
    where: { ticker: { not: null } }
  });
  console.log(`  - Total Securities with Verified Ticker: ${tickerCountInDb}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
