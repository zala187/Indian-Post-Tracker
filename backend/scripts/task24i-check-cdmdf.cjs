const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const task24eValidation = require('../data/backups/task24e_security_validation.json');
const task24f295 = require('../data/backups/task24f_295_securities_evidence.json');

async function main() {
  const sec = await prisma.security.findUnique({ where: { isin: 'INF0RQ622028' } });
  console.log('CDMDF Security in DB:', sec);

  // Compare 24F 295 ISINs vs database
  const isins295 = new Set(task24f295.securities.map(s => s.isin));
  console.log('Total 24F new securities count:', isins295.size);

  const existingIn295 = [];
  for (const isin of isins295) {
    const s = await prisma.security.findUnique({ where: { isin } });
    if (s) {
      existingIn295.push(s);
    }
  }
  console.log('Of the 295 new securities in 24F/24H, how many exist in DB right now?:', existingIn295.length);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
