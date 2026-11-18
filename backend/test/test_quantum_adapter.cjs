const path = require('path');
const assert = require('assert');

async function run() {
  console.log('================================================================');
  console.log('     TASK 11B — QUANTUM FACTSHEET ADAPTER TEST SUITE (103491)   ');
  console.log('================================================================\n');

  const adapterPath = path.resolve(__dirname, '../src/services/adapters/factsheet/QuantumFactsheetAdapter.js');
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');

  const { QuantumFactsheetAdapter, QUANTUM_DEFAULT_SID_PATH, QUANTUM_EXPECTED_SHA256, QUANTUM_OFFICIAL_URL } = await import('file:///' + adapterPath.replace(/\\/g, '/'));
  const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));

  console.log(`[Config] Quantum Adapter Loaded successfully.`);
  console.log(`[Config] Target SID Path: ${QUANTUM_DEFAULT_SID_PATH}`);
  console.log(`[Config] Expected SHA-256: ${QUANTUM_EXPECTED_SHA256}`);
  console.log(`[Config] Official URL: ${QUANTUM_OFFICIAL_URL}\n`);

  const adapter = new QuantumFactsheetAdapter();
  const stagingService = new MetadataStagingService();

  let passedTests = 0;
  const totalTests = 12;

  // Test 1: Scheme Identity & Plan Matching (AMFI 103491 - Quantum Value Fund)
  console.log('--- Test 1: Scheme Identity & Plan Matching ---');
  const result = await adapter.extractMetadata(QUANTUM_DEFAULT_SID_PATH, '103491');
  assert.strictEqual(result.schemeCode, '103491', 'Scheme code must match 103491');
  assert.strictEqual(result.amcCode, 'quantum-mf', 'AMC code must match quantum-mf');
  assert.strictEqual(result.schemeName, 'Quantum Value Fund', 'Scheme name must be Quantum Value Fund');
  assert.strictEqual(result.planType, 'Direct', 'Plan type must be Direct');
  assert.strictEqual(result.optionType, 'IDCW', 'Option type must be IDCW');
  assert.strictEqual(result.benchmark, 'BSE 500 TRI', 'Benchmark must be BSE 500 TRI');
  assert.ok(result.planMatchingEvidence.includes('Direct and Regular plans'), 'Evidence must cite plans');
  console.log('✓ PASS: Scheme identity (Quantum Value Fund - 103491), plan (Direct IDCW), and benchmark verified.\n');
  passedTests++;

  // Test 2: Fund Manager Extraction
  console.log('--- Test 2: Fund Manager Extraction ---');
  assert.ok(result.fundManager.includes('George Thomas'), 'Must extract designated fund manager George Thomas');
  assert.ok(result.fundManager.includes('Christy Mathai'), 'Must extract designated fund manager Christy Mathai');
  assert.strictEqual(result.managerPage, 20, 'Manager section must be on Page 20');
  assert.ok(result.rawExtractedManagerText.length > 30, 'Raw manager snippet must be populated');
  console.log(`✓ PASS: Fund Managers extracted as "${result.fundManager}" (Page ${result.managerPage}).\n`);
  passedTests++;

  // Test 3: Complete Tiered Exit Load Extraction
  console.log('--- Test 3: Complete Tiered Exit Load Extraction ---');
  assert.ok(result.exitLoad.includes('10%'), 'Exit load must mention 10% exemption condition');
  assert.ok(result.exitLoad.includes('2.00%') || result.exitLoad.includes('2%'), 'Exit load must mention 2% tier');
  assert.ok(result.exitLoad.includes('1.00%') || result.exitLoad.includes('1%'), 'Exit load must mention 1% tier');
  assert.ok(result.exitLoad.includes('Nil'), 'Exit load must mention Nil condition');
  assert.ok(result.exitLoad.includes('730 days'), 'Exit load must mention 730 days full lock-in window');
  assert.strictEqual(result.exitLoadPage, 6, 'Exit Load section must be on Page 6');
  console.log(`✓ PASS: Exit Load extracted as "${result.exitLoad}" (Page ${result.exitLoadPage}).\n`);
  passedTests++;

  // Test 4: 10% Unit Exemption & Multi-Year Tiered Schedule
  console.log('--- Test 4: 10% Unit Exemption & Multi-Year Tiered Schedule ---');
  const sched = result.structuredExitLoadSchedule;
  assert.ok(sched, 'Structured exit load schedule must exist');
  assert.strictEqual(sched.exemptionPercentage, '10%', 'Must identify 10% exemption threshold');
  assert.strictEqual(sched.lockInPeriod, '730 days', 'Must identify 730 days lock-in period');
  assert.ok(sched.tier1Rate.includes('2.00%') || sched.tier1Rate.includes('2%'), 'Tier 1 rate must be 2%');
  assert.ok(sched.tier2Rate.includes('1.00%') || sched.tier2Rate.includes('1%'), 'Tier 2 rate must be 1%');
  assert.ok(sched.postLockInRate.includes('Nil'), 'Post lock-in rate must be Nil');
  assert.ok(result.exitLoadExemptions.length >= 2, 'Must record statutory exemptions');
  console.log(`✓ PASS: 10% free unit exemption and 2-year tiered schedule verified.\n`);
  passedTests++;

  // Test 5: Date and Statutory Boundaries
  console.log('--- Test 5: Date and Statutory Boundaries ---');
  assert.strictEqual(result.publicationDate, '2025-10-01', 'Publication date must be 2025-10-01');
  assert.strictEqual(result.effectiveDate, '2026-10-01', 'Effective date must be 2026-10-01');
  assert.strictEqual(result.documentType, 'SID', 'Document type must be SID');
  console.log(`✓ PASS: Statutory publication date (2025-10-01), effective date (2026-10-01), and document type (SID) verified.\n`);
  passedTests++;

  // Test 6: PDF Text Decoding & Stream Parsing
  console.log('--- Test 6: PDF Text Decoding & Stream Parsing ---');
  assert.ok(result.rawExtractedExitLoadText.includes('Load Structure'), 'Raw exit load text must decode properly');
  assert.ok(result.rawExtractedExitLoadText.includes('730 days'), 'Raw exit load text must contain 730 days');
  assert.ok(!result.rawExtractedExitLoadText.includes('\uFFFD'), 'Must have zero unmapped replacement chars in text');
  console.log('✓ PASS: FlateDecode streams and literal string operators cleanly decoded.\n');
  passedTests++;

  // Test 7: Cryptographic SHA-256 Validation
  console.log('--- Test 7: Cryptographic SHA-256 Validation ---');
  assert.strictEqual(result.sha256, QUANTUM_EXPECTED_SHA256, 'Calculated SHA-256 must match expected baseline');
  console.log(`✓ PASS: SHA-256 hash verified: ${result.sha256}\n`);
  passedTests++;

  // Test 8: Staging Workflow & Duplicate Detection for 103491
  console.log('--- Test 8: Staging Workflow & Duplicate Detection (103491) ---');
  const existingRecords = stagingService.getRecordsByScheme('103491');
  let initialStaging = existingRecords.find(r => !r.isDuplicate);
  if (!initialStaging) {
    initialStaging = stagingService.stageMetadata(result);
    assert.strictEqual(initialStaging.reviewStatus, 'PENDING_APPROVAL', 'Initial record must be PENDING_APPROVAL');
  }
  assert.strictEqual(initialStaging.schemeCode, '103491', 'Staged record scheme code must match 103491');
  assert.strictEqual(initialStaging.schemeName, 'Quantum Value Fund', 'Staged scheme name must be Quantum Value Fund');
  assert.ok(initialStaging.proposedExitLoad.includes('10%'), 'Staged exit load must retain 10% exemption');

  let duplicateStaging = existingRecords.find(r => r.isDuplicate);
  if (!duplicateStaging) {
    duplicateStaging = stagingService.stageMetadata(result);
  }
  assert.strictEqual(duplicateStaging.isDuplicate, true, 'Duplicate flag must be set to true');
  assert.strictEqual(duplicateStaging.reviewStatus, 'QUARANTINED_DUPLICATE', 'Duplicate record must be quarantined');
  console.log(`✓ PASS: Staging verified. Record staged as PENDING_APPROVAL; duplicate quarantined (${duplicateStaging.id}).\n`);
  passedTests++;

  // Test 9: Anti-Contamination Gate - Explicit Rejection of Misaligned 103176
  console.log('--- Test 9: Anti-Contamination Gate (Rejection of 103176) ---');
  let contaminationErrorCaught = false;
  try {
    await adapter.extractMetadata(QUANTUM_DEFAULT_SID_PATH, '103176');
  } catch (err) {
    contaminationErrorCaught = true;
    assert.ok(err.message.includes('rejects scheme code 103176'), 'Error must explicitly identify rejected scheme 103176');
    assert.ok(err.message.includes('Cross-scheme contamination prohibited'), 'Error must state anti-contamination rule');
  }
  assert.ok(contaminationErrorCaught, 'Adapter MUST throw error when passed misaligned scheme code 103176');
  console.log('✓ PASS: Anti-contamination gate rejected misaligned AMFI 103176 (Quantum Liquid Fund) cleanly.\n');
  passedTests++;

  // Test 10: Missing and Invalid Source Handling
  console.log('--- Test 10: Missing and Invalid Source Handling ---');
  let missingErrorCaught = false;
  try {
    await adapter.extractMetadata('/non/existent/path/quantum_sid.pdf', '103491');
  } catch (err) {
    missingErrorCaught = true;
    assert.ok(err.message.includes('not found'), 'Must report file not found');
  }
  assert.ok(missingErrorCaught, 'Adapter must throw on missing file');

  let invalidSchemeErrorCaught = false;
  try {
    await adapter.extractMetadata(QUANTUM_DEFAULT_SID_PATH, '999999');
  } catch (err) {
    invalidSchemeErrorCaught = true;
    assert.ok(err.message.includes('supports only scheme code 103491'), 'Must report scheme mismatch');
  }
  assert.ok(invalidSchemeErrorCaught, 'Adapter must throw on unapproved schemeCode');
  console.log('✓ PASS: Missing files and scheme mismatches rejected with descriptive errors.\n');
  passedTests++;

  // Test 11: Anti-Fabrication Invariant
  console.log('--- Test 11: Anti-Fabrication Invariant ---');
  assert.notStrictEqual(result.fundManager, 'Not Disclosed', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.fundManager, 'Unknown', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.exitLoad, '10%', 'Must NOT erroneously flatten conditional structure to 10%');
  assert.notStrictEqual(result.exitLoad, '2.00%', 'Must NOT omit the tiered structure or 10% free exemption');
  console.log('✓ PASS: Zero fabricated values. Multi-year tiered schedule preserved faithfully.\n');
  passedTests++;

  // Test 12: Production Database Zero-Mutation Verification
  console.log('--- Test 12: Production Database Zero-Mutation Verification ---');
  const fs = require('fs');
  const adapterCode = fs.readFileSync(adapterPath, 'utf8');
  const stagingCode = fs.readFileSync(stagingPath, 'utf8');
  assert.ok(!adapterCode.includes('@prisma/client'), 'Quantum Adapter must have zero Prisma dependencies');
  assert.ok(!stagingCode.includes('@prisma/client'), 'Staging service must have zero Prisma dependencies');
  assert.ok(!adapterCode.includes('prisma.'), 'Quantum Adapter must have zero database query calls');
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
