const fs = require('fs');
const path = require('path');
const readline = require('readline');
const xlsx = require('xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function searchNAVAll(query) {
  const navPath = path.resolve(__dirname, '../data/verified-disclosures/NAVAll.txt');
  const fileStream = fs.createReadStream(navPath);
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  const results = [];
  for await (const line of rl) {
    if (line.includes(';') && line.toLowerCase().includes(query.toLowerCase())) {
      const parts = line.split(';');
      // 0: Scheme Code; 1: ISIN Div Payout/ ISIN Growth; 2: ISIN Div Reinvestment; 3: Scheme Name; 4: Plan; 5: Option; 6: Net Asset Value; 7: Date
      results.push({
        schemeCode: parts[0]?.trim(),
        isinGrowth: parts[1]?.trim(),
        isinDivReinvest: parts[2]?.trim(),
        schemeName: parts[3]?.trim(),
        plan: parts[4]?.trim(),
        option: parts[5]?.trim(),
        nav: parts[6]?.trim(),
        date: parts[7]?.trim()
      });
    }
  }
  return results;
}

async function checkDbFund(schemeCode) {
  return await prisma.mutualFund.findUnique({
    where: { schemeCode },
    include: { amc: true, holdings: true }
  });
}

async function main() {
  console.log('=== CANDIDATE VERIFICATION ACROSS NAVALL.TXT AND DATABASE ===\n');

  const searches = [
    { label: 'Motilal Nasdaq 100 FoF', q: 'Motilal Oswal Nasdaq 100' },
    { label: 'Groww Large Cap', q: 'Groww Large Cap' },
    { label: 'Baroda BNP Paribas Mid Cap', q: 'Baroda BNP Paribas Mid Cap' },
    { label: 'Nippon India Pharma', q: 'Nippon India Pharma' },
    { label: 'Nippon India Power & Infra', q: 'Nippon India Power & Infra' },
    { label: 'Nippon India Consumption', q: 'Nippon India Consumption' },
    { label: 'Nippon India Value', q: 'Nippon India Value' },
    { label: 'Nippon India Focused', q: 'Nippon India Focused' },
    { label: 'Nippon India Vision Large & Mid Cap', q: 'Nippon India Vision' }
  ];

  for (const s of searches) {
    console.log(`\n----------------- ${s.label} (${s.q}) -----------------`);
    const results = await searchNAVAll(s.q);
    const directGrowth = results.filter(r => 
      (r.plan && r.plan.toLowerCase().includes('direct')) && 
      (r.option && r.option.toLowerCase().includes('growth'))
    );
    console.log(`Direct Growth matches in NAVAll (${directGrowth.length}):`);
    for (const dg of directGrowth) {
      console.log(`  Code: ${dg.schemeCode} | ISIN: ${dg.isinGrowth} | Name: ${dg.schemeName} | Plan: ${dg.plan} | Option: ${dg.option} | NAV: ${dg.nav}`);
      const dbFund = await checkDbFund(dg.schemeCode);
      if (dbFund) {
        console.log(`    DB: ID=${dbFund.id}, Status=${dbFund.portfolioStatus}, Holdings=${dbFund.holdings.length}, Plan=${dbFund.planType}, Option=${dbFund.optionType}`);
      } else {
        console.log(`    DB: NOT FOUND in mutual_funds!`);
      }
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
