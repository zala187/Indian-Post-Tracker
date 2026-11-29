const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const crypto = require('crypto');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkMonarch() {
  const schemes = await prisma.mutualFund.findMany({
    where: { amcId: 54 },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true }
  });
  console.log(`Monarch schemes in DB (${schemes.length}):`, schemes);

  const filePath = 'backend/data/verified-disclosures/93_monarch_overnight_2024_09.xls';
  if (fs.existsSync(filePath)) {
    const buf = fs.readFileSync(filePath);
    const hash = crypto.createHash('sha256').update(buf).digest('hex');
    const wb = xlsx.readFile(filePath);
    console.log(`Monarch File: ${filePath} (${buf.length} bytes), SHA-256: ${hash}`);
    console.log(`Sheets:`, wb.SheetNames);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`Sheet rows: ${data.length}`);
    for (let i = 0; i < Math.min(25, data.length); i++) {
      if (data[i] && data[i].length > 0) {
        console.log(`  Row ${i}:`, JSON.stringify(data[i].filter(x => x !== undefined && x !== null)));
      }
    }
  }

  await prisma.$disconnect();
}

checkMonarch().catch(console.error);
