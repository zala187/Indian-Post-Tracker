const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' }
  }
});

async function computeHoldingsFingerprint() {
  try {
    const [result] = await prisma.$queryRawUnsafe(`
      SELECT 
        count(*) as total_holdings,
        md5(string_agg(id::text || ':' || mutual_fund_id::text || ':' || security_id::text || ':' || percentage_of_nav::text, ',' ORDER BY id)) as holdings_fingerprint
      FROM fund_holdings;
    `);
    console.log('BASELINE_TOTAL_HOLDINGS:', Number(result.total_holdings));
    console.log('BASELINE_HOLDINGS_FINGERPRINT:', result.holdings_fingerprint);
  } catch (e) {
    console.error('Error computing fingerprint:', e);
  } finally {
    await prisma.$disconnect();
  }
}
computeHoldingsFingerprint();
