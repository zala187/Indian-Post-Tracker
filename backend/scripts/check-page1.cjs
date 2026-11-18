const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function checkDefaultPage1() {
  const { listFunds } = await import('../src/services/fundService.js');
  const result = await listFunds({ page: 1, limit: 25, sort_by: 'aum', sort_order: 'desc' });

  console.log(`Default Page 1 (Total matching: ${result.pagination.total}):`);
  result.data.forEach((f, idx) => {
    console.log(`  ${(idx + 1).toString().padStart(2)}. ID: ${f.id.toString().padStart(5)} | AMFI: ${f.schemeCode.padEnd(7)} | Name: "${f.schemeName.padEnd(40)}" | Plan: ${f.planType.padEnd(8)} | Option: ${f.optionType.padEnd(8)} | AUM: ₹${f.aumCrores?.toLocaleString('en-IN').padStart(10)} Cr`);
  });

  await prisma.$disconnect();
}

checkDefaultPage1().catch(console.error);
