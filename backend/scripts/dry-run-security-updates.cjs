const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function dryRun() {
  console.log('=== DRY RUN: SECURITY METADATA & ASSET TYPE RECONCILIATION ===\n');

  // 1. Load NSE Equity master
  const equityCsv = fs.readFileSync('backend/data/EQUITY_L.csv', 'utf8');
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

  // Foreign equities
  const foreignMap = new Map([
    ['US02079K3059', 'GOOGL'],
    ['US30303M1027', 'META'],
    ['US5949181045', 'MSFT'],
    ['US0231351067', 'AMZN'],
    ['US29414B1044', 'EPAM'],
    ['INE041025011', 'EMBASSY'],
    ['INE0FDU25010', 'BIRET']
  ]);

  const allSecurities = await prisma.security.findMany();
  console.log(`Total Securities in Database: ${allSecurities.length}`);

  let debtReclassified = 0;
  let tickerUpdates = 0;
  let unmappedTicker = 0;

  for (const s of allSecurities) {
    let isDebt = false;
    let maturity = null;

    if (s.assetType === 'EQUITY') {
      const isGsec = s.isin.startsWith('IN00');
      const isDebtInName = /\(\d{2}\/\d{2}\/\d{4}\)|\bTbill\b|\bBond\b|\bNCD\b|\bDebenture\b|\bCP\b/i.test(s.name);
      const isDebtIsin = /^INE[A-Z0-9]{3}1[4-9]/.test(s.isin);

      if (isGsec || isDebtInName || isDebtIsin) {
        isDebt = true;
        debtReclassified++;

        // Extract date if present (DD/MM/YYYY)
        const dateMatch = s.name.match(/\((\d{2})\/(\d{2})\/(\d{4})\)/);
        if (dateMatch) {
          maturity = `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`;
        }
      }
    }

    if (!isDebt && s.assetType === 'EQUITY') {
      const symbol = nseMap.get(s.isin) || foreignMap.get(s.isin);
      if (symbol) {
        tickerUpdates++;
      } else {
        unmappedTicker++;
      }
    }
  }

  console.log(`Proposed Changes:`);
  console.log(`  - Reclassify misclassified Debt instruments (EQUITY -> DEBT): ${debtReclassified}`);
  console.log(`  - Authentic Tickers to Populate: ${tickerUpdates}`);
  console.log(`  - Equities remaining with NULL ticker (unlisted/unmapped): ${unmappedTicker}`);
}

dryRun().catch(console.error).finally(() => prisma.$disconnect());
