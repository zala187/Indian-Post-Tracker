const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function compareRecords() {
  const clientV1 = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });
  const clientV2 = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
  });

  try {
    const codesV1 = await clientV1.$queryRawUnsafe(`SELECT scheme_code FROM mutual_funds;`);
    const codesV2 = await clientV2.$queryRawUnsafe(`SELECT scheme_code FROM mutual_funds;`);

    const setV2 = new Set(codesV2.map(c => c.scheme_code));
    const inBoth = codesV1.filter(c => setV2.has(c.scheme_code));
    const v1Only = codesV1.filter(c => !setV2.has(c.scheme_code));

    console.log(`Total scheme codes in mf_tracker: ${codesV1.length}`);
    console.log(`Total scheme codes in mf_tracker_v2: ${codesV2.length}`);
    console.log(`Codes present in both: ${inBoth.length}`);
    console.log(`Codes ONLY in mf_tracker: ${v1Only.length}`);
    if (v1Only.length > 0) {
      console.log('Sample codes only in mf_tracker:', v1Only.slice(0, 10));
    }

    // Check securities
    const isinsV1 = await clientV1.$queryRawUnsafe(`SELECT isin FROM securities;`);
    const isinsV2 = await clientV2.$queryRawUnsafe(`SELECT isin FROM securities;`);
    const setIsinV2 = new Set(isinsV2.map(s => s.isin));
    const isinsInBoth = isinsV1.filter(s => setIsinV2.has(s.isin));
    const isinsV1Only = isinsV1.filter(s => !setIsinV2.has(s.isin));
    console.log(`\nSecurities in mf_tracker: ${isinsV1.length}`);
    console.log(`Securities in mf_tracker_v2: ${isinsV2.length}`);
    console.log(`Securities in both: ${isinsInBoth.length}`);
    console.log(`Securities ONLY in mf_tracker: ${isinsV1Only.length}`);
    if (isinsV1Only.length > 0) {
      console.log('Sample securities only in mf_tracker:', isinsV1Only.slice(0, 10));
    }

    // Check AMCs
    const amcsV1 = await clientV1.$queryRawUnsafe(`SELECT code, name FROM amcs;`);
    const amcsV2 = await clientV2.$queryRawUnsafe(`SELECT code, name FROM amcs;`);
    const setAmcV2 = new Set(amcsV2.map(a => a.code));
    const amcsV1Only = amcsV1.filter(a => !setAmcV2.has(a.code));
    console.log(`\nAMCs in mf_tracker: ${amcsV1.length}`);
    console.log(`AMCs in mf_tracker_v2: ${amcsV2.length}`);
    console.log(`AMCs ONLY in mf_tracker: ${amcsV1Only.length}`);
    if (amcsV1Only.length > 0) {
      console.log('AMCs only in mf_tracker:', amcsV1Only);
    }

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await clientV1.$disconnect();
    await clientV2.$disconnect();
  }
}

compareRecords();
