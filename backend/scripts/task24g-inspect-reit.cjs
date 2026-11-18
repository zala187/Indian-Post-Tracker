const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function main() {
  const secs = await prisma.security.findMany({
    where: {
      OR: [
        { name: { contains: 'REIT', mode: 'insensitive' } },
        { name: { contains: 'InvIT', mode: 'insensitive' } },
        { name: { contains: 'Trust', mode: 'insensitive' } },
        { sector: { contains: 'REIT', mode: 'insensitive' } },
        { sector: { contains: 'InvIT', mode: 'insensitive' } },
      ]
    },
    select: { id: true, isin: true, name: true, sector: true, assetType: true }
  });
  console.log('Existing REIT/InvIT securities in DB:', secs.length);
  secs.forEach(s => console.log(`${s.isin} | ${s.assetType} | ${s.sector} | ${s.name}`));
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
