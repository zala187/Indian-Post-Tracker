const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const equityCsv = fs.readFileSync('backend/data/EQUITY_L.csv', 'utf8');
  const lines = equityCsv.split(/\r?\n/);
  const nseMap = new Map(); // ISIN -> { symbol, name }

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cols = line.split(',');
    if (cols.length >= 7) {
      const symbol = cols[0].trim();
      const companyName = cols[1].trim();
      const isin = cols[6].trim();
      if (isin && symbol) {
        nseMap.set(isin, { symbol, companyName });
      }
    }
  }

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

  const holdings = await prisma.fundHolding.findMany({
    where: { mutualFundId: { in: fundIds } },
    include: { security: true }
  });

  const secMap = new Map();
  for (const h of holdings) {
    if (!secMap.has(h.security.id)) {
      secMap.set(h.security.id, h.security);
    }
  }

  const debtInEquity = [];
  const genuineEquity = [];

  for (const s of secMap.values()) {
    if (s.assetType === 'EQUITY') {
      const isGsec = s.isin.startsWith('IN00');
      const isDebtInName = /\(\d{2}\/\d{2}\/\d{4}\)|\bTbill\b|\bBond\b|\bNCD\b|\bDebenture\b|\bCP\b/i.test(s.name);
      const isDebtIsin = /^INE[A-Z0-9]{3}1[4-9]/.test(s.isin);

      if (isGsec || isDebtInName || isDebtIsin) {
        debtInEquity.push(s);
      } else {
        genuineEquity.push(s);
      }
    }
  }

  console.log(`Genuine Common Equity Securities: ${genuineEquity.length}`);
  let nseMatched = 0;
  const nseUnmatched = [];

  for (const s of genuineEquity) {
    if (nseMap.has(s.isin)) {
      nseMatched++;
    } else {
      nseUnmatched.push(s);
    }
  }

  console.log(`Matched with NSE Symbol: ${nseMatched}/${genuineEquity.length} (${((nseMatched / genuineEquity.length) * 100).toFixed(1)}%)`);
  console.log(`Unmatched with NSE (${nseUnmatched.length}):`);
  for (const s of nseUnmatched) {
    console.log(` - ${s.isin} | ${s.name}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
