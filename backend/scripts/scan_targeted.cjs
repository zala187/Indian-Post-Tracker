const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function scanTargeted() {
  const amcs = await prisma.amc.findMany();
  const dir = 'backend/data/verified-disclosures';
  const files = fs.readdirSync(dir);

  console.log(`Checking files against their corresponding AMC's unavailable schemes...\n`);

  for (const file of files) {
    if (!file.endsWith('.xlsx') && !file.endsWith('.xls')) continue;

    // Determine AMC
    let targetAmc = null;
    for (const a of amcs) {
      const codePart = a.code.replace('-mf', '').toLowerCase();
      const namePart = a.name.toLowerCase().split(' ')[0];
      const lowerFile = file.toLowerCase();
      if (lowerFile.startsWith(`${a.id}_`) || lowerFile.includes(codePart) || lowerFile.includes(namePart)) {
        targetAmc = a;
        break;
      }
    }

    if (!targetAmc) continue;

    // Get unavailable schemes for this AMC
    const unavSchemes = await prisma.mutualFund.findMany({
      where: { amcId: targetAmc.id, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
      select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true }
    });

    if (unavSchemes.length === 0) continue;

    // Inspect sheets
    try {
      const wb = xlsx.readFile(path.join(dir, file));
      const matches = [];

      for (const s of wb.SheetNames) {
        if (['Index', 'Contents', 'Summary'].includes(s)) continue;
        const ws = wb.Sheets[s];
        const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
        const textSample = rows.slice(0, 5).flat().filter(Boolean).join(' ').toLowerCase();

        for (const u of unavSchemes) {
          const uClean = u.schemeName.toLowerCase()
            .replace(targetAmc.name.toLowerCase(), '')
            .replace(/^[^a-z0-9]+/i, '')
            .trim();
          
          if (uClean.length > 5 && (textSample.includes(uClean) || s.toLowerCase().includes(uClean))) {
            matches.push({ sheet: s, scheme: u });
          }
        }
      }

      if (matches.length > 0) {
        console.log(`File: ${file} -> AMC [${targetAmc.id}] ${targetAmc.name}`);
        console.log(`  Matched ${matches.length} unavailable schemes:`);
        matches.forEach(m => console.log(`    - [${m.scheme.id}] ${m.scheme.schemeCode} | ${m.scheme.schemeName} (${m.scheme.planType} ${m.scheme.optionType}) on Sheet: ${m.sheet}`));
      }
    } catch (e) {
      // ignore read error
    }
  }

  await prisma.$disconnect();
}

scanTargeted().catch(console.error);
