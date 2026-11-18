const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const [db] = await prisma.$queryRaw`SELECT current_database() as db_name`;
  console.log('Connected database:', db.db_name);
  if (db.db_name !== 'mf_tracker_v2') {
    throw new Error(`SAFETY ERROR: Expected mf_tracker_v2 but got ${db.db_name}`);
  }
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: ['122639', '118668', '118989', '119598', '119018'] } },
    include: {
      _count: {
        select: { holdings: true, syncLogs: true }
      }
    }
  });
  console.log('Target schemes and counts:');
  funds.forEach(f => {
    console.log(`Scheme ${f.schemeCode} (${f.schemeName}): holdings=${f._count.holdings}, syncLogs=${f._count.syncLogs}, aum=${f.aumCrores}, TER=${f.expenseRatio}, manager=${f.fundManager}, exitLoad=${f.exitLoad}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());
