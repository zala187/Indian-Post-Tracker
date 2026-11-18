const { PrismaClient } = require("../backend/node_modules/@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: {
          id: true,
          portfolioStatus: true,
          _count: {
            select: { holdings: true }
          }
        }
      }
    }
  });
  console.log("Total AMCs:", amcs.length);
  const unverified = amcs.filter(a => !a.mutualFunds.some(f => f._count.holdings > 0));
  const verified = amcs.filter(a => a.mutualFunds.some(f => f._count.holdings > 0));
  console.log("Verified AMCs count:", verified.length);
  console.log("Unverified AMCs count:", unverified.length);
  unverified.sort((a,b) => b.mutualFunds.length - a.mutualFunds.length);
  for (const a of unverified) {
    console.log(`${a.id} | ${a.code} | ${a.name} | funds: ${a.mutualFunds.length}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
