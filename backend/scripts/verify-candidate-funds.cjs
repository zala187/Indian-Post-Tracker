const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const candidates = [
  { code: '145552', name: 'Motilal Oswal Nasdaq 100 Fund of Fund', amc: 'motilal-oswal-mf' },
  { code: '118803', name: 'Nippon India ELSS Tax Saver Fund', amc: 'nippon-mf' },
  { code: '118742', name: 'Nippon India Index Fund - Nifty 50 Plan', amc: 'nippon-mf' },
  { code: '118737', name: 'Nippon India Balanced Advantage Fund', amc: 'nippon-mf' },
  { code: '150266', name: 'Baroda BNP Paribas India Consumption Fund', amc: 'baroda-bnp-paribas-mf' },
  { code: '152128', name: 'Baroda BNP Paribas Small Cap Fund', amc: 'baroda-bnp-paribas-mf' },
  { code: '150260', name: 'BARODA BNP PARIBAS AGGRESSIVE HYBRID FUND', amc: 'baroda-bnp-paribas-mf' }
];

async function main() {
  console.log('=== VERIFYING CANDIDATES IN mutual_funds TABLE ===\n');
  for (const c of candidates) {
    const f = await prisma.mutualFund.findUnique({
      where: { schemeCode: c.code },
      include: { amc: true, holdings: true }
    });
    if (!f) {
      console.log(`[NOT FOUND] Scheme Code: ${c.code} (${c.name})`);
    } else {
      console.log(`[FOUND] ID: ${f.id} | Code: ${f.schemeCode} | Name: "${f.schemeName}" | Plan: ${f.planType} | Option: ${f.optionType} | Holdings: ${f.holdings.length} | AUM: ${f.aumCrores || 'NULL'} | TER: ${f.expenseRatio || 'NULL'} | AMC: ${f.amc.code}`);
    }
  }
  await prisma.$disconnect();
}

main().catch(console.error);
