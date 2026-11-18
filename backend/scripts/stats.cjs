const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      aumCrores: true,
      expenseRatio: true,
      fundManager: true,
      benchmark: true,
      exitLoad: true,
      syncLogs: {
        where: { status: 'SUCCESS' },
        orderBy: { startedAt: 'desc' },
        take: 1,
        select: { portfolioMonth: true, source: true }
      }
    }
  });
  console.log(`Verified funds count: ${verifiedFunds.length}`);
  for (const f of verifiedFunds) {
    const log = f.syncLogs[0];
    const month = log && log.portfolioMonth ? log.portfolioMonth.toISOString().slice(0, 10) : 'none';
    console.log(`- Code: ${f.schemeCode.padEnd(8)} | AUM: ₹${String(f.aumCrores || '').padStart(10)} Cr | TER: ${String(f.expenseRatio || '').padStart(6)}% | Month: ${month} | ${f.schemeName}`);
  }
}

main().finally(() => prisma.$disconnect());
