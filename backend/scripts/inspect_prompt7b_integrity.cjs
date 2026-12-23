const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } } });

async function verifyIntegrity() {
  console.log('=== CHECKING DUPLICATE TUPLES & ORPHANS ===');
  
  // Check for duplicate tuples in fund_holdings
  const duplicates = await prisma.$queryRaw`
    SELECT mutual_fund_id, security_id, portfolio_month, COUNT(*) as cnt
    FROM fund_holdings
    GROUP BY mutual_fund_id, security_id, portfolio_month
    HAVING COUNT(*) > 1;
  `;
  console.log('Duplicate tuples found:', duplicates);

  // Check for orphaned holdings (mutual_fund_id not in mutual_funds)
  const orphanFunds = await prisma.$queryRaw`
    SELECT h.id, h.mutual_fund_id
    FROM fund_holdings h
    LEFT JOIN mutual_funds m ON h.mutual_fund_id = m.id
    WHERE m.id IS NULL;
  `;
  console.log('Orphan mutual_fund holdings:', orphanFunds);

  // Check for orphaned holdings (security_id not in securities)
  const orphanSecurities = await prisma.$queryRaw`
    SELECT h.id, h.security_id
    FROM fund_holdings h
    LEFT JOIN securities s ON h.security_id = s.id
    WHERE s.id IS NULL;
  `;
  console.log('Orphan security holdings:', orphanSecurities);

  // Check for securities with 0 holdings (unreferenced)
  const unreferencedSecurities = await prisma.$queryRaw`
    SELECT s.id, s.isin, s.name, s.asset_class
    FROM securities s
    LEFT JOIN fund_holdings h ON s.id = h.security_id
    WHERE h.id IS NULL
    ORDER BY s.id DESC
    LIMIT 10;
  `;
  console.log('Unreferenced securities sample (0 holdings):', unreferencedSecurities.length);
}

verifyIntegrity().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
