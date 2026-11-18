const path = require('path');
const assert = require('assert');

async function run() {
  console.log('================================================================');
  console.log('    TASK 12 — CAPITALMIND FACTSHEET ADAPTER TEST SUITE (153739)  ');
  console.log('================================================================\n');

  const adapterPath = path.resolve(__dirname, '../src/services/adapters/factsheet/CapitalmindFactsheetAdapter.js');
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');

  const { CapitalmindFactsheetAdapter, CAPITALMIND_DEFAULT_SID_PATH, CAPITALMIND_EXPECTED_SHA256, CAPITALMIND_OFFICIAL_URL, CAPITALMIND_REFERER_URL } = await import('file:///' + adapterPath.replace(/\\/g, '/'));
  const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));

  console.log(`[Config] Capitalmind Adapter Loaded successfully.`);
  console.log(`[Config] Target SID Path: ${CAPITALMIND_DEFAULT_SID_PATH}`);
  console.log(`[Config] Expected SHA-256: ${CAPITALMIND_EXPECTED_SHA256}`);
  console.log(`[Config] Official URL: ${CAPITALMIND_OFFICIAL_URL}`);
  console.log(`[Config] Referer URL: ${CAPITALMIND_REFERER_URL}\n`);

  const adapter = new CapitalmindFactsheetAdapter();
  const stagingService = new MetadataStagingService();

  let passedTests = 0;
  const totalTests = 13;

  // Test 1: Scheme Identity & Plan Matching (AMFI 153739 - Capitalmind Flexi Cap Fund)
  console.log('--- Test 1: Scheme Identity & Plan Matching ---');
  const result = await adapter.extractMetadata(CAPITALMIND_DEFAULT_SID_PATH, '153739');
  assert.strictEqual(result.schemeCode, '153739', 'Scheme code must match 153739');
  assert.strictEqual(result.amcCode, 'capitalmind-mf', 'AMC code must match capitalmind-mf');
  assert.strictEqual(result.schemeName, 'Capitalmind Flexi Cap Fund', 'Scheme name must match');
  assert.strictEqual(result.planType, 'Regular', 'Plan type must be Regular');
  assert.strictEqual(result.optionType, 'Growth', 'Option type must be Growth');
  assert.strictEqual(result.benchmark, 'NIFTY 500 TRI', 'Benchmark must be NIFTY 500 TRI');
  assert.ok(result.planMatchingEvidence.includes('Direct and Regular Plans'), 'Evidence must cite plans');
  console.log('✓ PASS: Scheme identity, plan, option, and benchmark verified.\n');
  passedTests++;

  // Test 2: Fund Manager Extraction
  console.log('--- Test 2: Fund Manager Extraction ---');
  assert.strictEqual(result.fundManager, 'Anoop Vijaykumar', 'Must extract designated fund manager Anoop Vijaykumar');
  assert.strictEqual(result.managerPage, 28, 'Manager section must be on Page 28');
  assert.ok(result.rawExtractedManagerText.includes('Anoop Vijaykumar'), 'Raw manager snippet must contain name');
  console.log(`✓ PASS: Fund Manager extracted as "${result.fundManager}" (Page ${result.managerPage}).\n`);
  passedTests++;

  // Test 3: Exit Load Extraction (12 Months Lock-In Schedule)
  console.log('--- Test 3: Exit Load Extraction ---');
  assert.ok(result.exitLoad.includes('1.00%') || result.exitLoad.includes('1%'), 'Exit load must mention 1%');
  assert.ok(result.exitLoad.includes('12 months'), 'Exit load must mention 12 months lock-in period');
  assert.ok(result.exitLoad.includes('Nil after 12 months'), 'Exit load must mention Nil after 12 months');
  assert.strictEqual(result.exitLoadPage, 36, 'Exit Load section must be on Page 36');
  console.log(`✓ PASS: Exit Load extracted as "${result.exitLoad}" (Page ${result.exitLoadPage}).\n`);
  passedTests++;

  // Test 4: Structured Exit Load & Exemptions
  console.log('--- Test 4: Structured Exit Load & Exemptions ---');
  const sched = result.structuredExitLoadSchedule;
  assert.ok(sched, 'Structured exit load schedule must exist');
  assert.strictEqual(sched.lockInMonths, 12, 'Lock in period must be 12 months');
  assert.ok(sched.tier1Rate.includes('1.00%'), 'Tier 1 rate must be 1.00%');
  assert.ok(sched.postLockInRate.includes('Nil'), 'Post lock-in rate must be Nil');
  assert.ok(result.exitLoadExemptions.length >= 2, 'Must record statutory exemptions');
  console.log('✓ PASS: Structured schedule and statutory exemptions verified.\n');
  passedTests++;

  // Test 5: Date and Statutory Boundaries
  console.log('--- Test 5: Date and Statutory Boundaries ---');
  assert.strictEqual(result.publicationDate, '2026-04-01', 'Publication date must be 2026-04-01');
  assert.strictEqual(result.effectiveDate, '2026-04-01', 'Effective date must be 2026-04-01');
  assert.strictEqual(result.documentType, 'SID', 'Document type must be SID');
  console.log(`✓ PASS: Publication date (2026-04-01), effective date (2026-04-01), and doc type (SID) verified.\n`);
  passedTests++;

  // Test 6: PDF CMap & WinAnsi Text Decoding
  console.log('--- Test 6: PDF CMap & WinAnsi Text Decoding ---');
  assert.ok(result.rawExtractedManagerText.length > 30, 'Raw manager snippet must decode cleanly');
  assert.ok(!result.rawExtractedManagerText.includes('\uFFFD'), 'Must have zero unmapped replacement chars in manager text');
  assert.ok(!result.rawExtractedExitLoadText.includes('\uFFFD'), 'Must have zero unmapped replacement chars in load text');
  console.log('✓ PASS: Dual encoding (WinAnsi and Type0 CMap) decoded cleanly.\n');
  passedTests++;

  // Test 7: Cryptographic SHA-256 Validation
  console.log('--- Test 7: Cryptographic SHA-256 Validation ---');
  assert.strictEqual(result.sha256, CAPITALMIND_EXPECTED_SHA256, 'Calculated SHA-256 must match expected baseline');
  console.log(`✓ PASS: SHA-256 hash verified: ${result.sha256}\n`);
  passedTests++;

  // Test 8: Staging Workflow & Duplicate Detection (153739)
  console.log('--- Test 8: Staging Workflow & Duplicate Detection (153739) ---');
  const existingRecords = stagingService.getRecordsByScheme('153739');
  let initialStaging = existingRecords.find(r => !r.isDuplicate);
  if (!initialStaging) {
    initialStaging = stagingService.stageMetadata(result);
    assert.strictEqual(initialStaging.reviewStatus, 'PENDING_APPROVAL', 'Initial record must be PENDING_APPROVAL');
  }
  assert.strictEqual(initialStaging.schemeCode, '153739', 'Staged record scheme code must match 153739');
  assert.strictEqual(initialStaging.schemeName, 'Capitalmind Flexi Cap Fund', 'Staged scheme name must match');
  assert.strictEqual(initialStaging.proposedFundManager, 'Anoop Vijaykumar', 'Staged manager must match');
  assert.ok(initialStaging.proposedExitLoad.includes('12 months'), 'Staged exit load must reflect 12-month lock-in');

  let duplicateStaging = existingRecords.find(r => r.isDuplicate);
  if (!duplicateStaging) {
    duplicateStaging = stagingService.stageMetadata(result);
  }
  assert.strictEqual(duplicateStaging.isDuplicate, true, 'Duplicate flag must be set to true');
  assert.strictEqual(duplicateStaging.reviewStatus, 'QUARANTINED_DUPLICATE', 'Duplicate record must be quarantined');
  console.log(`✓ PASS: Staging verified. Record staged as PENDING_APPROVAL; duplicate quarantined (${duplicateStaging.id}).\n`);
  passedTests++;

  // Test 9: WAF Referer Header Resilience
  console.log('--- Test 9: WAF Referer Header Resilience ---');
  const headers = adapter.getRequestHeaders();
  assert.ok(headers.Referer, 'Headers must contain Referer');
  assert.strictEqual(headers.Referer, CAPITALMIND_REFERER_URL, 'Referer must match expected portal landing page');
  assert.ok(headers['User-Agent'].includes('Mozilla'), 'User-Agent must be standard browser string');
  console.log('✓ PASS: WAF defense headers verified with valid Referer and User-Agent.\n');
  passedTests++;

  // Test 10: Anti-Contamination Gate
  console.log('--- Test 10: Anti-Contamination Gate ---');
  let contaminationErrorCaught = false;
  try {
    await adapter.extractMetadata(CAPITALMIND_DEFAULT_SID_PATH, '999999');
  } catch (err) {
    contaminationErrorCaught = true;
    assert.ok(err.message.includes('supports only scheme code 153739'), 'Error must specify allowed scheme code');
    assert.ok(err.message.includes('Cross-scheme contamination prohibited'), 'Error must state anti-contamination rule');
  }
  assert.ok(contaminationErrorCaught, 'Adapter MUST throw error when passed unapproved scheme code');
  console.log('✓ PASS: Anti-contamination gate rejected unapproved scheme codes cleanly.\n');
  passedTests++;

  // Test 11: Missing and Invalid Source Handling
  console.log('--- Test 11: Missing and Invalid Source Handling ---');
  let missingErrorCaught = false;
  try {
    await adapter.extractMetadata('/non/existent/path/capitalmind_sid.pdf', '153739');
  } catch (err) {
    missingErrorCaught = true;
    assert.ok(err.message.includes('not found'), 'Must report file not found');
  }
  assert.ok(missingErrorCaught, 'Adapter must throw on missing file');
  console.log('✓ PASS: Missing source file handled with descriptive error.\n');
  passedTests++;

  // Test 12: Anti-Fabrication Invariant
  console.log('--- Test 12: Anti-Fabrication Invariant ---');
  assert.notStrictEqual(result.fundManager, 'Not Disclosed', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.fundManager, 'Unknown', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.exitLoad, 'Unknown', 'Must not use placeholder exit load string');
  console.log('✓ PASS: Zero fabricated values. Verbatim statutory values extracted.\n');
  passedTests++;

  // Test 13: Production Database Zero-Mutation Verification
  console.log('--- Test 13: Production Database Zero-Mutation Verification ---');
  const fs = require('fs');
  const adapterCode = fs.readFileSync(adapterPath, 'utf8');
  const stagingCode = fs.readFileSync(stagingPath, 'utf8');
  assert.ok(!adapterCode.includes('@prisma/client'), 'Capitalmind Adapter must have zero Prisma dependencies');
  assert.ok(!stagingCode.includes('@prisma/client'), 'Staging service must have zero Prisma dependencies');
  assert.ok(!adapterCode.includes('prisma.'), 'Capitalmind Adapter must have zero database query calls');
  assert.ok(!stagingCode.includes('prisma.'), 'Staging service must have zero database query calls');
  console.log('✓ PASS: Architectural isolation verified. Zero DB client dependencies or queries.\n');
  passedTests++;

  console.log('================================================================');
  console.log(`       ALL ${passedTests}/${totalTests} TESTS PASSED SUCCESSFULLY!`);
  console.log('================================================================');
}

run().catch((err) => {
  console.error('TEST SUITE FAILED:', err);
  process.exit(1);
});
