const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function checkDatabases() {
  const dbs = await prisma.$queryRaw`
    SELECT datname, pg_size_pretty(pg_database_size(datname)) as size 
    FROM pg_database 
    WHERE datname IN ('mf_tracker', 'mf_tracker_v2');
  `;
  console.log('PostgreSQL Databases:');
  console.log(dbs);
  await prisma.$disconnect();
}

checkDatabases().catch(e => {
  console.error(e);
  process.exit(1);
});
