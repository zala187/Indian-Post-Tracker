const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function applyMigration() {
  console.log('--- Applying Migration: amfi_status & portfolio_status ---');

  await prisma.$executeRawUnsafe(`
    ALTER TABLE "mutual_funds" 
    ADD COLUMN IF NOT EXISTS "amfi_status" VARCHAR(50) DEFAULT 'AMFI_MASTER_VERIFIED';
  `);

  await prisma.$executeRawUnsafe(`
    ALTER TABLE "mutual_funds" 
    ADD COLUMN IF NOT EXISTS "portfolio_status" VARCHAR(50) DEFAULT 'PORTFOLIO_UNAVAILABLE';
  `);

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "mutual_funds_portfolio_status_idx" ON "mutual_funds"("portfolio_status");
  `);

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "mutual_funds_amfi_status_idx" ON "mutual_funds"("amfi_status");
  `);

  // Set the 5 live schemes to PORTFOLIO_VERIFIED
  const liveCodes = ['122639', '118668', '118989', '119598', '119018'];
  await prisma.$executeRawUnsafe(`
    UPDATE "mutual_funds"
    SET "portfolio_status" = 'PORTFOLIO_VERIFIED',
        "amfi_status" = 'AMFI_MASTER_VERIFIED'
    WHERE "scheme_code" IN ('122639', '118668', '118989', '119598', '119018');
  `);

  console.log('✓ Migration executed successfully.');

  const liveFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: liveCodes } }
  });
  console.log('Updated Live Schemes:');
  liveFunds.forEach(f => console.log(` - ${f.schemeCode}: ${f.schemeName} | Portfolio: ${f.portfolioStatus} | AMFI: ${f.amfiStatus}`));

  await prisma.$disconnect();
}

applyMigration().catch(console.error);
