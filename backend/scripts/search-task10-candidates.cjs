const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const navAllPath = path.resolve(__dirname, '../data/verified-disclosures/NAVAll.txt');
const navAllContent = fs.readFileSync(navAllPath, 'utf8');
const navLines = navAllContent.split('\n');

function searchNavAll(query) {
  const q = query.toLowerCase();
  const results = [];
  for (const line of navLines) {
    if (!line.includes(';')) continue;
    const parts = line.split(';');
    const schemeName = parts[3] || '';
    const plan = parts[4] || '';
    const option = parts[5] || '';
    if (schemeName.toLowerCase().includes(q)) {
      results.push({
        code: parts[0]?.trim(),
        isin: parts[1]?.trim(),
        name: schemeName.trim(),
        plan: plan.trim(),
        option: option.trim(),
        nav: parts[6]?.trim(),
        navDate: parts[7]?.trim()
      });
    }
  }
  return results;
}

async function checkCandidates() {
  console.log('=== SEARCHING AMFI NAVAll.txt & DATABASE mf_tracker_v2 ===\n');

  const searches = [
    { title: 'Capitalmind Flexi Cap', q: 'Capitalmind Flexi Cap' },
    { title: 'Motilal Nasdaq 100 FoF', q: 'Motilal Oswal Nasdaq 100' },
    { title: 'Nippon India Small Cap', q: 'Nippon India Small Cap Fund' },
    { title: 'Nippon India Large Cap', q: 'Nippon India Large Cap Fund' },
    { title: 'Nippon India Multi Cap', q: 'Nippon India Multi Cap Fund' },
    { title: 'Nippon India Banking', q: 'Nippon India Banking' },
    { title: 'Nippon India Pharma', q: 'Nippon India Pharma' },
  ];

  for (const s of searches) {
    console.log(`--- ${s.title} ---`);
    const amfiMatches = searchNavAll(s.q);
    const directGrowth = amfiMatches.filter(m => 
      m.plan.toLowerCase().includes('direct') && 
      m.option.toLowerCase().includes('growth')
    );
    console.log(`  AMFI Direct Growth Matches (${directGrowth.length}):`);
    for (const m of directGrowth) {
      console.log(`    AMFI Code: ${m.code} | Name: "${m.name}" | Plan: ${m.plan} | Option: ${m.option} | ISIN: ${m.isin} | NAV: ${m.nav}`);
      const dbFund = await prisma.mutualFund.findUnique({
        where: { schemeCode: m.code },
        include: { amc: true, _count: { select: { holdings: true } } }
      });
      if (dbFund) {
        console.log(`      -> In DB: [${dbFund.schemeCode}] "${dbFund.schemeName}" | AMC: ${dbFund.amc.name} | Holdings: ${dbFund._count.holdings} | Status: ${dbFund.portfolioStatus}`);
      } else {
        console.log(`      -> NOT IN DB`);
      }
    }
  }
}

checkCandidates().finally(() => prisma.$disconnect());
