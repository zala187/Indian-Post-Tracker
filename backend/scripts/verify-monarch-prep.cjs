const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkMonarch() {
  const isins = ['SYN-RBI-REV-REPO', 'SYN-TREPS-MKT', 'SYN-NET-RECEIVABLES'];
  const secs = await prisma.security.findMany({ where: { isin: { in: isins } } });
  console.log(`Found ${secs.length} / ${isins.length} Monarch securities in DB:`, secs.map(s => `${s.isin} (${s.assetType})`));
}

checkMonarch().catch(console.error).finally(() => prisma.$disconnect());
