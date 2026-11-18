const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const equityCsv = fs.readFileSync('backend/data/EQUITY_L.csv', 'utf8');
  const lines = equityCsv.split(/\r?\n/);
  const nseMap = new Map(); // ISIN -> Symbol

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

  console.log(`Loaded ${nseMap.size} symbols from NSE EQUITY_L.csv`);

  const dbSecurities = await prisma.security.findMany({
    where: { assetType: 'EQUITY' }
  });

  console.log(`DB Equities total: ${dbSecurities.length}`);

  let matched = 0;
  let alreadyHadTicker = 0;
  let newTickers = 0;
  const unmapped = [];

  for (const s of dbSecurities) {
    if (s.ticker) alreadyHadTicker++;
    if (nseMap.has(s.isin)) {
      matched++;
      if (!s.ticker) {
        newTickers++;
      }
    } else {
      unmapped.push({ isin: s.isin, name: s.name });
    }
  }

  console.log(`Matched with NSE: ${matched}/${dbSecurities.length} (${((matched/dbSecurities.length)*100).toFixed(1)}%)`);
  console.log(`Already had ticker: ${alreadyHadTicker}`);
  console.log(`New authentic NSE tickers available: ${newTickers}`);
  console.log(`Unmapped equities count: ${unmapped.length}`);
  console.log('Sample unmapped equities (e.g. BSE-only listed or unlisted):', unmapped.slice(0, 10));
}

main().catch(console.error).finally(() => prisma.$disconnect());
