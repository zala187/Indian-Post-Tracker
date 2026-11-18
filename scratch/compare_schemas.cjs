const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function compareSchemas() {
  const clientV1 = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });
  const clientV2 = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
  });

  try {
    const colsV1 = await clientV1.$queryRawUnsafe(`
      SELECT table_name, column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public'
      ORDER BY table_name, ordinal_position;
    `);

    const colsV2 = await clientV2.$queryRawUnsafe(`
      SELECT table_name, column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public'
      ORDER BY table_name, ordinal_position;
    `);

    console.log('Columns count in mf_tracker:', colsV1.length);
    console.log('Columns count in mf_tracker_v2:', colsV2.length);

    // Group by table
    const tableColsV1 = {};
    colsV1.forEach(c => {
      tableColsV1[c.table_name] = tableColsV1[c.table_name] || [];
      tableColsV1[c.table_name].push(`${c.column_name} (${c.data_type})`);
    });

    const tableColsV2 = {};
    colsV2.forEach(c => {
      tableColsV2[c.table_name] = tableColsV2[c.table_name] || [];
      tableColsV2[c.table_name].push(`${c.column_name} (${c.data_type})`);
    });

    console.log('\n--- TABLE & COLUMN COMPARISON ---');
    const allTables = Array.from(new Set([...Object.keys(tableColsV1), ...Object.keys(tableColsV2)])).sort();
    for (const t of allTables) {
      console.log(`\nTable: ${t}`);
      const v1Cols = tableColsV1[t] || [];
      const v2Cols = tableColsV2[t] || [];
      console.log(`  mf_tracker:    [${v1Cols.join(', ')}]`);
      console.log(`  mf_tracker_v2: [${v2Cols.join(', ')}]`);

      const v1Only = v1Cols.filter(c => !v2Cols.includes(c));
      const v2Only = v2Cols.filter(c => !v1Cols.includes(c));
      if (v1Only.length) console.log(`  ONLY in mf_tracker: ${v1Only.join(', ')}`);
      if (v2Only.length) console.log(`  ONLY in mf_tracker_v2: ${v2Only.join(', ')}`);
      if (!v1Only.length && !v2Only.length) console.log(`  Identical columns!`);
    }

    // Check indexes and constraints
    console.log('\n--- CONSTRAINTS COMPARISON ---');
    const constrV1 = await clientV1.$queryRawUnsafe(`
      SELECT conname, contype, relname 
      FROM pg_constraint c
      JOIN pg_class r ON c.conrelid = r.oid
      JOIN pg_namespace n ON r.relnamespace = n.oid
      WHERE n.nspname = 'public'
      ORDER BY relname, conname;
    `);

    const constrV2 = await clientV2.$queryRawUnsafe(`
      SELECT conname, contype, relname 
      FROM pg_constraint c
      JOIN pg_class r ON c.conrelid = r.oid
      JOIN pg_namespace n ON r.relnamespace = n.oid
      WHERE n.nspname = 'public'
      ORDER BY relname, conname;
    `);

    console.log(`Constraints in mf_tracker: ${constrV1.length}`);
    console.log(`Constraints in mf_tracker_v2: ${constrV2.length}`);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await clientV1.$disconnect();
    await clientV2.$disconnect();
  }
}

compareSchemas();
