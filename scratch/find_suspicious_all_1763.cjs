const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  console.log('--- FINDING SCHEMES WHERE BENCHMARK LOOKS LIKE SCHEME NAME ---');
  const allFunds = await prisma.mutualFund.findMany({
    where: { benchmark: { not: null } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      category: true,
      benchmark: true,
      amc: { select: { code: true } }
    }
  });

  const suspicious = [];
  for (const f of allFunds) {
    const b = f.benchmark.toLowerCase().trim();
    const s = f.schemeName.toLowerCase().trim();
    
    // Check if benchmark contains AMC brand names or scheme names
    if (b.startsWith('groww ') || b.startsWith('nippon ') || b.startsWith('sbi ') || b.startsWith('dsp ') || b.startsWith('tata ') || b.startsWith('baroda ') || b.startsWith('hdfc ') || b.startsWith('quantum ') || b.startsWith('ppfas ')) {
      suspicious.push({ reason: 'Benchmark starts with AMC name', ...f });
    } else if (b.endsWith('+ crisil') || b.endsWith('+') || b.endsWith('–') || b.endsWith('-')) {
      suspicious.push({ reason: 'Truncated benchmark string', ...f });
    } else if (b.includes('*')) {
      suspicious.push({ reason: 'Asterisk in benchmark name', ...f });
    } else if (b === 'crisil liquid debt a-1 index') { // Notice A-1 instead of A-I
      suspicious.push({ reason: 'Typo A-1 vs A-I', ...f });
    }
  }

  console.log(`Found ${suspicious.length} potentially suspicious benchmark assignments:`);
  console.table(suspicious.map(x => ({
    code: x.schemeCode,
    amc: x.amc.code,
    name: x.schemeName,
    benchmark: x.benchmark,
    reason: x.reason
  })));

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
