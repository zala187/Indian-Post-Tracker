const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  console.log('--- TASK 5: ASSET-TYPE ERROR RESOLUTION ---');

  // 1. Verify before state
  const before350 = await prisma.security.findUnique({ where: { id: 350 } });
  const before367 = await prisma.security.findUnique({ where: { id: 367 } });

  console.log('Before Record 350 (Devyani):', before350);
  console.log('Before Record 367 (Bata):', before367);

  if (!before350 || before350.isin !== 'INE872J01023') {
    throw new Error('Security 350 mismatch or not found');
  }
  if (!before367 || before367.isin !== 'INE176A01028') {
    throw new Error('Security 367 mismatch or not found');
  }

  // 2. Take targeted backup
  const backup = {
    backupTimestamp: new Date().toISOString(),
    purpose: 'Task 5: Correct assetType from MUTUAL_FUND_UNIT to EQUITY for Devyani and Bata India',
    evidence: 'Official NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls Sheet GF Rows 85 and 102 (Listed Equities)',
    records: [before350, before367]
  };

  const backupDir = path.resolve(__dirname, '../data/backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }
  const backupPath = path.join(backupDir, 'task5_security_asset_type_backup.json');
  fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2), 'utf8');
  console.log('Targeted backup saved to:', backupPath);

  // 3. Perform atomic update in a transaction
  const [after350, after367] = await prisma.$transaction([
    prisma.security.update({
      where: { id: 350 },
      data: { assetType: 'EQUITY' }
    }),
    prisma.security.update({
      where: { id: 367 },
      data: { assetType: 'EQUITY' }
    })
  ]);

  console.log('\n--- POST-UPDATE VERIFICATION ---');
  console.log('After Record 350 (Devyani):', {
    id: after350.id,
    isin: after350.isin,
    name: after350.name,
    assetType: after350.assetType,
    updatedAt: after350.updatedAt
  });
  console.log('After Record 367 (Bata):', {
    id: after367.id,
    isin: after367.isin,
    name: after367.name,
    assetType: after367.assetType,
    updatedAt: after367.updatedAt
  });

  // 4. Verify no other security or holding was modified
  const totalSecurities = await prisma.security.count();
  const mutualFundUnitsCount = await prisma.security.count({ where: { assetType: 'MUTUAL_FUND_UNIT' } });
  const equityCount = await prisma.security.count({ where: { assetType: 'EQUITY' } });
  const totalHoldings = await prisma.fundHolding.count();

  console.log('\n--- VERIFICATION OF MASTER COUNTS ---');
  console.log('Total master securities:', totalSecurities, '(expected: 1257)');
  console.log('MUTUAL_FUND_UNIT count:', mutualFundUnitsCount, '(expected: 0)');
  console.log('EQUITY count:', equityCount);
  console.log('Total holdings:', totalHoldings, '(expected: 4127)');

  // Verify Nippon Growth holdings
  const nipponEquities = await prisma.fundHolding.count({
    where: {
      mutualFundId: 8,
      security: { assetType: 'EQUITY' }
    }
  });
  const nipponCash = await prisma.fundHolding.count({
    where: {
      mutualFundId: 8,
      security: { assetType: 'CASH_EQUIVALENT' }
    }
  });
  console.log('Nippon Growth (Fund 8) EQUITY count:', nipponEquities, '(expected: 100)');
  console.log('Nippon Growth (Fund 8) CASH_EQUIVALENT count:', nipponCash, '(expected: 4)');
}

main().catch(console.error).finally(() => prisma.$disconnect());
