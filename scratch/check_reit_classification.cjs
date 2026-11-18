const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' }
  }
});

async function checkReitClassification() {
  try {
    // Check Embassy REIT and others
    const reits = await prisma.security.findMany({
      where: {
        OR: [
          { isin: 'INE041025011' }, // Embassy Office Parks REIT
          { name: { contains: 'REIT', mode: 'insensitive' } },
          { name: { contains: 'InvIT', mode: 'insensitive' } }
        ]
      },
      select: { id: true, isin: true, name: true, assetType: true, sector: true }
    });
    console.log('REIT_SECURITIES_IN_DB:', JSON.stringify(reits, null, 2));

    // Also check how all 157 existing securities for ICICI BAF are classified
    const fs = require('fs');
    const positions = JSON.parse(fs.readFileSync('task24c1e_final_handover/position_level_extraction_217.json', 'utf8'));
    const isins = positions.filter(p => p.isin).map(p => p.isin);
    const existingForPilot = await prisma.security.findMany({
      where: { isin: { in: isins } },
      select: { isin: true, assetType: true, name: true }
    });
    const reitPositions = positions.filter(p => p.assignedCategory === 'REIT_INVIT');
    console.log('REIT_POSITIONS_COUNT_IN_PILOT:', reitPositions.length);
    reitPositions.forEach(rp => {
      const match = existingForPilot.find(e => e.isin === rp.isin);
      console.log('PILOT_REIT_MATCH:', rp.isin, rp.instrumentDescription, 'DB_ASSET_TYPE:', match ? match.assetType : 'NOT_IN_DB');
    });

  } finally {
    await prisma.$disconnect();
  }
}
checkReitClassification();
