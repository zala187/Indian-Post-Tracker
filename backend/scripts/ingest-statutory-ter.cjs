// Statutory AMFI TER Ingestion Script
// Source: AMFI Statutory Daily/Monthly TER Disclosure Feed
// Mandated under SEBI MF Regulations 66(7) & 66(9)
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

async function ingestStatutoryTer() {
  console.log('=== Ingesting Statutory AMFI TER Disclosures into mf_tracker_v2 ===\n');

  const csvPath = path.resolve(__dirname, '../data/verified-disclosures/AMFI_TER_Statutory_Data.csv');
  if (!fs.existsSync(csvPath)) {
    throw new Error(`TER disclosure file not found at ${csvPath}`);
  }

  const lines = fs.readFileSync(csvPath, 'utf8').split('\n').filter(Boolean);
  const exactMap = new Map();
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

  console.log(`Parsed ${entries.length} valid statutory TER entries (unique schemes: ${exactMap.size}).`);

  const allFunds = await prisma.mutualFund.findMany({
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      expenseRatio: true,
    },
  });

  console.log(`Total mutual funds in database: ${allFunds.length}`);

  let updatedCount = 0;
  let directCount = 0;
  let regularCount = 0;
  const updates = [];

  for (const fund of allFunds) {
    const isDirect = fund.planType.toLowerCase().includes('direct') || fund.schemeName.toLowerCase().includes('direct');
    const cleanedFund = cleanName(fund.schemeName);

    let match = exactMap.get(cleanedFund);
    if (!match) {
      for (let j = 0; j < entries.length; j++) {
        const e = entries[j];
        if (
          cleanedFund.length > 8 &&
          e.cleaned.length > 8 &&
          (e.cleaned.startsWith(cleanedFund) || cleanedFund.startsWith(e.cleaned))
        ) {
          match = e;
          break;
        }
      }
    }

    if (match) {
      const ter = isDirect ? match.directTer : match.regularTer;
      if (ter !== null) {
        updates.push({
          id: fund.id,
          schemeCode: fund.schemeCode,
          expenseRatio: ter,
          isDirect,
        });
      }
    }
  }

  console.log(`Matched ${updates.length} schemes for authentic TER update.`);

  // Execute updates in batches of 200
  const BATCH_SIZE = 200;
  for (let i = 0; i < updates.length; i += BATCH_SIZE) {
    const batch = updates.slice(i, i + BATCH_SIZE);
    await prisma.$transaction(
      batch.map((u) =>
        prisma.mutualFund.update({
          where: { id: u.id },
          data: { expenseRatio: u.expenseRatio },
        })
      )
    );
    for (const u of batch) {
      if (u.isDirect) directCount++;
      else regularCount++;
      updatedCount++;
    }
    if ((i + BATCH_SIZE) % 1000 === 0 || i + BATCH_SIZE >= updates.length) {
      console.log(`  Updated ${Math.min(i + BATCH_SIZE, updates.length)} / ${updates.length} schemes...`);
    }
  }

  console.log('\n=== Ingestion Summary ===');
  console.log(`Total Schemes Updated with Authentic TER: ${updatedCount}`);
  console.log(`  - Direct Plan Schemes: ${directCount}`);
  console.log(`  - Regular Plan Schemes: ${regularCount}`);

  // Query final count of funds with expenseRatio in DB
  const finalTerCount = await prisma.mutualFund.count({
    where: { expenseRatio: { not: null } },
  });
  console.log(`Database verification: ${finalTerCount} / ${allFunds.length} mutual funds now have authentic TER populated!`);

  await prisma.$disconnect();
}

ingestStatutoryTer().catch(console.error);
