const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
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

function cleanName(s) {
  return s
    .toLowerCase()
    .replace(/\s*-\s*direct.*$/i, '')
    .replace(/\s*-\s*regular.*$/i, '')
    .replace(/\s*-\s*growth.*$/i, '')
    .replace(/\s*-\s*idcw.*$/i, '')
    .replace(/\s*-\s*dividend.*$/i, '')
    .replace(/\s*-\s*payout.*$/i, '')
    .replace(/\s*-\s*reinvestment.*$/i, '')
    .replace(/\bplan\b/gi, '')
    .replace(/\bfund\b/gi, '')
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function testTerMatching() {
  const csvPath = path.resolve(__dirname, '../data/verified-disclosures/AMFI_TER_Statutory_Data.csv');
  const lines = fs.readFileSync(csvPath, 'utf8').split('\n').filter(Boolean);
  
  const exactMap = new Map(); // cleanName -> entry
  const entries = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    if (cols.length < 12) continue;
    const nsdlCode = cols[0].replace(/^"|"$/g, '');
    const rawSchemeName = cols[1].replace(/^"|"$/g, '');
    const regularTer = parseFloat(cols[6].replace(/^"|"$/g, ''));
    const directTer = parseFloat(cols[11].replace(/^"|"$/g, ''));
    
    if (!isNaN(regularTer) || !isNaN(directTer)) {
      const cleaned = cleanName(rawSchemeName);
      const entry = {
        nsdlCode,
        rawSchemeName,
        cleaned,
        regularTer: isNaN(regularTer) ? null : regularTer,
        directTer: isNaN(directTer) ? null : directTer,
      };
      entries.push(entry);
      if (!exactMap.has(cleaned)) {
        exactMap.set(cleaned, entry);
      }
    }
  }

  console.log(`Parsed ${entries.length} valid statutory TER entries (unique cleaned keys: ${exactMap.size}).`);

  const allDbFunds = await prisma.mutualFund.findMany({
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      expenseRatio: true,
    }
  });

  console.log(`Total funds in DB: ${allDbFunds.length}`);

  let exactMatches = 0;
  let partialMatches = 0;
  let sampleMatches = [];

  for (const fund of allDbFunds) {
    const isDirect = fund.planType.toLowerCase().includes('direct') || fund.schemeName.toLowerCase().includes('direct');
    const cleanedFund = cleanName(fund.schemeName);

    let match = exactMap.get(cleanedFund);
    if (match) {
      exactMatches++;
    } else {
      // Fast word-prefix match or find
      for (let j = 0; j < entries.length; j++) {
        const e = entries[j];
        if (
          (cleanedFund.length > 8 && e.cleaned.length > 8) &&
          (e.cleaned.startsWith(cleanedFund) || cleanedFund.startsWith(e.cleaned))
        ) {
          match = e;
          partialMatches++;
          break;
        }
      }
    }

    if (match) {
      const ter = isDirect ? match.directTer : match.regularTer;
      if (ter !== null && sampleMatches.length < 5) {
        sampleMatches.push({
          schemeCode: fund.schemeCode,
          dbName: fund.schemeName,
          terName: match.rawSchemeName,
          plan: isDirect ? 'Direct' : 'Regular',
          ter,
        });
      }
    }
  }

  console.log(`Exact Matches: ${exactMatches}`);
  console.log(`Partial Matches: ${partialMatches}`);
  console.log(`Total Matched DB schemes: ${exactMatches + partialMatches}`);
  console.log('Sample Matches:', sampleMatches);

  await prisma.$disconnect();
}

testTerMatching().catch(console.error);
