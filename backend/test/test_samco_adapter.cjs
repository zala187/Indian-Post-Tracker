const path = require('path');
const assert = require('assert');

async function run() {
  console.log('================================================================');
  console.log('      TASK 11B — SAMCO FACTSHEET ADAPTER TEST SUITE (151753)    ');
  console.log('================================================================\n');

  const adapterPath = path.resolve(__dirname, '../src/services/adapters/factsheet/SamcoFactsheetAdapter.js');
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');

  const { SamcoFactsheetAdapter, SAMCO_DEFAULT_KIM_PATH, SAMCO_EXPECTED_SHA256, SAMCO_BASE_URL, SAMCO_ADDENDUM_URL } = await import('file:///' + adapterPath.replace(/\\/g, '/'));
  const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));

  console.log(`[Config] Samco Adapter Loaded successfully.`);
  console.log(`[Config] Target KIM Path: ${SAMCO_DEFAULT_KIM_PATH}`);
  console.log(`[Config] Expected SHA-256: ${SAMCO_EXPECTED_SHA256}`);
  console.log(`[Config] Official Base URL: ${SAMCO_BASE_URL}`);
  console.log(`[Config] Controlling Addendum URL: ${SAMCO_ADDENDUM_URL}\n`);

  const adapter = new SamcoFactsheetAdapter();
  const stagingService = new MetadataStagingService();

  let passedTests = 0;
  const totalTests = 12;

  // Test 1: Scheme Identity & Plan Matching (AMFI 151753 - Samco Active Momentum Fund)
  console.log('--- Test 1: Scheme Identity & Plan Matching ---');
  const result = await adapter.extractMetadata(SAMCO_DEFAULT_KIM_PATH, '151753');
  assert.strictEqual(result.schemeCode, '151753', 'Scheme code must match 151753');
  assert.strictEqual(result.amcCode, 'samco-mf', 'AMC code must match samco-mf');
  assert.strictEqual(result.schemeName, 'Samco Active Momentum Fund', 'Scheme name must be Samco Active Momentum Fund');
  assert.strictEqual(result.planType, 'Direct', 'Plan type must be Direct');
  assert.strictEqual(result.optionType, 'Growth', 'Option type must be Growth');
  assert.strictEqual(result.benchmark, 'NIFTY 500 TRI', 'Benchmark must be NIFTY 500 TRI');
  assert.ok(result.planMatchingEvidence.includes('Direct and Regular Plans'), 'Evidence must cite plans');
  console.log('✓ PASS: Scheme identity (Samco Active Momentum Fund - 151753), plan (Direct Growth), and benchmark verified.\n');
  passedTests++;

  // Test 2: Fund Manager Extraction
  console.log('--- Test 2: Fund Manager Extraction ---');
  assert.ok(result.fundManager.includes('Umeshkumar Mehta') || result.fundManager.includes('Umesh Kumar Mehta'), 'Must extract Umeshkumar Mehta');
  assert.ok(result.fundManager.includes('Nirali Bhansali'), 'Must extract Nirali Bhansali');
  assert.ok(result.fundManager.includes('Dhawal'), 'Must extract Dhawal Dhanani');
  assert.strictEqual(result.managerPage, 12, 'Manager section must be on Page 12');
  assert.ok(result.rawExtractedManagerText.length > 30, 'Raw manager snippet must be populated');
  console.log(`✓ PASS: Fund Managers extracted as "${result.fundManager}" (Page ${result.managerPage}).\n`);
  passedTests++;

  // Test 3: Addendum Precedence & Controlling Exit Load Extraction
  console.log('--- Test 3: Addendum Precedence & Controlling Exit Load ---');
  assert.ok(result.exitLoad.includes('30 days'), 'Controlling exit load must reflect 30 days lock-in');
  assert.ok(result.exitLoad.includes('1.00%') || result.exitLoad.includes('1%'), 'Controlling exit load must reflect 1.00% rate');
  assert.ok(result.exitLoad.includes('Nil after 30 days'), 'Controlling exit load must reflect Nil after 30 days');
  assert.ok(result.exitLoad.includes('Addendum 49/2026'), 'Controlling exit load must cite controlling addendum');
  assert.strictEqual(result.isAddendumOverride, true, 'isAddendumOverride flag must be true');
  assert.ok(result.controllingAddendumRef.includes('49/2026'), 'Controlling addendum reference must be recorded');
  assert.strictEqual(result.exitLoadPage, 1, 'Exit load page in controlling addendum is Page 1');
  console.log(`✓ PASS: Controlling Exit Load extracted with Addendum precedence: "${result.exitLoad}".\n`);
  passedTests++;

  // Test 4: Historical Base KIM Structure vs Controlling Addendum
  console.log('--- Test 4: Historical Base KIM Structure vs Controlling Addendum ---');
  const baseResult = await adapter.extractMetadata(SAMCO_DEFAULT_KIM_PATH, '151753', false);
  assert.strictEqual(baseResult.isAddendumOverride, false, 'Base result isAddendumOverride must be false');
  assert.ok(baseResult.exitLoad.includes('365 days'), 'Base KIM must reflect 365 days load period');
  assert.strictEqual(baseResult.exitLoadPage, 14, 'Base KIM exit load page must be Page 14');

  const controllingSched = result.structuredExitLoadSchedule;
  assert.strictEqual(controllingSched.lockInDays, 30, 'Controlling lock-in days must be 30');
  assert.ok(controllingSched.supersededBaseRate.includes('365 days'), 'Must record superseded base rate');
  assert.strictEqual(controllingSched.controllingAddendum, 'Notice-cum-Addendum No. 49/2026');
  console.log('✓ PASS: Precedence engine correctly distinguishes controlling addendum (30d) from historical base KIM (365d).\n');
  passedTests++;

  // Test 5: Date and Addendum Precedence Boundaries
  console.log('--- Test 5: Date and Addendum Precedence Boundaries ---');
  assert.strictEqual(result.publicationDate, '2026-09-01', 'Base publication date must be 2026-09-01');
  assert.strictEqual(result.effectiveDate, '2026-09-10', 'Effective date must reflect addendum effective date 2026-09-10');
  assert.strictEqual(result.documentType, 'KIM + Notice-cum-Addendum', 'Document type must be KIM + Notice-cum-Addendum');
  console.log(`✓ PASS: Publication date (2026-09-01) and Addendum effective date (2026-09-10) verified.\n`);
  passedTests++;

  // Test 6: PDF Text Decoding & Stream Parsing
  console.log('--- Test 6: PDF Text Decoding & Stream Parsing ---');
  assert.ok(result.rawExtractedManagerText.includes('Name of fund manager'), 'Raw manager text must decode cleanly');
  assert.ok(result.rawExtractedExitLoadText.includes('Revised Exit Load'), 'Raw exit load text must contain revised terms');
  assert.ok(!result.rawExtractedExitLoadText.includes('\uFFFD'), 'Must have zero unmapped replacement chars in text');
  console.log('✓ PASS: Native stream inflation and text operator decoding cleanly verified.\n');
  passedTests++;

  // Test 7: Cryptographic SHA-256 Validation
  console.log('--- Test 7: Cryptographic SHA-256 Validation ---');
  assert.strictEqual(result.sha256, SAMCO_EXPECTED_SHA256, 'Calculated SHA-256 must match expected baseline');
  console.log(`✓ PASS: SHA-256 hash verified: ${result.sha256}\n`);
  passedTests++;

  // Test 8: Staging Workflow & Duplicate Detection for 151753
  console.log('--- Test 8: Staging Workflow & Duplicate Detection (151753) ---');
  const existingRecords = stagingService.getRecordsByScheme('151753');
  let initialStaging = existingRecords.find(r => !r.isDuplicate);
  if (!initialStaging) {
    initialStaging = stagingService.stageMetadata(result);
    assert.strictEqual(initialStaging.reviewStatus, 'PENDING_APPROVAL', 'Initial record must be PENDING_APPROVAL');
  }
  assert.strictEqual(initialStaging.schemeCode, '151753', 'Staged record scheme code must match 151753');
  assert.strictEqual(initialStaging.schemeName, 'Samco Active Momentum Fund', 'Staged scheme name must match');
  assert.ok(initialStaging.proposedExitLoad.includes('30 days'), 'Staged exit load must reflect 30 days controlling term');

  let duplicateStaging = existingRecords.find(r => r.isDuplicate);
  if (!duplicateStaging) {
    duplicateStaging = stagingService.stageMetadata(result);
  }
  assert.strictEqual(duplicateStaging.isDuplicate, true, 'Duplicate flag must be set to true');
  assert.strictEqual(duplicateStaging.reviewStatus, 'QUARANTINED_DUPLICATE', 'Duplicate record must be quarantined');
  console.log(`✓ PASS: Staging verified. Record staged as PENDING_APPROVAL; duplicate quarantined (${duplicateStaging.id}).\n`);
  passedTests++;

  // Test 9: Anti-Contamination Gate - Explicit Rejection of Misaligned 149639
  console.log('--- Test 9: Anti-Contamination Gate (Rejection of 149639) ---');
  let contaminationErrorCaught = false;
  try {
    await adapter.extractMetadata(SAMCO_DEFAULT_KIM_PATH, '149639');
  } catch (err) {
    contaminationErrorCaught = true;
    assert.ok(err.message.includes('rejects scheme code 149639'), 'Error must explicitly identify rejected scheme 149639');
    assert.ok(err.message.includes('Cross-scheme contamination prohibited'), 'Error must state anti-contamination rule');
  }
  assert.ok(contaminationErrorCaught, 'Adapter MUST throw error when passed misaligned scheme code 149639');
  console.log('✓ PASS: Anti-contamination gate rejected misaligned AMFI 149639 (Samco Flexi Cap Fund) cleanly.\n');
  passedTests++;

  // Test 10: Missing and Invalid Source Handling
  console.log('--- Test 10: Missing and Invalid Source Handling ---');
  let missingErrorCaught = false;
  try {
    await adapter.extractMetadata('/non/existent/path/samco_kim.pdf', '151753');
  } catch (err) {
    missingErrorCaught = true;
    assert.ok(err.message.includes('not found'), 'Must report file not found');
  }
  assert.ok(missingErrorCaught, 'Adapter must throw on missing file');

  let invalidSchemeErrorCaught = false;
  try {
    await adapter.extractMetadata(SAMCO_DEFAULT_KIM_PATH, '999999');
  } catch (err) {
    invalidSchemeErrorCaught = true;
    assert.ok(err.message.includes('supports only scheme code 151753'), 'Must report scheme mismatch');
  }
  assert.ok(invalidSchemeErrorCaught, 'Adapter must throw on unapproved schemeCode');
  console.log('✓ PASS: Missing files and scheme mismatches rejected with descriptive errors.\n');
  passedTests++;

  // Test 11: Anti-Fabrication Invariant
  console.log('--- Test 11: Anti-Fabrication Invariant ---');
  assert.notStrictEqual(result.fundManager, 'Not Disclosed', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.fundManager, 'Unknown', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.exitLoad, '1%', 'Must NOT erroneously flatten conditional structure to bare 1%');
  assert.notStrictEqual(result.exitLoad, '365 days', 'Must NOT retain stale superseded 365-day term');
  console.log('✓ PASS: Zero fabricated values. Controlling addendum terms applied authentically.\n');
  passedTests++;

  // Test 12: Production Database Zero-Mutation Verification
  console.log('--- Test 12: Production Database Zero-Mutation Verification ---');
  const fs = require('fs');
  const adapterCode = fs.readFileSync(adapterPath, 'utf8');
  const stagingCode = fs.readFileSync(stagingPath, 'utf8');
  assert.ok(!adapterCode.includes('@prisma/client'), 'Samco Adapter must have zero Prisma dependencies');
  assert.ok(!stagingCode.includes('@prisma/client'), 'Staging service must have zero Prisma dependencies');
  assert.ok(!adapterCode.includes('prisma.'), 'Samco Adapter must have zero database query calls');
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
