// Monthly Portfolio Sync Orchestrator
// Usage: node scripts/monthly-sync.js [--dry-run] [--limit=5] [--month=2026-10-31] [--retry] [--scheme=122639] [--schemes=122639,118668,...] [--all]
//   --all   Syncs EVERY scheme that has a configured disclosure source (static registry + DB schemes
//           not marked PORTFOLIO_UNAVAILABLE). Without --limit there is no cap; --all --limit=N caps it.
//   Default (no flags) is the 5-scheme safety cohort.
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { assertTestDatabase } from '../src/utils/testDatabaseGuard.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.resolve(__dirname, '..');

dotenv.config({ path: path.resolve(backendDir, '.env') });

// Mandatory fail-closed isolated database guard (cannot be bypassed via CLI flags or env fallbacks)
const verifiedTarget = assertTestDatabase(process.env.APP_DATABASE_URL, 'monthly-sync.js');
process.env.APP_DATABASE_URL = verifiedTarget.rawUrl;

const { default: prisma } = await import('../src/prisma.js');
const { getAmfiMasterMap } = await import('../src/scraper/amfiFeed.js');
const { resolveSchemeSource, resolveSchemeSourceAsync, VERIFIED_SOURCES } = await import('../src/scraper/sourceRegistry.js');
const { selectAllTargetCodes } = await import('./lib/select-all-targets.js');
const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');
const { ingestFundHoldingsSnapshot, logSyncFailure } = await import('../src/scraper/ingestionService.js');
const {
  ELIGIBLE_RETRY_CANDIDATES,
  INELIGIBLE_FAILED_CANDIDATES,
  ALL_FAILED_CANDIDATES,
} = await import('../src/services/retryIngestionService.js');

const logsDir = path.resolve(backendDir, 'logs');
const lockFilePath = path.resolve(backendDir, 'monthly-sync.lock');

if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// ----------------------------------------------------------------------------
// 1. Process Concurrency Locking (Prevents Overlapping Sync Executions)
// ----------------------------------------------------------------------------
function isPidAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === 'EPERM'; // Process exists but caller lacks permission to signal
  }
}

function acquireLock() {
  if (fs.existsSync(lockFilePath)) {
    try {
      const lockData = JSON.parse(fs.readFileSync(lockFilePath, 'utf8'));
      if (lockData.pid && isPidAlive(lockData.pid)) {
        console.error('\n======================================================================');
        console.error(' [LOCK ERROR] OVERLAPPING SYNC EXECUTION PREVENTED                    ');
        console.error('======================================================================');
        console.error(` An active monthly sync process is already running:`);
        console.error(`   - PID:        ${lockData.pid}`);
        console.error(`   - Started At: ${lockData.startedAt}`);
        console.error(`   - Host:       ${lockData.host || 'localhost'}`);
        console.error(`   - User:       ${lockData.user || 'Unknown'}`);
        console.error(`   - Arguments:  ${(lockData.args || []).join(' ')}`);
        console.error(' Aborting current execution to prevent database transaction concurrency.');
        console.error('======================================================================\n');
        return false;
      } else {
        console.warn(`[Lock Warning] Found stale lockfile from dead PID ${lockData.pid}. Reclaiming lock.`);
        fs.unlinkSync(lockFilePath);
      }
    } catch {
      try { fs.unlinkSync(lockFilePath); } catch {}
    }
  }

  const lockContent = {
    pid: process.pid,
    startedAt: new Date().toISOString(),
    args: process.argv.slice(2),
    user: process.env.USERNAME || process.env.USER || 'SYSTEM',
    host: os.hostname(),
  };

  fs.writeFileSync(lockFilePath, JSON.stringify(lockContent, null, 2), 'utf8');
  return true;
}

function releaseLock() {
  try {
    if (fs.existsSync(lockFilePath)) {
      const lockData = JSON.parse(fs.readFileSync(lockFilePath, 'utf8'));
      if (lockData.pid === process.pid) {
        fs.unlinkSync(lockFilePath);
      }
    }
  } catch {}
}

// Ensure cleanup on unexpected exit signals
process.on('SIGINT', () => {
  releaseLock();
  process.exit(130);
});
process.on('SIGTERM', () => {
  releaseLock();
  process.exit(143);
});

// ----------------------------------------------------------------------------
// 2. Command Line Arguments Parsing
// ----------------------------------------------------------------------------
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    dryRun: false,
    limit: 5, // Default safety limit
    limitExplicit: false,
    retryOnly: false,
    schemeCode: null,
    schemeCodes: null,
    portfolioMonth: null, // e.g. '2026-09-30' or '2026-10-31'
    all: false,
  };

  for (const arg of args) {
    if (arg === '--dry-run' || arg === '--test') {
      options.dryRun = true;
    } else if (arg === '--retry') {
      options.retryOnly = true;
    } else if (arg === '--all') {
      options.all = true;
    } else if (arg.startsWith('--limit=')) {
      const val = parseInt(arg.split('=')[1], 10);
      if (!isNaN(val) && val > 0) {
        options.limit = val;
        options.limitExplicit = true;
      }
    } else if (arg.startsWith('--scheme=')) {
      options.schemeCode = arg.split('=')[1].trim();
    } else if (arg.startsWith('--schemes=')) {
      options.schemeCodes = arg.split('=')[1].split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg.startsWith('--month=')) {
      options.portfolioMonth = arg.split('=')[1].trim();
    }
  }

  // --all removes the default 5-scheme safety cap unless the operator passed an explicit --limit
  if (options.all && !options.limitExplicit) {
    options.limit = Number.POSITIVE_INFINITY;
  }

  return options;
}

// Cohort 1: Verified September 30, 2026 Schemes
const DEFAULT_SEP_COHORT = [
  '122639', // Parag Parikh Flexi Cap Fund - Direct Plan - Growth (PPFAS)
  '118668', // Nippon India Growth Mid Cap Fund - Direct Plan - Growth (Nippon India)
  '118989', // HDFC Mid-Cap Opportunities Fund - Direct Plan - Growth (HDFC)
  '119598', // SBI Large Cap Fund / Bluechip - Direct Plan - Growth (SBI)
  '119018', // HDFC Top 100 Fund (Large Cap) - Direct Plan - Growth (HDFC)
];

// Cohort 2: Verified October 31, 2026 Schemes
const DEFAULT_OCT_COHORT = [
  '144646', // DSP Corporate Bond Fund - Direct Plan - Growth (DSP)
  '119084', // DSP Credit Risk Fund - Direct Plan - Growth (DSP)
  '153905', // Zerodha CASE Nifty 50 ETF (Zerodha - Known statutory weight variance test)
  '149348', // Quantum Liquid Fund - Direct Plan - Growth (Quantum)
  '150821', // Samco Flexi Cap Fund - Direct Plan - Growth (Samco)
];

// ----------------------------------------------------------------------------
// 3. Main Monthly Sync Execution Workflow
// ----------------------------------------------------------------------------
async function runMonthlySync() {
  const options = parseArgs();
  const startTime = Date.now();
  const sessionTimestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const sessionLogFile = path.join(logsDir, `monthly-sync-${sessionTimestamp}.log`);
  const logStream = fs.createWriteStream(sessionLogFile, { flags: 'a' });

  function log(msg = '') {
    console.log(msg);
    logStream.write(`${msg}\n`);
  }
  function logWarn(msg = '') {
    console.warn(msg);
    logStream.write(`[WARN] ${msg}\n`);
  }
  function logError(msg = '') {
    console.error(msg);
    logStream.write(`[ERROR] ${msg}\n`);
  }

  // Acquire concurrency lock
  if (!acquireLock()) {
    logStream.end();
    process.exit(2);
  }

  try {
    log('======================================================================');
    log('   INDIAN MUTUAL FUND TRACKER: MONTHLY PORTFOLIO & NAV SYNC          ');
    log(`   Execution Mode:    ${options.dryRun ? 'DRY-RUN / TEST (READ-ONLY)' : 'LIVE IMPORT / PRODUCTION'}`);
    log(`   Portfolio Month:   ${options.portfolioMonth || 'Auto-Detect (Sep/Oct 2026)'}`);
    log(`   Batch Limit:       ${Number.isFinite(options.limit) ? options.limit : 'None (--all)'}`);
    log(`   Retry Filter:      ${options.retryOnly ? 'STRICTLY ELIGIBLE CANDIDATES ONLY' : 'Standard Ingestion'}`);
    log(`   Target Scheme(s):  ${options.schemeCode || (options.schemeCodes ? options.schemeCodes.join(', ') : (options.all ? 'ALL schemes with a configured source' : 'Default Cohort'))}`);
    log(`   Timestamp (UTC):   ${new Date().toISOString()}`);
    log(`   Log Destination:   ${sessionLogFile}`);
    log('======================================================================\n');

    // ------------------------------------------------------------------------
    // STEP 1: Download / Verify AMFI Master NAV Feed
    // ------------------------------------------------------------------------
    log('[Step 1/3] Ingesting AMFI Master NAV Feed (REQ-33)...');
    let amfiMap = new Map();
    try {
      amfiMap = await getAmfiMasterMap({ timeout: 25000 });
      log(`  ✓ AMFI Master Feed active: ${amfiMap.size} genuine schemes indexed.`);
    } catch (err) {
      logWarn(`Could not download live AMFI feed: ${err.message}. Proceeding with registered scheme data.`);
    }

    // ------------------------------------------------------------------------
    // STEP 2: Determine Target Schemes & Apply Strict Retry/Safety Filters
    // ------------------------------------------------------------------------
    let targetCodes = [];
    const blockedCandidatesReport = [];

    if (options.schemeCodes && options.schemeCodes.length > 0) {
      targetCodes = options.schemeCodes;
    } else if (options.schemeCode) {
      targetCodes = [options.schemeCode];
    } else if (options.retryOnly) {
      log('\n[Step 2/3] Evaluating Failed Sync Candidates Against Statutory Retry Rules...');

      // Strictly evaluate against verified retry candidates
      const eligibleCodes = ELIGIBLE_RETRY_CANDIDATES.map((c) => c.schemeCode);
      targetCodes = eligibleCodes.slice(0, options.limit);

      log(`  ✓ Eligible for Retry (${ELIGIBLE_RETRY_CANDIDATES.length} candidates):`);
      for (const el of ELIGIBLE_RETRY_CANDIDATES) {
        log(`    - [Scheme ${el.schemeCode}] ${el.candidateName} (${el.amcName})`);
        log(`      Reason: ${el.resolutionNote}`);
      }

      log(`\n  ✗ Ineligible / Blocked Candidates (${INELIGIBLE_FAILED_CANDIDATES.length} candidates):`);
      for (const inel of INELIGIBLE_FAILED_CANDIDATES) {
        log(`    - [Scheme ${inel.schemeCode}] ${inel.candidateName} (${inel.amcName})`);
        log(`      Blocked Stage:  ${inel.rejectionStage}`);
        log(`      Blocked Reason: ${inel.rejectionReason}`);
        blockedCandidatesReport.push({
          schemeCode: inel.schemeCode,
          name: inel.candidateName,
          status: 'BLOCKED_STATUTORY_VARIANCE',
          stage: inel.rejectionStage,
          reason: inel.rejectionReason,
        });
      }
    } else if (options.all) {
      log('\n[Step 2/3] Building full target list (--all): static registry + database schemes with a source...');
      const selection = await selectAllTargetCodes({
        prisma,
        verifiedSources: VERIFIED_SOURCES,
        amfiMap,
        limit: options.limit,
      });
      targetCodes = selection.codes;
      const st = selection.stats;
      log(`  ✓ Static registry schemes:        ${st.registryCount}`);
      log(`  ✓ Database schemes with source:   ${st.dbCount}`);
      log(`  ✓ Unique schemes queued:          ${st.selectedCount} (of ${st.uniqueCount} with a source)`);
      if (st.amfiMasterCount > 0) {
        log(`  ℹ AMFI master lists ${st.amfiMasterCount} schemes; ~${st.amfiWithoutSourceCount} have no disclosure source and are skipped (not logged as failures).`);
      }
    } else if (options.portfolioMonth === '2026-10-31') {
      targetCodes = DEFAULT_OCT_COHORT.slice(0, options.limit);
    } else {
      targetCodes = DEFAULT_SEP_COHORT.slice(0, options.limit);
    }

    log(`\n[Step 2/3] Processing ${targetCodes.length} target schemes${options.all && !options.limitExplicit ? ' (--all: no cap)' : ' (Safety Limit Applied)'}...`);

    const results = {
      attempted: targetCodes.length,
      success: 0,
      simulated: 0,
      blocked: blockedCandidatesReport.length,
      unavailable: 0,
      failed: 0,
      totalHoldingsProcessed: 0,
      details: [...blockedCandidatesReport],
    };

    // ------------------------------------------------------------------------
    // STEP 3: Ingest or Validate Each Scheme with Polite Pacing (400ms delay)
    // ------------------------------------------------------------------------
    for (let i = 0; i < targetCodes.length; i++) {
      const code = targetCodes[i];
      const amfiRecord = amfiMap.get(code);
      log(`------------------------------------------------------------`);
      log(`[${i + 1}/${targetCodes.length}] Evaluating Scheme Code: ${code}`);

      // 1. Resolve source via dynamic AMC adapters
      let sourceResolution = await resolveSchemeSourceAsync(code, prisma);
      if (sourceResolution.status !== 'VERIFIED_SOURCE_AVAILABLE') {
        // Fallback to static registry
        sourceResolution = resolveSchemeSource(code);
      }

      if (sourceResolution.status !== 'VERIFIED_SOURCE_AVAILABLE') {
        log(`  ✗ Status: UNAVAILABLE (${sourceResolution.status})`);
        log(`    Reason: ${sourceResolution.reason}`);

        if (!options.dryRun) {
          await logSyncFailure({
            schemeCode: code,
            portfolioMonth: options.portfolioMonth || '2026-09-30',
            status: sourceResolution.status,
            reason: sourceResolution.reason,
          });
        }

        results.unavailable++;
        results.details.push({
          schemeCode: code,
          name: amfiRecord?.schemeName || `Scheme ${code}`,
          status: sourceResolution.status,
          reason: sourceResolution.reason,
          holdingsCount: 0,
          source: 'None',
        });
        continue;
      }

      const { config, filePath } = sourceResolution;
      log(`  ✓ Source Identified: ${config.fileName}`);
      log(`    Official URL:     ${config.officialUrl}`);
      log(`    Target Worksheet: ${config.sheetName || 'Default'}`);

      try {
        const parseStartTime = Date.now();
        const effectiveMonth = options.portfolioMonth || config.defaultPortfolioMonth || '2026-09-30';

        // 2. Parse workbook sheet
        const parsed = parseDisclosureWorkbook(filePath, {
          sheetName: config.sheetName,
          defaultPortfolioMonth: effectiveMonth,
        });

        // 3. Validate Reporting Month
        const disclosedMonth = parsed.metadata.disclosureDate || effectiveMonth;
        log(`    Parsed:           ${parsed.holdings.length} holdings | Reporting Month: ${disclosedMonth}`);

        // 4. Validate Portfolio Weights & Sum of Weights
        const sumWeights = parsed.holdings.reduce((sum, h) => sum + (h.percentageOfNav || 0), 0);
        const weightSumRounded = Math.round(sumWeights * 1000) / 1000;
        log(`    Portfolio Weight: Sum = ${weightSumRounded.toFixed(3)}%`);

        // Statutory tolerance check: 99.0% to 101.5%
        if (weightSumRounded < 99.0 || weightSumRounded > 101.5) {
          const varianceMsg = `Holding weights sum to ${weightSumRounded.toFixed(2)}%, which deviates from statutory tolerance (99.0% - 101.5%). Rejected to preserve data safety.`;
          log(`  ✗ BLOCKED: ${varianceMsg}`);

          if (!options.dryRun) {
            await logSyncFailure({
              schemeCode: code,
              portfolioMonth: disclosedMonth,
              status: 'FAILED',
              reason: varianceMsg,
              sourceUrl: config.officialUrl,
            });
          }

          results.blocked++;
          results.details.push({
            schemeCode: code,
            name: config.schemeName || amfiRecord?.schemeName,
            status: 'BLOCKED_WEIGHT_VARIANCE',
            reason: varianceMsg,
            holdingsCount: parsed.holdings.length,
            sumWeights: weightSumRounded,
            source: config.fileName,
          });
          continue;
        }

        // 5. Ingestion or Dry-Run Validation
        if (options.dryRun) {
          log(`  ✓ [DRY-RUN SIMULATION] Scheme ${code} validated with zero database mutations:`);
          log(`    - AMC:            ${config.amcName}`);
          log(`    - Name:           ${config.schemeName || amfiRecord?.schemeName}`);
          log(`    - Holdings Count: ${parsed.holdings.length}`);
          log(`    - AUM Disclosed:  ₹${parsed.metadata.disclosedAumCrores || config.aumCrores || 'N/A'} Cr`);
          log(`    - Benchmark:      ${parsed.metadata.benchmark || config.benchmark || 'N/A'}`);
          log(`    - Valid ISINs:    ${parsed.holdings.filter((h) => h.isin).length}`);
          log(`    - DB Mutation:    SKIPPED (Read-Only Safety Mode)`);

          results.simulated++;
          results.totalHoldingsProcessed += parsed.holdings.length;
          results.details.push({
            schemeCode: code,
            name: config.schemeName || amfiRecord?.schemeName,
            status: 'SIMULATED_SUCCESS',
            holdingsCount: parsed.holdings.length,
            portfolioMonth: disclosedMonth,
            source: config.fileName,
          });
        } else {
          // Guard: never downgrade a newer snapshot or needlessly re-ingest an identical/older month
          const existingFund = await prisma.mutualFund.findUnique({
            where: { schemeCode: code },
            select: { id: true, schemeName: true },
          });
          if (existingFund) {
            const latestHolding = await prisma.fundHolding.findFirst({
              where: { mutualFundId: existingFund.id },
              orderBy: { portfolioMonth: 'desc' },
              select: { portfolioMonth: true },
            });
            if (latestHolding) {
              const latestIso = latestHolding.portfolioMonth.toISOString().slice(0, 10);
              if (disclosedMonth <= latestIso) {
                log(`  ↷ SKIPPED (Up-To-Date / No-Downgrade): Scheme ${code} already has ${latestIso} >= ${disclosedMonth}.`);
                results.details.push({
                  schemeCode: code,
                  name: existingFund.schemeName,
                  status: 'SKIPPED_UP_TO_DATE',
                  holdingsCount: 0,
                  portfolioMonth: latestIso,
                  source: config.fileName,
                });
                continue;
              }
            }
          }

          // LIVE ISOLATED INGESTION (Guarded by assertTestDatabase)
          const ingestionRes = await ingestFundHoldingsSnapshot({
            schemeCode: code,
            amcCode: config.amcCode,
            amcName: config.amcName,
            schemeName: config.schemeName || amfiRecord?.schemeName,
            category: config.category || amfiRecord?.category,
            portfolioMonth: disclosedMonth,
            holdings: parsed.holdings,
            aumCrores: parsed.metadata.disclosedAumCrores !== null ? parsed.metadata.disclosedAumCrores : config.aumCrores,
            expenseRatio: config.expenseRatio !== undefined ? config.expenseRatio : null,
            fundManager: config.fundManager || null,
            benchmark: parsed.metadata.benchmark || config.benchmark || null,
            exitLoad: config.exitLoad || null,
            turnoverRatio: parsed.metadata.turnoverRatio !== undefined ? parsed.metadata.turnoverRatio : null,
            planType: config.planType || 'Direct',
            optionType: config.optionType || 'Growth',
            isin: config.isin || amfiRecord?.isin || null,
            portfolioStatus: 'PORTFOLIO_VERIFIED',
            sourceUrl: config.officialUrl,
            fileName: config.fileName,
            sheetName: config.sheetName,
            sourceType: 'OFFICIAL_AMC_DISCLOSURE',
            executionTimeMs: Date.now() - parseStartTime,
          });

          log(`  ✓ DB Committed: ${ingestionRes.holdingsCount} holdings committed into ${verifiedTarget.databaseName}.`);
          results.success++;
          results.totalHoldingsProcessed += ingestionRes.holdingsCount;
          results.details.push({
            schemeCode: code,
            name: ingestionRes.schemeName,
            status: 'SUCCESS',
            holdingsCount: ingestionRes.holdingsCount,
            portfolioMonth: ingestionRes.portfolioMonth,
            source: config.officialUrl,
          });
        }
      } catch (err) {
        logError(`  ✗ Ingestion Error: ${err.message}`);
        if (!options.dryRun) {
          await logSyncFailure({
            schemeCode: code,
            status: 'FAILED',
            reason: err.message,
            sourceUrl: config.officialUrl,
          });
        }
        results.failed++;
        results.details.push({
          schemeCode: code,
          name: config.schemeName,
          status: 'FAILED',
          reason: err.message,
          holdingsCount: 0,
          source: config.officialUrl,
        });
      }

      // Polite pacing delay (400ms between schemes, REQ-45)
      if (i < targetCodes.length - 1) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }

    // ------------------------------------------------------------------------
    // STEP 4: Comprehensive Audit Reporting
    // ------------------------------------------------------------------------
    const durationSec = ((Date.now() - startTime) / 1000).toFixed(2);
    log('\n======================================================================');
    log('   MONTHLY SYNC BATCH EXECUTION AUDIT SUMMARY                        ');
    log('======================================================================');
    log(`Execution Duration:         ${durationSec}s`);
    log(`Schemes Attempted:          ${results.attempted}`);
    log(`Schemes Succeeded (Live):   ${results.success}`);
    log(`Schemes Simulated (DryRun): ${results.simulated}`);
    log(`Schemes Blocked (Safety):   ${results.blocked}`);
    log(`Schemes Unavailable:        ${results.unavailable}`);
    log(`Schemes Failed:             ${results.failed}`);
    log(`Total Holdings Evaluated:   ${results.totalHoldingsProcessed}`);
    log('----------------------------------------------------------------------');

    for (const d of results.details) {
      log(`- [${d.status}] Scheme ${d.schemeCode}: ${d.name}`);
      if (d.status === 'SUCCESS' || d.status === 'SIMULATED_SUCCESS') {
        log(`    Holdings: ${d.holdingsCount} | Month: ${d.portfolioMonth} | Source: ${d.source}`);
      } else {
        log(`    Reason: ${d.reason}`);
      }
    }

    // Read current database inventory
    const [totalAmcs, totalFunds, totalSecurities, totalHoldings, totalLogs, verifiedFunds] = await Promise.all([
      prisma.amc.count(),
      prisma.mutualFund.count(),
      prisma.security.count(),
      prisma.fundHolding.count(),
      prisma.batchSyncLog.count(),
      prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
    ]);

    const activeDbName = (process.env.APP_DATABASE_URL || '').split('/').pop()?.split('?')[0] || 'mf_tracker_task4_isolated';
    log('\n----------------------------------------------------------------------');
    log(`CURRENT DATABASE INVENTORY (${activeDbName}):`);
    log(`  - Registered AMCs:        ${totalAmcs}`);
    log(`  - Total Master Schemes:   ${totalFunds}`);
    log(`  - Verified Funds:         ${verifiedFunds}`);
    log(`  - Master Securities:      ${totalSecurities}`);
    log(`  - Total Fund Holdings:    ${totalHoldings}`);
    log(`  - Batch Audit Log Rows:   ${totalLogs}`);
    log(`  - Database Mutation:      ${options.dryRun ? 'NONE (Read-Only Safe Mode)' : 'UPDATED'}`);
    log('======================================================================\n');

    // Final exit condition
    if (results.failed > 0) {
      process.exitCode = 1;
    } else {
      process.exitCode = 0;
    }
  } catch (err) {
    logError(`Fatal sync orchestrator error: ${err.message}`);
    process.exitCode = 1;
  } finally {
    releaseLock();
    logStream.end();
    await prisma.$disconnect();
  }
}

runMonthlySync();
