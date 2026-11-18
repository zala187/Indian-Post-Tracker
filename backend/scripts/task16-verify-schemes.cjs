const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

// Read NAVAll.txt for lookup
const navAllContent = fs.readFileSync(path.join(baseDataDir, 'NAVAll.txt'), 'utf8');
const navMap = {};
navAllContent.split('\n').forEach(line => {
  if (line.includes(';')) {
    const parts = line.split(';');
    navMap[parts[0]?.trim()] = {
      code: parts[0]?.trim(),
      isin: parts[1]?.trim(),
      name: parts[3]?.trim(),
      plan: parts[4]?.trim(),
      option: parts[5]?.trim(),
      nav: parts[6]?.trim(),
      date: parts[7]?.trim()
    };
  }
});

function searchNAVAll(query) {
  const matches = [];
  for (const code of Object.keys(navMap)) {
    const item = navMap[code];
    if (item.name.toLowerCase().includes(query.toLowerCase())) {
      matches.push(item);
    }
  }
  return matches;
}

async function verifyCandidate(nameQuery, expectedPlan = 'direct', expectedOption = 'growth') {
  console.log(`\n======================================================`);
  console.log(`Searching for: "${nameQuery}"`);
  console.log(`======================================================`);
  const matches = searchNAVAll(nameQuery);
  const dg = matches.filter(m => 
    (m.plan || '').toLowerCase().includes(expectedPlan) &&
    (m.option || '').toLowerCase().includes(expectedOption)
  );

  console.log(`Direct Growth matches in NAVAll (${dg.length}):`);
  for (const m of dg) {
    console.log(`  Code: ${m.code} | ISIN: ${m.isin} | Name: ${m.name} | Plan: ${m.plan} | Option: ${m.option} | NAV: ${m.nav}`);
    const dbFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: m.code },
      include: { amc: true, _count: { select: { holdings: true } } }
    });
    if (dbFund) {
      console.log(`    DB: ID=${dbFund.id}, Status=${dbFund.portfolioStatus}, Holdings=${dbFund._count.holdings}, Plan=${dbFund.planType}, Option=${dbFund.optionType}, AMC=${dbFund.amc.name}`);
    } else {
      console.log(`    DB: NOT FOUND in mutual_funds!`);
    }
  }
}

async function main() {
  const queries = [
    // Nippon candidates
    'Nippon India Focused Fund',
    'Nippon India Value Fund',
    'Nippon India Vision',
    'Nippon India ELSS Tax Saver Fund',
    'Nippon India Quant Fund',
    // Groww candidates
    'Groww ELSS Tax Saver',
    'Groww Banking & Financial Services',
    'Groww Aggressive Hybrid',
    'Groww Value Fund',
    // Baroda candidates
    'Baroda BNP Paribas Large Cap Fund',
    'Baroda BNP Paribas ELSS Tax Saver Fund',
    'Baroda BNP Paribas Focused Fund',
    'Baroda BNP Paribas Flexi Cap Fund',
    'Baroda BNP Paribas Small Cap Fund'
  ];

  for (const q of queries) {
    await verifyCandidate(q);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
