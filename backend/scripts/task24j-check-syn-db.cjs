const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } } });

async function main() {
  const syns = await prisma.security.findMany({ where: { isin: { startsWith: 'SYN' } } });
  console.log('All synthetic securities in mf_tracker_v2:');
  console.log(syns);
  await prisma.$disconnect();
}
main().catch(console.error);
