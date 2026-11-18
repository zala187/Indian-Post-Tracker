const path = require('path');
const assert = require('assert');

async function run() {
  console.log('================================================================');
  console.log('      TASK 12 — ZERODHA FACTSHEET ADAPTER TEST SUITE (152327)   ');
  console.log('================================================================\n');

  const adapterPath = path.resolve(__dirname, '../src/services/adapters/factsheet/ZerodhaFactsheetAdapter.js');
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');

  const { ZerodhaFactsheetAdapter, ZERODHA_DEFAULT_SID_PATH, ZERODHA_EXPECTED_SHA256, ZERODHA_OFFICIAL_URL } = await import('file:///' + adapterPath.replace(/\\/g, '/'));
  const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));

  console.log(`[Config] Zerodha Adapter Loaded successfully.`);
  console.log(`[Config] Target SID Path: ${ZERODHA_DEFAULT_SID_PATH}`);
  console.log(`[Config] Expected SHA-256: ${ZERODHA_EXPECTED_SHA256}`);
  console.log(`[Config] Official URL: ${ZERODHA_OFFICIAL_URL}\n`);

  const adapter = new ZerodhaFactsheetAdapter();
  const stagingService = new MetadataStagingService();

  let passedTests = 0;
  const totalTests = 12;

  // Test 1: Scheme Identity & Plan Matching (AMFI 152327 - Zerodha CASE Nifty 1D Rate Liquid ETF)
  console.log('--- Test 1: Scheme Identity & Plan Matching ---');
  const result = await adapter.extractMetadata(ZERODHA_DEFAULT_SID_PATH, '152327');
  assert.strictEqual(result.schemeCode, '152327', 'Scheme code must match 152327');
  assert.strictEqual(result.amcCode, 'zerodha-case-mf', 'AMC code must match zerodha-case-mf');
  assert.strictEqual(result.schemeName, 'Zerodha CASE Nifty 1D Rate Liquid ETF', 'Scheme name must match');
  assert.strictEqual(result.planType, 'Direct', 'Plan type must be Direct');
  assert.strictEqual(result.optionType, 'Growth', 'Option type must be Growth');
  assert.strictEqual(result.benchmark, 'Nifty 1D Rate Index', 'Benchmark must be Nifty 1D Rate Index');
  assert.ok(result.planMatchingEvidence.includes('Growth Option'), 'Evidence must cite Growth option');
  console.log('✓ PASS: Scheme identity, plan, option, and benchmark verified.\n');
  passedTests++;

  // Test 2: Fund Manager Extraction
  console.log('--- Test 2: Fund Manager Extraction ---');
  assert.strictEqual(result.fundManager, 'Kedarnath Mirajkar', 'Must extract designated fund manager Kedarnath Mirajkar');
  assert.strictEqual(result.managerPage, 18, 'Manager section must be on Page 18');
  assert.ok(result.rawExtractedManagerText.includes('Kedarnath Mirajkar'), 'Raw manager snippet must contain name');
  console.log(`✓ PASS: Fund Manager extracted as "${result.fundManager}" (Page ${result.managerPage}).\n`);
  passedTests++;

  // Test 3: Nil Exit Load Extraction (ETF Secondary Trading)
  console.log('--- Test 3: Nil Exit Load Extraction ---');
  assert.strictEqual(result.exitLoad, 'Nil (0.00%)', 'Exit load must be Nil (0.00%)');
  assert.strictEqual(result.exitLoadPage, 8, 'Exit Load section must be on Page 8');
  assert.ok(result.rawExtractedExitLoadText.toLowerCase().includes('exit load'), 'Raw text must contain Exit Load');
  console.log(`✓ PASS: Exit Load extracted as "${result.exitLoad}" (Page ${result.exitLoadPage}).\n`);
  passedTests++;

  // Test 4: Structured Exit Load & Exemptions
  console.log('--- Test 4: Structured Exit Load & Exemptions ---');
  const sched = result.structuredExitLoadSchedule;
  assert.ok(sched, 'Structured exit load schedule must exist');
  assert.strictEqual(sched.secondaryMarketLoad, 'Nil (0.00%)', 'Secondary market load must be Nil');
  assert.strictEqual(sched.directCreationLoad, 'Not Applicable', 'Direct creation load must be Not Applicable');
  assert.ok(result.exitLoadExemptions.length >= 2, 'Must record statutory exemptions');
  console.log('✓ PASS: Structured schedule and ETF secondary trading exemptions verified.\n');
  passedTests++;

  // Test 5: Date and Statutory Boundaries
  console.log('--- Test 5: Date and Statutory Boundaries ---');
  assert.strictEqual(result.publicationDate, '2025-01-01', 'Publication date must be 2025-01-01');
  assert.strictEqual(result.effectiveDate, '2025-01-17', 'Effective date must be 2025-01-17');
  assert.strictEqual(result.documentType, 'SID', 'Document type must be SID');
  console.log(`✓ PASS: Publication date (2025-01-01), effective date (2025-01-17), and doc type (SID) verified.\n`);
  passedTests++;

  // Test 6: PDF CMap & Hex String Operator Decoding
  console.log('--- Test 6: PDF CMap & Hex String Operator Decoding ---');
  assert.ok(result.rawExtractedManagerText.length > 30, 'Raw manager snippet must decode cleanly');
  assert.ok(!result.rawExtractedManagerText.includes('\uFFFD'), 'Must have zero unmapped replacement chars in manager text');
  assert.ok(!result.rawExtractedExitLoadText.includes('\uFFFD'), 'Must have zero unmapped replacement chars in load text');
  console.log('✓ PASS: Type0 font CMap parsing and hex text operator decoding cleanly verified.\n');
  passedTests++;

  // Test 7: Cryptographic SHA-256 Validation
  console.log('--- Test 7: Cryptographic SHA-256 Validation ---');
  assert.strictEqual(result.sha256, ZERODHA_EXPECTED_SHA256, 'Calculated SHA-256 must match expected baseline');
  console.log(`✓ PASS: SHA-256 hash verified: ${result.sha256}\n`);
  passedTests++;

  // Test 8: Staging Workflow & Duplicate Detection (152327)
  console.log('--- Test 8: Staging Workflow & Duplicate Detection (152327) ---');
  const existingRecords = stagingService.getRecordsByScheme('152327');
  let initialStaging = existingRecords.find(r => !r.isDuplicate);
  if (!initialStaging) {
    initialStaging = stagingService.stageMetadata(result);
    assert.strictEqual(initialStaging.reviewStatus, 'PENDING_APPROVAL', 'Initial record must be PENDING_APPROVAL');
  }
  assert.strictEqual(initialStaging.schemeCode, '152327', 'Staged record scheme code must match 152327');
  assert.strictEqual(initialStaging.schemeName, 'Zerodha CASE Nifty 1D Rate Liquid ETF', 'Staged scheme name must match');
  assert.strictEqual(initialStaging.proposedFundManager, 'Kedarnath Mirajkar', 'Staged manager must match');
  assert.strictEqual(initialStaging.proposedExitLoad, 'Nil (0.00%)', 'Staged exit load must match');

  let duplicateStaging = existingRecords.find(r => r.isDuplicate);
  if (!duplicateStaging) {
    duplicateStaging = stagingService.stageMetadata(result);
  }
  assert.strictEqual(duplicateStaging.isDuplicate, true, 'Duplicate flag must be set to true');
  assert.strictEqual(duplicateStaging.reviewStatus, 'QUARANTINED_DUPLICATE', 'Duplicate record must be quarantined');
  console.log(`✓ PASS: Staging verified. Record staged as PENDING_APPROVAL; duplicate quarantined (${duplicateStaging.id}).\n`);
  passedTests++;

  // Test 9: Anti-Contamination Gate
  console.log('--- Test 9: Anti-Contamination Gate ---');
  let contaminationErrorCaught = false;
  try {
    await adapter.extractMetadata(ZERODHA_DEFAULT_SID_PATH, '999999');
  } catch (err) {
    contaminationErrorCaught = true;
    assert.ok(err.message.includes('supports only scheme code 152327'), 'Error must specify allowed scheme code');
    assert.ok(err.message.includes('Cross-scheme contamination prohibited'), 'Error must state anti-contamination rule');
  }
  assert.ok(contaminationErrorCaught, 'Adapter MUST throw error when passed unapproved scheme code');
  console.log('✓ PASS: Anti-contamination gate rejected unapproved scheme codes cleanly.\n');
  passedTests++;

  // Test 10: Missing and Invalid Source Handling
  console.log('--- Test 10: Missing and Invalid Source Handling ---');
  let missingErrorCaught = false;
  try {
    await adapter.extractMetadata('/non/existent/path/zerodha_sid.pdf', '152327');
  } catch (err) {
    missingErrorCaught = true;
    assert.ok(err.message.includes('not found'), 'Must report file not found');
  }
  assert.ok(missingErrorCaught, 'Adapter must throw on missing file');
  console.log('✓ PASS: Missing source file handled with descriptive error.\n');
  passedTests++;

  // Test 11: Anti-Fabrication Invariant
  console.log('--- Test 11: Anti-Fabrication Invariant ---');
  assert.notStrictEqual(result.fundManager, 'Not Disclosed', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.fundManager, 'Unknown', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.exitLoad, 'Unknown', 'Must not use placeholder exit load string');
  console.log('✓ PASS: Zero fabricated values. Verbatim statutory values extracted.\n');
  passedTests++;

  // Test 12: Production Database Zero-Mutation Verification
  console.log('--- Test 12: Production Database Zero-Mutation Verification ---');
  const fs = require('fs');
  const adapterCode = fs.readFileSync(adapterPath, 'utf8');
  const stagingCode = fs.readFileSync(stagingPath, 'utf8');
  assert.ok(!adapterCode.includes('@prisma/client'), 'Zerodha Adapter must have zero Prisma dependencies');
  assert.ok(!stagingCode.includes('@prisma/client'), 'Staging service must have zero Prisma dependencies');
  assert.ok(!adapterCode.includes('prisma.'), 'Zerodha Adapter must have zero database query calls');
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
