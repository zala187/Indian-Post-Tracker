const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const task1Codes = ['122639', '118668', '118989', '119598', '119018'];
  const task2Codes = [
    '147481', '143269', '148958', '119727', '119721',
    '118778', '118650', '118759', '119133', '141808'
  ];

  const t1Funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: task1Codes } },
    include: { amc: true },
    orderBy: { schemeCode: 'asc' }
  });

  const t2Funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: task2Codes } },
    include: { amc: true },
    orderBy: { schemeCode: 'asc' }
  });

  console.log('=== TASK 1 SCHEMES (5 Funds) ===');
  const t1Amcs = new Map();
  for (const f of t1Funds) {
    console.log(`Scheme ${f.schemeCode}: ${f.schemeName} | AMC: ${f.amc.name} (Code: ${f.amc.code}, ID: ${f.amc.id})`);
    t1Amcs.set(f.amc.code, f.amc.name);
  }

  console.log('\nDistinct AMCs in Task 1 (' + t1Amcs.size + '):');
  for (const [code, name] of t1Amcs.entries()) {
    console.log(` - ${code}: ${name}`);
  }

  console.log('\n=== TASK 2 SCHEMES (10 Funds) ===');
  const t2Amcs = new Map();
  for (const f of t2Funds) {
    console.log(`Scheme ${f.schemeCode}: ${f.schemeName} | AMC: ${f.amc.name} (Code: ${f.amc.code}, ID: ${f.amc.id})`);
    t2Amcs.set(f.amc.code, f.amc.name);
  }

  console.log('\nDistinct AMCs in Task 2 (' + t2Amcs.size + '):');
  for (const [code, name] of t2Amcs.entries()) {
    console.log(` - ${code}: ${name}`);
  }

  const combinedAmcs = new Map([...t1Amcs, ...t2Amcs]);
  console.log('\nCombined Distinct AMCs across all 15 schemes (' + combinedAmcs.size + '):');
  for (const [code, name] of combinedAmcs.entries()) {
    console.log(` - ${code}: ${name}`);
  }

  const newAmcsInTask2 = [];
  for (const [code, name] of t2Amcs.entries()) {
    if (!t1Amcs.has(code)) {
      newAmcsInTask2.push(`${code}: ${name}`);
    }
  }
  console.log('\nNew AMCs introduced in Task 2 (' + newAmcsInTask2.length + '):');
  newAmcsInTask2.forEach(a => console.log(` - ${a}`));
}

main().catch(console.error).finally(() => prisma.$disconnect());
