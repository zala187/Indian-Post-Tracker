const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } } });

async function inspect30() {
  try {
    const verifiedFunds = await prisma.mutualFund.findMany({
      where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
      include: {
        amc: true,
        _count: { select: { holdings: true } }
      },
      orderBy: { id: 'asc' }
    });

    console.log(`=== 30 VERIFIED SCHEMES IN mf_tracker_v2 (${verifiedFunds.length} records) ===\n`);
    console.log('ID   | Scheme Code | AMC       | Holdings | AUM (Cr)     | TER   | Manager         | Benchmark');
    console.log('-----+-------------+-----------+----------+--------------+-------+-----------------+---------------------------');

    for (const f of verifiedFunds) {
      const aumStr = f.aumCrores !== null ? `${parseFloat(f.aumCrores).toFixed(2)} Cr` : 'NULL (UNAVAIL)';
      const terStr = f.expenseRatio !== null ? `${f.expenseRatio}%` : 'NULL';
      const mgrStr = f.fundManager ? f.fundManager.slice(0, 15) : 'NULL';
      const bmkStr = f.benchmark ? f.benchmark.slice(0, 25) : 'NULL';
      console.log(
        `${String(f.id).padEnd(4)} | ${f.schemeCode.padEnd(11)} | ${f.amc.code.padEnd(9)} | ${String(f._count.holdings).padStart(8)} | ${aumStr.padStart(12)} | ${terStr.padStart(5)} | ${mgrStr.padEnd(15)} | ${bmkStr}`
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

inspect30().catch(err => console.error(err.message));
