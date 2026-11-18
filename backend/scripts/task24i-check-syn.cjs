const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const task24eValidation = require('../data/backups/task24e_security_validation.json');

async function main() {
  const treps = await prisma.security.findUnique({ where: { isin: 'SYN-TREPS-MKT' } });
  console.log('SYN-TREPS-MKT in DB:', treps);

  const netRec = await prisma.security.findUnique({ where: { isin: 'SYN-NET-RECEIVABLES' } });
  console.log('SYN-NET-RECEIVABLES in DB:', netRec);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
