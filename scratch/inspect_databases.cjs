const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function inspectDatabases() {
  const clientV2 = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
  });

  try {
    const dbs = await clientV2.$queryRawUnsafe(`
      SELECT datname, pg_size_pretty(pg_database_size(datname)) as size_pretty, pg_database_size(datname) as size_bytes
      FROM pg_database
      WHERE datistemplate = false
      ORDER BY datname;
    `);
    console.log('=== ALL POSTGRESQL DATABASES ===');
    console.table(dbs);

    // Check if mf_tracker exists
    const hasMfTracker = dbs.some(d => d.datname === 'mf_tracker');
    console.log('Does mf_tracker exist?:', hasMfTracker);

    if (hasMfTracker) {
      console.log('\n=== INSPECTING mf_tracker ===');
      const clientV1 = new PrismaClient({
        datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
      });
      try {
        const tablesV1 = await clientV1.$queryRawUnsafe(`
          SELECT table_name 
          FROM information_schema.tables 
          WHERE table_schema = 'public' 
          ORDER BY table_name;
        `);
        console.log('Tables in mf_tracker:', tablesV1.map(t => t.table_name));
        for (const t of tablesV1) {
          const count = await clientV1.$queryRawUnsafe(`SELECT COUNT(*) as count FROM "${t.table_name}";`);
          console.log(`  Table ${t.table_name}: ${count[0].count} records`);
        }
      } catch (err) {
        console.error('Error querying mf_tracker:', err.message);
      } finally {
        await clientV1.$disconnect();
      }
    }

    console.log('\n=== INSPECTING mf_tracker_v2 ===');
    const tablesV2 = await clientV2.$queryRawUnsafe(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    console.log('Tables in mf_tracker_v2:', tablesV2.map(t => t.table_name));
    for (const t of tablesV2) {
      const count = await clientV2.$queryRawUnsafe(`SELECT COUNT(*) as count FROM "${t.table_name}";`);
      console.log(`  Table ${t.table_name}: ${count[0].count} records`);
    }

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await clientV2.$disconnect();
  }
}

inspectDatabases();
