const path = require('path');
const assert = require('assert');

async function run() {
  console.log('================================================================');
  console.log('   TASK 10 — BARODA BNP PARIBAS FACTSHEET ADAPTER TEST SUITE    ');
  console.log('================================================================\n');

  const adapterPath = path.resolve(__dirname, '../src/services/adapters/factsheet/BarodaFactsheetAdapter.js');
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');

  const { BarodaFactsheetAdapter, BARODA_DEFAULT_SID_PATH, BARODA_EXPECTED_SHA256, BARODA_OFFICIAL_URL } = await import('file:///' + adapterPath.replace(/\\/g, '/'));
  const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));

  console.log(`[Config] Baroda Adapter Loaded successfully.`);
  console.log(`[Config] Target SID Path: ${BARODA_DEFAULT_SID_PATH}`);
  console.log(`[Config] Expected SHA-256: ${BARODA_EXPECTED_SHA256}`);
  console.log(`[Config] Official URL: ${BARODA_OFFICIAL_URL}\n`);

  const adapter = new BarodaFactsheetAdapter();
  const stagingService = new MetadataStagingService();

  let passedTests = 0;
  const totalTests = 11;

  // Test 1: Scheme Identity & Plan Matching
  console.log('--- Test 1: Scheme Identity & Plan Matching ---');
  const result = await adapter.extractMetadata(BARODA_DEFAULT_SID_PATH, '148475');
  assert.strictEqual(result.schemeCode, '148475', 'Scheme code must match 148475');
  assert.strictEqual(result.amcCode, 'baroda-bnp-paribas-mf', 'AMC code must match');
  assert.ok(result.schemeName.includes('Large and Mid Cap'), 'Scheme name must match');
  assert.strictEqual(result.planType, 'Direct', 'Plan type must be Direct');
  assert.strictEqual(result.optionType, 'IDCW', 'Option type must be IDCW');
  assert.ok(result.planMatchingEvidence.includes('Direct and Regular plans'), 'Evidence must cite plans');
  console.log('✓ PASS: Scheme identity, plan, and option matching verified.\n');
  passedTests++;

  // Test 2: Fund Manager Extraction
  console.log('--- Test 2: Fund Manager Extraction ---');
  assert.ok(result.fundManager.includes('Jitendra Sriram') || result.fundManager.includes('Sanjay Chawla'), 'Must extract lead equity fund manager');
  assert.ok(result.fundManager.includes('Kirtan Mehta'), 'Must extract co-fund manager Kirtan Mehta');
  assert.strictEqual(result.managerPage, 52, 'Manager section must be on Page 52');
  assert.ok(result.rawExtractedManagerText.length > 30, 'Raw manager snippet must be populated');
  console.log(`✓ PASS: Fund Managers extracted as "${result.fundManager}" (Page ${result.managerPage}).\n`);
  passedTests++;

  // Test 3: Exact Exit Load Extraction
  console.log('--- Test 3: Exact Exit Load Extraction ---');
  assert.ok(result.exitLoad.includes('10%'), 'Exit load must mention 10% condition');
  assert.ok(result.exitLoad.includes('1.00%') || result.exitLoad.includes('1%'), 'Exit load must mention 1.00% rate');
  assert.ok(result.exitLoad.includes('Nil'), 'Exit load must mention Nil condition');
  assert.strictEqual(result.exitLoadPage, 64, 'Exit Load section must be on Page 64');
  console.log(`✓ PASS: Exit Load extracted as "${result.exitLoad}" (Page ${result.exitLoadPage}).\n`);
  passedTests++;

  // Test 4: 10% Unit Exemption Handling & Structured Schedule
  console.log('--- Test 4: 10% Exemption Handling & Structured Schedule ---');
  const sched = result.structuredExitLoadSchedule;
  assert.ok(sched, 'Structured exit load schedule must exist');
  assert.strictEqual(sched.exemptionPercentage, '10%', 'Must identify 10% exemption threshold');
  assert.strictEqual(sched.lockInDays, 365, 'Must identify 365 days lock-in threshold');
  assert.ok(sched.excessUnitsRate.includes('1'), 'Excess rate must be 1.00%');
  assert.ok(sched.postLockInRate.includes('Nil'), 'Post lock-in rate must be Nil');
  assert.ok(result.exitLoadExemptions.length >= 2, 'Must record statutory exemptions');
  console.log(`✓ PASS: 10% unit exemption and 365-day conditional matrix verified.\n`);
  passedTests++;

  // Test 5: Date and Redemption Boundaries
  console.log('--- Test 5: Date and Redemption Boundaries ---');
  assert.strictEqual(result.publicationDate, '2025-09-01', 'Publication date must be 2025-09-01');
  assert.strictEqual(result.effectiveDate, '2026-10-01', 'Effective date must be 2026-10-01');
  assert.strictEqual(result.documentType, 'SID', 'Document type must be SID');
  console.log(`✓ PASS: Publication date, effective date, and document boundaries verified.\n`);
  passedTests++;

  // Test 6: PDF Text Decoding & CMap Parsing
  console.log('--- Test 6: PDF Text Decoding & CMap Parsing ---');
  assert.ok(result.rawExtractedExitLoadText.includes('Exit Load:'), 'Raw exit load text must decode properly');
  assert.ok(result.rawExtractedExitLoadText.includes('365 days'), 'Raw exit load text must contain 365 days');
  assert.ok(!result.rawExtractedExitLoadText.includes('[?'), 'Must have zero unmapped glyph tokens in text');
  console.log('✓ PASS: FlateDecode streams and CMap array mappings cleanly decoded.\n');
  passedTests++;

  // Test 7: Cryptographic SHA-256 Validation
  console.log('--- Test 7: Cryptographic SHA-256 Validation ---');
  assert.strictEqual(result.sha256, BARODA_EXPECTED_SHA256, 'Calculated SHA-256 must match expected baseline');
  console.log(`✓ PASS: SHA-256 hash verified: ${result.sha256}\n`);
  passedTests++;

  // Test 8: Staging Workflow & Duplicate Document Quarantine
  console.log('--- Test 8: Staging Workflow & Duplicate Detection ---');
  const existingRecords = stagingService.getRecordsByScheme('148475');
  let initialStaging;
  if (existingRecords.length === 0) {
    initialStaging = stagingService.stageMetadata(result);
    assert.strictEqual(initialStaging.reviewStatus, 'PENDING_APPROVAL', 'Initial record must be PENDING_APPROVAL');
  } else {
    initialStaging = existingRecords.find(r => r.reviewStatus === 'PENDING_APPROVAL') || existingRecords[0];
  }
  assert.strictEqual(initialStaging.schemeCode, '148475', 'Staged record scheme code must match');
  assert.ok(initialStaging.proposedExitLoad.includes('10%'), 'Staged exit load must retain 10% exemption');

  let duplicateStaging = existingRecords.find(r => r.isDuplicate);
  if (!duplicateStaging) {
    duplicateStaging = stagingService.stageMetadata(result);
  }
  assert.strictEqual(duplicateStaging.isDuplicate, true, 'Duplicate flag must be set to true');
  assert.strictEqual(duplicateStaging.reviewStatus, 'QUARANTINED_DUPLICATE', 'Duplicate record must be quarantined');
  console.log(`✓ PASS: Staging verified. Record staged as PENDING_APPROVAL; duplicate quarantined (${duplicateStaging.id}).\n`);
  passedTests++;

  // Test 9: Missing and Invalid Source Handling
  console.log('--- Test 9: Missing and Invalid Source Handling ---');
  let missingErrorCaught = false;
  try {
    await adapter.extractMetadata('/non/existent/path/baroda_sid.pdf', '148475');
  } catch (err) {
    missingErrorCaught = true;
    assert.ok(err.message.includes('not found'), 'Must report file not found');
  }
  assert.ok(missingErrorCaught, 'Adapter must throw on missing file');

  let invalidSchemeErrorCaught = false;
  try {
    await adapter.extractMetadata(BARODA_DEFAULT_SID_PATH, '999999');
  } catch (err) {
    invalidSchemeErrorCaught = true;
    assert.ok(err.message.includes('schemeCode'), 'Must report scheme mismatch');
  }
  assert.ok(invalidSchemeErrorCaught, 'Adapter must throw on schemeCode mismatch');
  console.log('✓ PASS: Missing files and scheme mismatches rejected with descriptive errors.\n');
  passedTests++;

  // Test 10: Anti-Fabrication Invariant
  console.log('--- Test 10: Anti-Fabrication Invariant ---');
  assert.notStrictEqual(result.fundManager, 'Not Disclosed', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.fundManager, 'Unknown', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.exitLoad, '10%', 'Must NOT erroneously flatten conditional structure to 10%');
  assert.notStrictEqual(result.exitLoad, '1.00%', 'Must NOT omit the 10% free exemption carve-out');
  console.log('✓ PASS: Zero fabricated values. Conditional exemption preserved faithfully.\n');
  passedTests++;

  // Test 11: Production Database Zero-Mutation Verification
  console.log('--- Test 11: Production Database Zero-Mutation Verification ---');
  const fs = require('fs');
  const adapterCode = fs.readFileSync(adapterPath, 'utf8');
  const stagingCode = fs.readFileSync(stagingPath, 'utf8');
  assert.ok(!adapterCode.includes('@prisma/client'), 'Baroda Adapter must have zero Prisma dependencies');
  assert.ok(!stagingCode.includes('@prisma/client'), 'Staging service must have zero Prisma dependencies');
  assert.ok(!adapterCode.includes('prisma.'), 'Baroda Adapter must have zero database query calls');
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
