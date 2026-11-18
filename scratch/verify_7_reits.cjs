const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' } }
});

const reitIsins = [
  'INE041025011', // Embassy Office Parks REIT
  'INE0CCU25019', // Mindspace Business Parks REIT
  'INE0FDU25010', // Brookfield India Real Estate Trust REIT
  'INE0NDH25011', // Nexus Select Trust
  'INE0BWS23018', // Altius Telecom Infrastructure Trust
  'INE0NHL23019', // Indus Infra Trust
  'INE2PB023011'  // Raajmarg Infra Investment Trust
];

async function check7Reits() {
  try {
    const secList = await prisma.security.findMany({
      where: { isin: { in: reitIsins } },
      select: { id: true, isin: true, name: true, assetType: true, sector: true, createdAt: true }
    });
    console.log('ALL_7_REITS_IN_DB:', JSON.stringify(secList, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}
check7Reits();
