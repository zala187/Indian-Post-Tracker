const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeName(name) {
  return name
    .toLowerCase()
    .replace(/\s*-\s*direct\s*plan.*$/i, '')
    .replace(/\s*-\s*regular\s*plan.*$/i, '')
    .replace(/\s*-\s*direct.*$/i, '')
    .replace(/\s*-\s*regular.*$/i, '')
    .replace(/\s*-\s*growth.*$/i, '')
    .replace(/\s*-\s*idcw.*$/i, '')
    .replace(/\s*-\s*dividend.*$/i, '')
    .replace(/\bplan\b/gi, '')
    .replace(/\bfund\b/gi, '')
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function testTerCoverage() {
  const csvPath = path.resolve('backend/data/verified-disclosures/AMFI_TER_Statutory_Data.csv');
  const lines = fs.readFileSync(csvPath, 'utf8').split('\n').filter(Boolean);

  const terMap = new Map(); // normalizedName -> { directTer, regularTer, rawName }
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    if (cols.length < 12) continue;
    const rawName = cols[1].replace(/^"|"$/g, '');
    const regularTer = parseFloat(cols[6].replace(/^"|"$/g, ''));
    const directTer = parseFloat(cols[11].replace(/^"|"$/g, ''));
    const norm = normalizeName(rawName);
    if (!isNaN(regularTer) || !isNaN(directTer)) {
      terMap.set(norm, {
        rawName,
        regularTer: isNaN(regularTer) ? null : regularTer,
        directTer: isNaN(directTer) ? null : directTer,
      });
    }
  }

  console.log(`Loaded ${terMap.size} unique statutory TER entries.`);

  const dbFunds = await prisma.mutualFund.findMany({
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      expenseRatio: true,
      portfolioStatus: true,
      amc: { select: { code: true } }
    }
  });

  let matchCount = 0;
  let alreadyHasTer = 0;
  let canEnrich = 0;
  let sampleEnrich = [];

  for (const fund of dbFunds) {
    const norm = normalizeName(fund.schemeName);
    const entry = terMap.get(norm);
    if (entry) {
      matchCount++;
      const isDirect = fund.planType.toLowerCase().includes('direct') || fund.schemeName.toLowerCase().includes('direct');
      const applicableTer = isDirect ? entry.directTer : entry.regularTer;
      if (fund.expenseRatio !== null) {
        alreadyHasTer++;
      } else if (applicableTer !== null) {
        canEnrich++;
        if (sampleEnrich.length < 10) {
          sampleEnrich.push({
            code: fund.schemeCode,
            name: fund.schemeName,
            plan: fund.planType,
            oldTer: fund.expenseRatio,
            newTer: applicableTer,
            sourceName: entry.rawName
          });
        }
      }
    }
  }

  console.log(`Total funds in DB: ${dbFunds.length}`);
  console.log(`Matched with statutory TER source: ${matchCount}`);
  console.log(`Already had TER: ${alreadyHasTer}`);
  console.log(`Can be enriched with authentic TER: ${canEnrich}`);
  console.log('Sample enrichments:', sampleEnrich);
}

testTerCoverage().catch(console.error).finally(() => prisma.$disconnect());
