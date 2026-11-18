const path = require('path');
const fs = require('fs');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' }
  }
});

async function checkSecurities() {
  try {
    const totalSecurities = await prisma.security.count();
    console.log('CURRENT_TOTAL_SECURITIES:', totalSecurities);

    const positions = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../task24c1e_final_handover/position_level_extraction_217.json'), 'utf8'));
    const isins = positions.filter(p => p.isin).map(p => p.isin);
    console.log('TOTAL_ISINS_TO_IMPORT:', isins.length);

    const existingSecurities = await prisma.security.findMany({
      where: {
        isin: { in: isins }
      },
      select: { isin: true, id: true }
    });
    console.log('EXISTING_ISIN_SECURITIES_IN_DB:', existingSecurities.length);
    const newIsins = isins.filter(i => !existingSecurities.some(es => es.isin === i));
    console.log('NEW_ISIN_SECURITIES_TO_INSERT:', newIsins.length);

    // Check synthetic cash positions
    const cashSyntheticIsins = ['SYN-RBI-REV-REPO', 'SYN-TREPS-MKT', 'SYN-CASHMARGINDE', 'SYN-NET-RECEIVABLES'];
    const existingCash = await prisma.security.findMany({
      where: {
        isin: { in: cashSyntheticIsins }
      },
      select: { isin: true, id: true }
    });
    console.log('EXISTING_SYNTHETIC_CASH_SECURITIES_IN_DB:', existingCash.length);
    existingCash.forEach(c => console.log('  FOUND_CASH_SECURITY:', c));

    const newCash = cashSyntheticIsins.filter(i => !existingCash.some(ec => ec.isin === i));
    console.log('NEW_SYNTHETIC_CASH_SECURITIES_TO_INSERT:', newCash.length);
    newCash.forEach(c => console.log('  MISSING_CASH_SECURITY:', c));

    const totalNewSecurities = newIsins.length + newCash.length;
    console.log('TOTAL_NEW_SECURITIES_TO_BE_CREATED:', totalNewSecurities);
    console.log('EXPECTED_POST_PILOT_SECURITIES_COUNT:', totalSecurities + totalNewSecurities);
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await prisma.$disconnect();
  }
}
checkSecurities();
