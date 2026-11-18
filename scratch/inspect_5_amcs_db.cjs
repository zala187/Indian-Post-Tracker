const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const amcCodes = ['dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf'];
  for (const code of amcCodes) {
    const amc = await prisma.amc.findUnique({
      where: { code },
      include: {
        mutualFunds: {
          select: {
            id: true,
            schemeCode: true,
            schemeName: true,
            isin: true,
            planType: true,
            optionType: true,
            category: true,
            aumCrores: true
          }
        }
      }
    });
    console.log(`\n========================================`);
    console.log(`AMC: ${amc.name} (${amc.code}), ID: ${amc.id}, Total Funds: ${amc.mutualFunds.length}`);
    console.log(`Sample funds (up to 15):`);
    amc.mutualFunds.slice(0, 15).forEach(f => {
      console.log(`  ${f.schemeCode} | ${f.isin || 'NO_ISIN'} | ${f.planType} | ${f.optionType} | ${f.schemeName}`);
    });
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
