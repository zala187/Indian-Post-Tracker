const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  // Let's test if we can query funds ordered by family AUM
  // Family AUM is COALESCE(
  //   (SELECT MAX(m2.aum_crores) FROM mutual_funds m2 WHERE m2.amc_id = mutual_funds.amc_id AND m2.scheme_name = mutual_funds.scheme_name AND m2.portfolio_status = 'PORTFOLIO_VERIFIED'),
  //   mutual_funds.aum_crores
  // )
  const rows = await prisma.$queryRaw`
    SELECT
      m.id,
      m.scheme_code,
      m.scheme_name,
      m.plan_type,
      m.option_type,
      m.aum_crores,
      COALESCE(
        (SELECT MAX(m2.aum_crores) FROM mutual_funds m2 WHERE m2.amc_id = m.amc_id AND m2.scheme_name = m.scheme_name AND m2.portfolio_status = 'PORTFOLIO_VERIFIED'),
        m.aum_crores
      ) AS computed_family_aum
    FROM mutual_funds m
    WHERE m.scheme_name ILIKE '%Baroda BNP Paribas Large and Mid Cap fund%'
    ORDER BY computed_family_aum DESC NULLS LAST, m.id ASC;
  `;
  console.log('Baroda with computed_family_aum:');
  console.table(rows);
}

run().catch(console.error).finally(() => prisma.$disconnect());
