const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const targetCodes = [
  '122639', '118668', '118989', '119598', '119018',
  '147481', '143269', '148958', '119727', '119721',
  '118778', '118650', '118759', '119133', '141808'
];

async function main() {
  const security = await prisma.security.findUnique({
    where: { isin: 'INE040A01034' }
  });

  console.log(`=== ISSUE 4: HDFC BANK (INE040A01034) CROSS-HOLDING RECONCILIATION ===`);
  console.log(`Security ID: ${security.id} | Name: ${security.name} | Ticker: ${security.ticker} | Sector: ${security.sector}\n`);

  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
    select: { id: true }
  });
  const fundIds = funds.map(f => f.id);

  const holdings = await prisma.fundHolding.findMany({
    where: {
      securityId: security.id,
      mutualFundId: { in: fundIds }
    },
    include: {
      mutualFund: {
        include: {
          amc: true,
          syncLogs: {
            where: { status: 'SUCCESS' },
            orderBy: { startedAt: 'desc' },
            take: 1
          }
        }
      }
    },
    orderBy: { marketValueInInr: 'desc' }
  });

  console.log(`Total Holdings in Verified 15-Scheme Cohort: ${holdings.length}\n`);

  let sumRawInr = 0n;
  let sumCrores = 0;
  let sumQuantity = 0;

  for (let i = 0; i < holdings.length; i++) {
    const h = holdings[i];
    const f = h.mutualFund;
    const rawInr = BigInt(String(h.marketValueInInr).split('.')[0]);
    const numInr = Number(h.marketValueInInr);
    const cr = numInr / 10000000;
    const qty = Number(h.quantity || 0);

    sumRawInr += rawInr;
    sumCrores += cr;
    sumQuantity += qty;

    const log = f.syncLogs[0];
    const sourceRef = log ? log.source : 'N/A';

    console.log(`[${i + 1}] Scheme Code: ${f.schemeCode.padEnd(8)} | Scheme: ${f.schemeName} (${f.amc.code})`);
    console.log(`    Shares Held:      ${qty.toLocaleString('en-IN')} shares`);
    console.log(`    Raw Value:        ₹${numInr.toLocaleString('en-IN', { minimumFractionDigits: 2 })} INR`);
    console.log(`    Value in ₹ Cr:    ₹${cr.toFixed(4)} Cr`);
    console.log(`    Portfolio Weight: ${Number(h.percentageOfNav).toFixed(3)}%`);
    console.log(`    Portfolio Month:  ${h.portfolioMonth.toISOString().slice(0, 10)}`);
    console.log(`    Source Reference: ${sourceRef}`);
    console.log('');
  }

  console.log('--------------------------------------------------------------------------------');
  console.log(`TOTAL SHARES HELD:           ${sumQuantity.toLocaleString('en-IN')} shares`);
  console.log(`TOTAL RAW INR:               ₹${sumRawInr.toLocaleString('en-IN')} INR`);
  console.log(`TOTAL SUM IN ₹ CRORES:       ₹${sumCrores.toFixed(4)} Cr`);
  console.log(`REPORTED VALUE:              ₹1,043.68 Cr`);
  console.log(`VARIANCE:                    ₹${(sumCrores - 1043.68154205).toFixed(6)} Cr`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
