const path = require('path');
const assert = require('assert');

async function run() {
  console.log('================================================================');
  console.log('       TASK 8 — TATA FACTSHEET ADAPTER PILOT TEST SUITE        ');
  console.log('================================================================\n');

  // Convert Windows path to file URL for dynamic import in Node
  const adapterPath = path.resolve(__dirname, '../src/services/adapters/factsheet/TataFactsheetAdapter.js');
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');
  
  const { TataFactsheetAdapter, TATA_DEFAULT_SID_PATH, TATA_EXPECTED_SHA256 } = await import('file:///' + adapterPath.replace(/\\/g, '/'));
  const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));

  console.log(`[Config] Adapter Loaded successfully.`);
  console.log(`[Config] Target SID Path: ${TATA_DEFAULT_SID_PATH}`);
  console.log(`[Config] Expected SHA-256: ${TATA_EXPECTED_SHA256}\n`);

  const adapter = new TataFactsheetAdapter();
  const stagingService = new MetadataStagingService();

  let passedTests = 0;
  const totalTests = 8;

  // Test 1: Extraction Execution & Scheme Identity
  console.log('--- Test 1: Scheme Identity & Plan Matching ---');
  const result = await adapter.extractMetadata(TATA_DEFAULT_SID_PATH, '119421');
  assert.strictEqual(result.schemeCode, '119421', 'Scheme code must match 119421');
  assert.strictEqual(result.amcCode, 'tata-mf', 'AMC code must be tata-mf');
  assert.strictEqual(result.schemeName, 'Tata Money Market Fund', 'Scheme name must match');
  assert.strictEqual(result.planType, 'Direct', 'Plan type must be Direct');
  assert.strictEqual(result.optionType, 'IDCW', 'Option type must be IDCW');
  assert.ok(result.planMatchingEvidence.includes('Direct and Regular plans'), 'Plan matching evidence must be present');
  console.log('✓ PASS: Scheme identity, plan, option, and evidence verified.\n');
  passedTests++;

  // Test 2: Correct Fund Manager Extraction
  console.log('--- Test 2: Fund Manager Extraction ---');
  assert.strictEqual(result.fundManager, 'Amit Somani', 'Fund Manager must be Amit Somani');
  assert.ok(!result.fundManager.includes('Automobiles'), 'Must not contain CAMS address tokens');
  assert.ok(result.rawExtractedManagerText.includes('Amit Somani (managing since 16.10.2013)'), 'Raw text must contain verbatim manager clause');
  console.log(`✓ PASS: Fund Manager extracted as "${result.fundManager}" (Page ${result.managerPage}).\n`);
  passedTests++;

  // Test 3: Correct Nil Exit Load Extraction
  console.log('--- Test 3: Nil Exit Load Extraction ---');
  assert.strictEqual(result.exitLoad, 'Nil', 'Exit Load must be Nil');
  assert.ok(result.rawExtractedExitLoadText.toLowerCase().includes('exit load'), 'Raw text must contain exit load section');
  assert.ok(result.rawExtractedExitLoadText.includes('NIL') || result.rawExtractedExitLoadText.includes('NIN'), 'Raw text must confirm NIL/NIN exit load');
  console.log(`✓ PASS: Exit Load extracted as "${result.exitLoad}" (Page ${result.exitLoadPage}).\n`);
  passedTests++;

  // Test 4: Correct Page References & Provenance
  console.log('--- Test 4: Page References & Provenance ---');
  assert.strictEqual(result.managerPage, 17, 'Manager page must be 17');
  assert.strictEqual(result.exitLoadPage, 21, 'Exit Load page must be 21');
  assert.strictEqual(result.documentType, 'SID', 'Document type must be SID');
  assert.strictEqual(result.publicationDate, '2025-12-01', 'Publication date must be 2025-12-01');
  assert.strictEqual(result.effectiveDate, '2026-10-01', 'Effective date must be 2026-10-01');
  console.log('✓ PASS: Page references and statutory dates verified.\n');
  passedTests++;

  // Test 5: Cryptographic SHA-256 Validation
  console.log('--- Test 5: SHA-256 Validation ---');
  assert.strictEqual(result.sha256, TATA_EXPECTED_SHA256, 'Calculated SHA-256 must match expected baseline');
  console.log(`✓ PASS: SHA-256 hash verified: ${result.sha256}\n`);
  passedTests++;

  // Test 6: Staging Workflow & Duplicate Document Handling
  console.log('--- Test 6: Staging Workflow & Duplicate Detection ---');
  const existingRecords = stagingService.getRecordsByScheme('119421');
  let initialStaging;
  if (existingRecords.length === 0) {
    initialStaging = stagingService.stageMetadata(result);
    assert.strictEqual(initialStaging.reviewStatus, 'PENDING_APPROVAL', 'Initial record must be PENDING_APPROVAL');
  } else {
    initialStaging = existingRecords.find(r => r.reviewStatus === 'PENDING_APPROVAL') || existingRecords[0];
  }
  assert.strictEqual(initialStaging.schemeCode, '119421', 'Staged record scheme code must match');
  assert.strictEqual(initialStaging.proposedFundManager, 'Amit Somani', 'Staged manager must match');
  assert.strictEqual(initialStaging.proposedExitLoad, 'Nil', 'Staged exit load must match');

  let duplicateStaging = existingRecords.find(r => r.isDuplicate);
  if (!duplicateStaging) {
    duplicateStaging = stagingService.stageMetadata(result);
  }
  assert.strictEqual(duplicateStaging.isDuplicate, true, 'Duplicate flag must be set to true');
  assert.strictEqual(duplicateStaging.reviewStatus, 'QUARANTINED_DUPLICATE', 'Duplicate record must be quarantined');
  console.log(`✓ PASS: Staging verified. Duplicate detected and quarantined (${duplicateStaging.id}).\n`);
  passedTests++;

  // Test 7: Missing or Invalid Source Handling
  console.log('--- Test 7: Missing and Invalid Source Handling ---');
  let missingErrorCaught = false;
  try {
    await adapter.extractMetadata('/non/existent/path/sid.pdf', '119421');
  } catch (err) {
    missingErrorCaught = true;
    assert.ok(err.message.includes('not found'), 'Must report file not found');
  }
  assert.ok(missingErrorCaught, 'Adapter must throw on missing file');

  let invalidSchemeErrorCaught = false;
  try {
    await adapter.extractMetadata(TATA_DEFAULT_SID_PATH, '999999');
  } catch (err) {
    invalidSchemeErrorCaught = true;
    assert.ok(err.message.includes('schemeCode'), 'Must report scheme mismatch');
  }
  assert.ok(invalidSchemeErrorCaught, 'Adapter must throw on schemeCode mismatch');
  console.log('✓ PASS: Missing files and scheme mismatches rejected with descriptive errors.\n');
  passedTests++;

  // Test 8: Anti-Fabrication Invariant
  console.log('--- Test 8: Anti-Fabrication Invariant ---');
  assert.notStrictEqual(result.fundManager, 'Not Disclosed', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.fundManager, 'Unknown', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.exitLoad, '0%', 'Must not fabricate numerical abbreviation for Nil');
  assert.strictEqual(result.exitLoad, 'Nil', 'Must extract verbatim statutory Nil');
  console.log('✓ PASS: Zero fabricated values. Verbatim statutory values preserved.\n');
  passedTests++;

  console.log('================================================================');
  console.log(`       ALL ${passedTests}/${totalTests} TESTS PASSED SUCCESSFULLY!`);
  console.log('================================================================');
}

run().catch((err) => {
  console.error('TEST SUITE FAILED:', err);
  process.exit(1);
});
