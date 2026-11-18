const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function backup() {
  console.log('=== CREATING PRE-FIX DATABASE BACKUP FOR mf_tracker_v2 ===');
  
  // 1. Verify current database
  const [dbRes] = await prisma.$queryRawUnsafe('SELECT current_database() as db_name;');
  if (dbRes.db_name !== 'mf_tracker_v2') {
    throw new Error(`CRITICAL ABORT: Connected to unexpected database "${dbRes.db_name}". Strictly expected "mf_tracker_v2".`);
  }
  console.log(`Connected to verified target database: "${dbRes.db_name}"`);

  // 2. Fetch all 30 verified mutual fund records
  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      amc: true,
      _count: { select: { holdings: true } }
    },
    orderBy: { id: 'asc' }
  });

  console.log(`Retrieved ${verifiedFunds.length} verified funds.`);

  // 3. Fetch summary stats
  const totalSchemes = await prisma.mutualFund.count();
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const verifiedAumSum = verifiedFunds.reduce((acc, f) => acc + (f.aumCrores ? parseFloat(f.aumCrores) : 0), 0);

  const backupData = {
    timestamp: new Date().toISOString(),
    database: dbRes.db_name,
    stats: {
      totalSchemes,
      totalHoldings,
      totalSecurities,
      verifiedSchemesCount: verifiedFunds.length,
      verifiedAumSumCrores: verifiedAumSum
    },
    funds: verifiedFunds
  };

  const backupDir = path.resolve(__dirname, '../data/backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const backupPath = path.join(backupDir, 'task25a_pre_fix_backup_30_verified.json');
  fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf-8');
  console.log(`Backup written to: ${backupPath} (${fs.statSync(backupPath).size} bytes)`);

  await prisma.$disconnect();
  console.log('=== BACKUP COMPLETE ===');
}

backup().catch(err => {
  console.error('BACKUP FAILED:', err);
  process.exit(1);
});
