const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

async function initBackup() {
  console.log('=== STEP 1: PRE-EXPANSION BACKUP & STATUS CHECK ===');
  
  const [totalSchemes, totalAmcs, verifiedFunds, totalHoldings, totalSecurities, fundsWithAum, fundsWithTer] = await Promise.all([
    prisma.mutualFund.count(),
    prisma.amc.count(),
    prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
    prisma.fundHolding.count(),
    prisma.security.count(),
    prisma.mutualFund.count({ where: { aumCrores: { not: null } } }),
    prisma.mutualFund.count({ where: { expenseRatio: { not: null } } }),
  ]);

  console.log(`Total Schemes:        ${totalSchemes}`);
  console.log(`Total AMCs:           ${totalAmcs}`);
  console.log(`Verified Portfolios:  ${verifiedFunds}`);
  console.log(`Schemes with AUM:     ${fundsWithAum}`);
  console.log(`Schemes with TER:     ${fundsWithTer}`);
  console.log(`Total Holdings:       ${totalHoldings}`);
  console.log(`Total Securities:     ${totalSecurities}`);

  // Create full JSON backup of verified funds and holdings
  const verifiedData = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      holdings: true,
      amc: true,
    }
  });

  const backupDir = path.resolve(__dirname, '../data/backups');
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

  const backupPath = path.join(backupDir, 'task_1000_pre_expansion_backup.json');
  fs.writeFileSync(backupPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    totalVerified: verifiedData.length,
    totalHoldings: verifiedData.reduce((acc, f) => acc + f.holdings.length, 0),
    data: verifiedData
  }, null, 2), 'utf8');

  console.log(`✓ Backup saved to: ${backupPath}`);
  await prisma.$disconnect();
}

initBackup().catch(console.error);
