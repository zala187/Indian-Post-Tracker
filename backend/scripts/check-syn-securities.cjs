const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const syns = await prisma.security.findMany({
    where: {
      OR: [
        { isin: { startsWith: 'SYN-' } },
        { isin: { startsWith: 'FUT-' } },
        { name: { contains: 'TREPS', mode: 'insensitive' } },
        { name: { contains: 'Repo', mode: 'insensitive' } }
      ]
    }
  });
  console.log('Existing SYN/Repo securities in DB:');
  for (const s of syns) {
    console.log(`- ID: ${s.id} | ISIN: ${s.isin} | Name: ${s.name} | AssetType: ${s.assetType}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
