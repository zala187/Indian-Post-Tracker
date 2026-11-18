// Task 24 Comprehensive Dry-Run Validator for 5 Selected AMCs
const { PrismaClient } = require('../node_modules/@prisma/client');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();

async function dryRun() {
  console.log('======================================================================');
  console.log('             TASK 24 AMC INGESTION DRY-RUN AUDIT                      ');
  console.log('  Testing 5 Candidate AMCs: DSP, Quantum, Samco, Zerodha, Helios       ');
  console.log('  READ-ONLY: Zero database writes will occur                           ');
  console.log('======================================================================\n');

  const { adapterRegistry } = await import('../src/scraper/adapters/AdapterRegistry.js');

  const targetAmcCodes = ['dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf'];
  
  // 1. Verify baseline database state
  const existingVerified = await prisma.mutualFund.findMany({
    where: { holdings: { some: {} } },
    select: { schemeCode: true, amc: { select: { code: true } } }
  });
  console.log(`[Safety Baseline] Total currently portfolio-verified funds: ${existingVerified.length}`);
  const verifiedByTargetAmcs = existingVerified.filter(f => targetAmcCodes.includes(f.amc.code));
  console.log(`[Safety Baseline] Verified funds belonging to 5 target AMCs: ${verifiedByTargetAmcs.length} (must be 0)\n`);
  if (verifiedByTargetAmcs.length > 0) {
    throw new Error('Target AMCs already have verified funds! Halting dry run.');
  }

  const dryRunReport = {
    timestamp: new Date().toISOString(),
    reportingMonth: '2026-10-31',
    amcs: {}
  };

  let totalSchemesDiscovered = 0;
  let totalSchemesValidated = 0;
  let totalHoldingsValidated = 0;
  const globalSecuritiesMap = new Map(); // isin -> { name, assetType }

  for (const amcCode of targetAmcCodes) {
    const adapter = adapterRegistry.getAdapterForAmc(amcCode);
    if (!adapter) {
      throw new Error(`Adapter not found for AMC: ${amcCode}`);
    }

    console.log(`----------------------------------------------------------------------`);
    console.log(`Auditing AMC: ${adapter.amcName} [${adapter.amcCode}]`);
    console.log(`Portal: ${adapter.portalUrl} | Disclosures: ${adapter.disclosureUrl}`);
    console.log(`----------------------------------------------------------------------`);

    const discovered = await adapter.discoverSchemes(prisma, { allPlans: true });
    console.log(`  Discovered ${discovered.length} candidate schemes mapped to statutory sources.`);
    totalSchemesDiscovered += discovered.length;

    const amcStats = {
      amcCode,
      amcName: adapter.amcName,
      discoveredCount: discovered.length,
      validatedCount: 0,
      excludedCount: 0,
      holdingsCount: 0,
      sheetReports: {},
      securitiesCount: 0,
      weightRange: { min: 999, max: -999 }
    };

    const sheetCache = new Map();

    for (const item of discovered) {
      const code = item.scheme.schemeCode;
      const cacheKey = `${item.fileName}:${item.sheetName}`;
      let sheetData = sheetCache.get(cacheKey);

      if (!sheetData) {
        const filePath = adapter.getWorkbookPath(item.fileName);
        try {
          const parsed = adapter.parsePortfolio(filePath, {
            sheetName: item.sheetName,
            fileName: item.fileName,
            defaultPortfolioMonth: item.reportingDate,
          });

          const validation = adapter.validateHoldings(parsed.holdings, {
            category: item.scheme.category,
          });

          sheetData = { parsed, validation };
          sheetCache.set(cacheKey, sheetData);

          amcStats.sheetReports[cacheKey] = {
            fileName: item.fileName,
            sheetName: item.sheetName,
            holdingsCount: parsed.holdings.length,
            totalWeight: validation.totalWeight,
            valid: validation.valid,
            reason: validation.reason || null,
            portfolioValueCr: (parsed.holdings.reduce((sum, h) => sum + (h.marketValueInInr || 0), 0) / 10000000).toFixed(2)
          };
        } catch (err) {
          sheetData = {
            parsed: { holdings: [] },
            validation: { valid: false, reason: err.message, totalWeight: 0 }
          };
          sheetCache.set(cacheKey, sheetData);
        }
      }

      const { parsed, validation } = sheetData;
      if (validation.valid) {
        amcStats.validatedCount++;
        totalSchemesValidated++;
        amcStats.holdingsCount += parsed.holdings.length;
        totalHoldingsValidated += parsed.holdings.length;

        if (validation.totalWeight < amcStats.weightRange.min) amcStats.weightRange.min = validation.totalWeight;
        if (validation.totalWeight > amcStats.weightRange.max) amcStats.weightRange.max = validation.totalWeight;

        for (const h of parsed.holdings) {
          if (!globalSecuritiesMap.has(h.isin)) {
            globalSecuritiesMap.set(h.isin, {
              name: h.name,
              assetType: h.assetType,
              sampleAmc: amcCode
            });
          }
        }
      } else {
        amcStats.excludedCount++;
        console.log(`  [EXCLUSION] Scheme ${code} (${item.sheetName}): ${validation.reason}`);
      }
    }

    const uniqueSecuritiesForAmc = new Set();
    for (const data of sheetCache.values()) {
      if (data.validation.valid) {
        data.parsed.holdings.forEach(h => uniqueSecuritiesForAmc.add(h.isin));
      }
    }
    amcStats.securitiesCount = uniqueSecuritiesForAmc.size;

    console.log(`  Valid Schemes: ${amcStats.validatedCount} / ${amcStats.discoveredCount}`);
    console.log(`  Unique Sheets/Files Parsed: ${sheetCache.size}`);
    console.log(`  Distinct Securities: ${amcStats.securitiesCount}`);
    console.log(`  Portfolio Weight Range: ${amcStats.weightRange.min.toFixed(2)}% - ${amcStats.weightRange.max.toFixed(2)}%`);
    console.log(`  Total Holdings to Ingest: ${amcStats.holdingsCount}\n`);

    dryRunReport.amcs[amcCode] = amcStats;
  }

  console.log('======================================================================');
  console.log('                    OVERALL DRY-RUN SUMMARY                           ');
  console.log('======================================================================');
  console.log(`Total Schemes Discovered: ${totalSchemesDiscovered}`);
  console.log(`Total Schemes Validated:  ${totalSchemesValidated}`);
  console.log(`Total Holdings to Ingest: ${totalHoldingsValidated}`);
  console.log(`Total Unique Securities:  ${globalSecuritiesMap.size}`);
  
  // Asset type distribution of securities
  const assetTypes = {};
  for (const s of globalSecuritiesMap.values()) {
    assetTypes[s.assetType] = (assetTypes[s.assetType] || 0) + 1;
  }
  console.log('Securities by Asset Type:', assetTypes);

  // ISIN validation audit
  let standardIsins = 0;
  let syntheticIsins = 0;
  for (const isin of globalSecuritiesMap.keys()) {
    if (/^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(isin)) {
      standardIsins++;
    } else if (isin.startsWith('SYN-')) {
      syntheticIsins++;
    }
  }
  console.log(`Standard 12-char ISINs:   ${standardIsins}`);
  console.log(`Synthetic ISINs:          ${syntheticIsins}`);

  // Write dry run report to file
  const reportPath = path.resolve('backend/data/backups/task24_dry_run_results.json');
  fs.writeFileSync(reportPath, JSON.stringify(dryRunReport, null, 2));
  console.log(`\nDry run results written to ${reportPath}`);
}

dryRun().catch(err => {
  console.error('Dry run failed:', err);
  process.exit(1);
}).finally(() => prisma.$disconnect());
