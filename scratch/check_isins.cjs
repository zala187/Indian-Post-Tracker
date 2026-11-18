const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function checkIsins() {
  const malformed = await prisma.$queryRaw`
    SELECT isin, name, asset_type
    FROM securities
    WHERE isin !~ '^[A-Z]{2}[A-Z0-9]{9}[0-9]$'
      AND isin !~ '^SYN-[A-Z0-9_-]+$';
  `;
  console.log('Truly malformed ISINs:', malformed.length);
  if (malformed.length > 0) {
    console.log(malformed);
  }
  const synIsins = await prisma.$queryRaw`
    SELECT COUNT(*) as count FROM securities WHERE isin LIKE 'SYN-%';
  `;
  const stdIsins = await prisma.$queryRaw`
    SELECT COUNT(*) as count FROM securities WHERE isin ~ '^[A-Z]{2}[A-Z0-9]{9}[0-9]$';
  `;
  console.log('Standard 12-char ISINs:', stdIsins[0].count);
  console.log('Synthetic ISINs:       ', synIsins[0].count);
  console.log('Total securities:      ', Number(stdIsins[0].count) + Number(synIsins[0].count));
}

checkIsins().catch(console.error).finally(() => prisma.$disconnect());
