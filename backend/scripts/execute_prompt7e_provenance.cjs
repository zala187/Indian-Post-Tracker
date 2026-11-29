// PROMPT 7E: Controlled Baroda Provenance Correction Execution Script
// Target Database: mf_tracker_task4_isolated ONLY
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const { assertTestDatabase } = require('../src/utils/testDatabaseGuard.cjs');

// Enforce fail-closed test isolation
const guardResult = assertTestDatabase(process.env.TEST_DATABASE_URL, 'execute_prompt7e_provenance.cjs');
const testDbTarget = guardResult.rawUrl || process.env.TEST_DATABASE_URL;
process.env.DATABASE_URL = testDbTarget;

const prisma = new PrismaClient({
  datasources: { db: { url: testDbTarget } }
});

async function main() {
  console.log('======================================================================');
  console.log('   PROMPT 7E: CONTROLLED BARODA PROVENANCE CORRECTION (ISOLATED DB)   ');
  console.log('======================================================================\n');

  // STEP 1: Verify Active Database Identity
  const dbCheck = await prisma.$queryRaw`SELECT current_database();`;
  const currentDb = dbCheck[0].current_database;
  console.log(`[SAFETY CHECK] Connected database: "${currentDb}"`);
  if (currentDb !== 'mf_tracker_task4_isolated') {
    throw new Error(`[FATAL] Safety abort: Connected to "${currentDb}". Expected "mf_tracker_task4_isolated".`);
  }
  console.log('  ✓ PASS: Database identity verified strictly as "mf_tracker_task4_isolated"\n');

  // STEP 2: Verify Physical Source File & SHA-256
  const physicalPath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  if (!fs.existsSync(physicalPath)) {
    throw new Error(`[FATAL] Physical file not found at ${physicalPath}`);
  }
  const fileBytes = fs.readFileSync(physicalPath);
  const hash = crypto.createHash('sha256').update(fileBytes).digest('hex');
  const expectedHash = '831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2';
  if (hash !== expectedHash) {
    throw new Error(`[FATAL] Hash mismatch: got ${hash}, expected ${expectedHash}`);
  }
  console.log(`[HASH CHECK] Physical workbook SHA-256: ${hash}`);
  console.log('  ✓ PASS: Physical workbook SHA-256 confirmed immutable\n');

  // STEP 3: Capture Baseline Metrics & Backup Test Database State
  console.log('[BASELINE CHECK] Capturing pre-implementation state...');
  const baseline = {
    capturedAt: new Date().toISOString(),
    database: currentDb,
    holdingsCount: await prisma.fundHolding.count(),
    mutualFundsCount: await prisma.mutualFund.count(),
    verifiedFundsCount: await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
    unavailableFundsCount: await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } }),
    securitiesCount: await prisma.security.count(),
    batchSyncLogsCount: await prisma.batchSyncLog.count(),
    metadataAuditLogsCount: (await prisma.$queryRaw`SELECT COUNT(*)::int as cnt FROM metadata_audit_logs;`)[0].cnt
  };
  console.log('Baseline counts:', baseline);

  // Capture scheme-specific baseline
  const barodaCodes = ['153536', '153552', '153171'];
  const barodaFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: barodaCodes } },
    include: {
      holdings: { include: { security: true } },
      syncLogs: { orderBy: { id: 'desc' }, take: 2 }
    }
  });

  const backupData = {
    baselineMetrics: baseline,
    barodaFundsSnapshot: barodaFunds.map(f => ({
      id: f.id,
      schemeCode: f.schemeCode,
      name: f.schemeName,
      portfolioStatus: f.portfolioStatus,
      navDate: f.navDate,
      holdingsCount: f.holdings.length,
      holdings: f.holdings.map(h => ({
        id: h.id,
        isin: h.security.isin,
        quantity: h.quantity ? h.quantity.toString() : null,
        marketValue: h.marketValueInInr.toString(),
        weight: h.percentageOfNav.toString(),
        month: h.portfolioMonth
      })),
      syncLogs: f.syncLogs.map(l => ({
        id: l.id,
        status: l.status,
        source: l.source,
        recordsProcessed: l.recordsProcessed
      }))
    }))
  };

  const backupPath = path.resolve(__dirname, '../data/backups/prompt7e_pre_implementation_backup.json');
  fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf8');
  console.log(`  ✓ PASS: Pre-implementation backup written to ${backupPath}\n`);

  // STEP 4: Insert Append-Only Administrative Provenance Audit Records in metadata_audit_logs
  console.log('[PROVENANCE AUDIT] Creating append-only provenance records in metadata_audit_logs...');
  const auditEntries = [
    {
      schemeCode: '153536',
      mutualFundId: 7841,
      referencedBatchSyncLogId: 2285,
      positionsCount: 4,
      schemeName: 'Baroda BNP Paribas Income Plus Arbitrage Active Fund of Funds'
    },
    {
      schemeCode: '153552',
      mutualFundId: 3928,
      referencedBatchSyncLogId: 2286,
      positionsCount: 6,
      schemeName: 'Baroda BNP Paribas Multi Asset Active Fund of Funds'
    },
    {
      schemeCode: '153171',
      mutualFundId: 9577,
      referencedBatchSyncLogId: 2287,
      positionsCount: 64,
      schemeName: "Baroda BNP Paribas Children's Fund"
    }
  ];

  for (const entry of auditEntries) {
    const stagingRecordId = `PROMPT7E-PROVENANCE-${entry.schemeCode}`;
    const reviewerId = 'lead_compliance_auditor';
    const reviewerRole = 'LEAD_AUDITOR';
    const action = 'PROVENANCE_AMENDMENT';
    const sourceUrl = 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures';
    const companionPdfUrl = 'https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf';
    const sourceSha256 = expectedHash;
    const pubDate = '2026-10-16';
    const effDate = '2026-09-30';
    const promotionResult = 'SUCCESS';
    const txRef = 'PROMPT7E-TX-BARODA-PROVENANCE';

    const oldValues = JSON.stringify({
      referencedBatchSyncLogId: entry.referencedBatchSyncLogId,
      physicalFileName: '69_baroda_bnpparibas_2024_09.xls',
      claimedReportingPeriod: '2024-09-30',
      priorAuditStatus: 'NOT_VERIFIED_FOR_SEP_2024'
    });

    const newValues = JSON.stringify({
      canonicalReportingIdentity: '69_baroda_bnpparibas_2026_09.xls',
      physicalFileName: '69_baroda_bnpparibas_2024_09.xls',
      sha256: expectedHash,
      actualReportingDate: '2026-09-30',
      officialPortalUrl: sourceUrl,
      companionPdfUrl: companionPdfUrl,
      sourceOriginClassification: 'CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED',
      positionsCount: entry.positionsCount,
      auditVerdict: 'FINANCIALLY_VERIFIED_AUTHENTIC_2026',
      reconciliationProof: '100.0000% weight match across all positions'
    });

    // Execute raw SQL insert into metadata_audit_logs
    await prisma.$executeRaw`
      INSERT INTO metadata_audit_logs (
        staging_record_id,
        scheme_code,
        reviewer_id,
        reviewer_role,
        action,
        timestamp,
        source_url,
        source_sha256,
        publication_date,
        effective_date,
        old_values,
        new_values,
        promotion_result,
        tx_ref,
        mutual_fund_id
      ) VALUES (
        ${stagingRecordId},
        ${entry.schemeCode},
        ${reviewerId},
        ${reviewerRole},
        ${action},
        NOW(),
        ${sourceUrl},
        ${sourceSha256},
        ${pubDate}::date,
        ${effDate}::date,
        ${oldValues}::jsonb,
        ${newValues}::jsonb,
        ${promotionResult},
        ${txRef},
        ${entry.mutualFundId}
      );
    `;
    console.log(`  ✓ Inserted provenance amendment record for Scheme ${entry.schemeCode} (Log ID ref: ${entry.referencedBatchSyncLogId})`);
  }

  // STEP 5: Verify Post-Implementation State
  console.log('\n[POST-VERIFICATION] Checking database state after provenance insertion...');
  const postHoldings = await prisma.fundHolding.count();
  const postFunds = await prisma.mutualFund.count();
  const postVerified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const postSecurities = await prisma.security.count();
  const postSyncLogs = await prisma.batchSyncLog.count();
  const postAuditLogs = (await prisma.$queryRaw`SELECT COUNT(*)::int as cnt FROM metadata_audit_logs;`)[0].cnt;

  console.log({
    postHoldings,
    postFunds,
    postVerified,
    postSecurities,
    postSyncLogs,
    postAuditLogs
  });

  // Strict Invariance Assertions
  if (postHoldings !== baseline.holdingsCount) {
    throw new Error(`Holdings mutated! Pre: ${baseline.holdingsCount}, Post: ${postHoldings}`);
  }
  if (postFunds !== baseline.mutualFundsCount) {
    throw new Error(`Funds mutated! Pre: ${baseline.mutualFundsCount}, Post: ${postFunds}`);
  }
  if (postVerified !== baseline.verifiedFundsCount) {
    throw new Error(`Verified count mutated! Pre: ${baseline.verifiedFundsCount}, Post: ${postVerified}`);
  }
  if (postSecurities !== baseline.securitiesCount) {
    throw new Error(`Securities mutated! Pre: ${baseline.securitiesCount}, Post: ${postSecurities}`);
  }
  if (postSyncLogs !== baseline.batchSyncLogsCount) {
    throw new Error(`Batch sync logs mutated! Pre: ${baseline.batchSyncLogsCount}, Post: ${postSyncLogs}`);
  }
  if (postAuditLogs !== baseline.metadataAuditLogsCount + 3) {
    throw new Error(`Expected +3 audit logs! Pre: ${baseline.metadataAuditLogsCount}, Post: ${postAuditLogs}`);
  }

  console.log('  ✓ PASS: All financial tables strictly invariant (0 mutations)');
  console.log('  ✓ PASS: Exactly +3 append-only provenance records recorded in metadata_audit_logs');

  // Verify historical logs are intact
  for (const logId of [2285, 2286, 2287]) {
    const l = await prisma.batchSyncLog.findUnique({ where: { id: logId } });
    if (!l || l.status !== 'SUCCESS') {
      throw new Error(`Historical log ${logId} compromised!`);
    }
  }
  console.log('  ✓ PASS: Historical batch sync logs 2285, 2286, 2287 preserved untouched');

  console.log('\n======================================================================');
  console.log('   PROMPT 7E EXECUTION COMPLETE: PROVENANCE HARMONIZED SAFELY        ');
  console.log('======================================================================\n');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
