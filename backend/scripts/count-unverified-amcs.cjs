const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function main() {
  const amcs = ['sbi-mf', 'tata-mf', 'nippon-mf', 'baroda-bnp-paribas-mf'];
  for (const a of amcs) {
    const total = await prisma.mutualFund.count({ where: { amc: { code: a } } });
    const verified = await prisma.mutualFund.count({ where: { amc: { code: a }, portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    const unavailable = await prisma.mutualFund.count({ where: { amc: { code: a }, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
    console.log(`${a.padEnd(25)} | Total: ${total.toString().padStart(4)} | Verified: ${verified.toString().padStart(3)} | Unavailable: ${unavailable.toString().padStart(4)}`);
  }
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
