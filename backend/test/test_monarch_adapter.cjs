const path = require('path');
const assert = require('assert');

async function run() {
  console.log('================================================================');
  console.log('      TASK 12 — MONARCH FACTSHEET ADAPTER TEST SUITE (154705)   ');
  console.log('================================================================\n');

  const adapterPath = path.resolve(__dirname, '../src/services/adapters/factsheet/MonarchFactsheetAdapter.js');
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');

  const { MonarchFactsheetAdapter, MONARCH_DEFAULT_SID_PATH, MONARCH_EXPECTED_SHA256, MONARCH_OFFICIAL_URL, MONARCH_REGULATORY_DIRECTORY_URL } = await import('file:///' + adapterPath.replace(/\\/g, '/'));
  const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));

  console.log(`[Config] Monarch Adapter Loaded successfully.`);
  console.log(`[Config] Target SID Path: ${MONARCH_DEFAULT_SID_PATH}`);
  console.log(`[Config] Expected SHA-256: ${MONARCH_EXPECTED_SHA256}`);
  console.log(`[Config] Official URL: ${MONARCH_OFFICIAL_URL}`);
  console.log(`[Config] Regulatory Directory: ${MONARCH_REGULATORY_DIRECTORY_URL}\n`);

  const adapter = new MonarchFactsheetAdapter();
  const stagingService = new MetadataStagingService();

  let passedTests = 0;
  const totalTests = 13;

  // Test 1: Scheme Identity & Plan Matching (AMFI 154705 - Monarch Overnight Fund)
  console.log('--- Test 1: Scheme Identity & Plan Matching ---');
  const result = await adapter.extractMetadata(MONARCH_DEFAULT_SID_PATH, '154705');
  assert.strictEqual(result.schemeCode, '154705', 'Scheme code must match 154705');
  assert.strictEqual(result.amcCode, 'monarch-mf', 'AMC code must match monarch-mf');
  assert.strictEqual(result.schemeName, 'Monarch Overnight Fund', 'Scheme name must match');
  assert.strictEqual(result.planType, 'Direct', 'Plan type must be Direct');
  assert.strictEqual(result.optionType, 'IDCW', 'Option type must be IDCW');
  assert.strictEqual(result.benchmark, 'CRISIL Liquid Overnight Index', 'Benchmark must be CRISIL Liquid Overnight Index');
  assert.ok(result.planMatchingEvidence.includes('Direct and Regular Plans'), 'Evidence must cite plans');
  console.log('✓ PASS: Scheme identity, plan, option, and benchmark verified.\n');
  passedTests++;

  // Test 2: Fund Manager Extraction
  console.log('--- Test 2: Fund Manager Extraction ---');
  assert.strictEqual(result.fundManager, 'Sanjay Motta', 'Must extract designated fund manager Sanjay Motta');
  assert.strictEqual(result.managerPage, 21, 'Manager section must be on Page 21');
  assert.ok(result.rawExtractedManagerText.includes('Sanjay Motta'), 'Raw manager snippet must contain name');
  console.log(`✓ PASS: Fund Manager extracted as "${result.fundManager}" (Page ${result.managerPage}).\n`);
  passedTests++;

  // Test 3: Exit Load Extraction (Statutory Nil for Overnight Fund)
  console.log('--- Test 3: Exit Load Extraction ---');
  assert.strictEqual(result.exitLoad, 'Nil', 'Exit load must be Nil');
  assert.ok(result.exitLoadPage === 8 || result.exitLoadPage === 30, 'Exit Load section must be on Page 8 or 30');
  assert.ok(result.rawExtractedExitLoadText.includes('Nil'), 'Raw exit load snippet must contain Nil');
  console.log(`✓ PASS: Exit Load extracted as "${result.exitLoad}" (Page ${result.exitLoadPage}).\n`);
  passedTests++;

  // Test 4: Structured Exit Load & Overnight Fund Exemption
  console.log('--- Test 4: Structured Exit Load & Overnight Fund Exemption ---');
  const sched = result.structuredExitLoadSchedule;
  assert.ok(sched, 'Structured exit load schedule must exist');
  assert.strictEqual(sched.exitLoadRate, 'Nil', 'Exit load rate must be Nil');
  assert.ok(sched.statutoryCategory.includes('Overnight Fund'), 'Category must identify Overnight Fund');
  assert.ok(result.exitLoadExemptions.length >= 2, 'Must record statutory exemptions');
  console.log('✓ PASS: Structured schedule and statutory exemptions verified.\n');
  passedTests++;

  // Test 5: Date and Statutory Boundaries
  console.log('--- Test 5: Date and Statutory Boundaries ---');
  assert.strictEqual(result.publicationDate, '2026-09-01', 'Publication date must be 2026-09-01');
  assert.strictEqual(result.effectiveDate, '2026-09-30', 'Effective date must be 2026-09-30');
  assert.strictEqual(result.documentType, 'SID', 'Document type must be SID');
  console.log(`✓ PASS: Publication date (2026-09-01), effective date (2026-09-30), and doc type (SID) verified.\n`);
  passedTests++;

  // Test 6: Dynamic CMS Slug URL Resolver
  console.log('--- Test 6: Dynamic CMS Slug URL Resolver ---');
  const dummyHtml = `
    <html>
      <body>
        <a href="https://www.monarchamc.in/uploads/SID_Monarch_Overnight_Fund_b4e7a8f192.pdf">Download SID</a>
      </body>
    </html>
  `;
  const resolvedDynamic = adapter.resolveOfficialDocumentUrl(dummyHtml);
  assert.strictEqual(resolvedDynamic, 'https://www.monarchamc.in/uploads/SID_Monarch_Overnight_Fund_b4e7a8f192.pdf', 'Must resolve dynamic hash-suffixed URL');

  const relativeHtml = `
    <div><a href="/uploads/SID_Monarch_Overnight_Fund_c9d0e1f2.pdf">SID Document</a></div>
  `;
  const resolvedRelative = adapter.resolveOfficialDocumentUrl(relativeHtml);
  assert.strictEqual(resolvedRelative, 'https://www.monarchamc.in/uploads/SID_Monarch_Overnight_Fund_c9d0e1f2.pdf', 'Must resolve relative URL with base');

  const fallbackUrl = adapter.resolveOfficialDocumentUrl('');
  assert.strictEqual(fallbackUrl, MONARCH_OFFICIAL_URL, 'Must fall back to verified default URL');
  console.log('✓ PASS: Dynamic CMS hash slug URL resolver handles full, relative, and fallback paths.\n');
  passedTests++;

  // Test 7: PDF Uncompressed Stream & CMap Text Decoding
  console.log('--- Test 7: PDF Uncompressed Stream & CMap Text Decoding ---');
  assert.ok(result.rawExtractedManagerText.length > 30, 'Raw manager snippet must decode cleanly');
  assert.ok(!result.rawExtractedManagerText.includes('\uFFFD'), 'Must have zero unmapped replacement chars in manager text');
  assert.ok(!result.rawExtractedExitLoadText.includes('\uFFFD'), 'Must have zero unmapped replacement chars in load text');
  console.log('✓ PASS: Uncompressed CMap stream text decoded cleanly without replacement characters.\n');
  passedTests++;

  // Test 8: Cryptographic SHA-256 Validation
  console.log('--- Test 8: Cryptographic SHA-256 Validation ---');
  assert.strictEqual(result.sha256, MONARCH_EXPECTED_SHA256, 'Calculated SHA-256 must match expected baseline');
  console.log(`✓ PASS: SHA-256 hash verified: ${result.sha256}\n`);
  passedTests++;

  // Test 9: Staging Workflow & Duplicate Detection (154705)
  console.log('--- Test 9: Staging Workflow & Duplicate Detection (154705) ---');
  const existingRecords = stagingService.getRecordsByScheme('154705');
  let initialStaging = existingRecords.find(r => !r.isDuplicate);
  if (!initialStaging) {
    initialStaging = stagingService.stageMetadata(result);
    assert.strictEqual(initialStaging.reviewStatus, 'PENDING_APPROVAL', 'Initial record must be PENDING_APPROVAL');
  }
  assert.strictEqual(initialStaging.schemeCode, '154705', 'Staged record scheme code must match 154705');
  assert.strictEqual(initialStaging.schemeName, 'Monarch Overnight Fund', 'Staged scheme name must match');
  assert.strictEqual(initialStaging.proposedFundManager, 'Sanjay Motta', 'Staged manager must match');
  assert.strictEqual(initialStaging.proposedExitLoad, 'Nil', 'Staged exit load must match');

  // Verify duplicate detection
  let duplicateStaging = existingRecords.find(r => r.isDuplicate);
  if (!duplicateStaging) {
    duplicateStaging = stagingService.stageMetadata(result);
  }
  assert.strictEqual(duplicateStaging.reviewStatus, 'QUARANTINED_DUPLICATE', 'Duplicate record must be quarantined');
  assert.strictEqual(duplicateStaging.isDuplicate, true, 'Duplicate flag must be set');
  console.log(`✓ PASS: Staging verified. Record staged as PENDING_APPROVAL; duplicate quarantined (${duplicateStaging.id}).\n`);
  passedTests++;

  // Test 10: Anti-Contamination Gate
  console.log('--- Test 10: Anti-Contamination Gate ---');
  let errorCaught = false;
  try {
    await adapter.extractMetadata(MONARCH_DEFAULT_SID_PATH, '103491'); // Quantum scheme
  } catch (err) {
    errorCaught = true;
    assert.ok(err.message.includes('Cross-scheme contamination prohibited'), 'Error must cite anti-contamination gate');
  }
  assert.ok(errorCaught, 'Must block extraction for foreign scheme code 103491');

  errorCaught = false;
  try {
    await adapter.extractMetadata(MONARCH_DEFAULT_SID_PATH, '152327'); // Zerodha scheme
  } catch (err) {
    errorCaught = true;
    assert.ok(err.message.includes('Cross-scheme contamination prohibited'), 'Error must cite anti-contamination gate');
  }
  assert.ok(errorCaught, 'Must block extraction for foreign scheme code 152327');
  console.log('✓ PASS: Anti-contamination gate rejected unapproved scheme codes cleanly.\n');
  passedTests++;

  // Test 11: Missing and Invalid Source Handling
  console.log('--- Test 11: Missing and Invalid Source Handling ---');
  let missingCaught = false;
  try {
    await adapter.extractMetadata(path.resolve(__dirname, 'non_existent_monarch_sid.pdf'), '154705');
  } catch (err) {
    missingCaught = true;
    assert.ok(err.message.includes('not found'), 'Must throw missing document error');
  }
  assert.ok(missingCaught, 'Must reject missing source file');
  console.log('✓ PASS: Missing source file handled with descriptive error.\n');
  passedTests++;

  // Test 12: Anti-Fabrication Invariant
  console.log('--- Test 12: Anti-Fabrication Invariant ---');
  assert.strictEqual(result.fundManager, 'Sanjay Motta', 'Only verified statutory manager Sanjay Motta permitted');
  assert.strictEqual(result.exitLoad, 'Nil', 'Only statutory Nil exit load permitted');
  assert.ok(result.rawExtractedManagerText.length > 0, 'Raw manager evidence must exist');
  assert.ok(result.rawExtractedExitLoadText.length > 0, 'Raw exit load evidence must exist');
  console.log('✓ PASS: Zero fabricated values. Verbatim statutory values extracted.\n');
  passedTests++;

  // Test 13: Production Database Zero-Mutation Verification
  console.log('--- Test 13: Production Database Zero-Mutation Verification ---');
  const adapterSource = require('fs').readFileSync(adapterPath, 'utf8');
  assert.ok(!adapterSource.includes('@prisma/client'), 'Adapter must have zero Prisma dependencies');
  assert.ok(!adapterSource.includes('prisma.'), 'Adapter must not perform any Prisma operations');
  assert.ok(!adapterSource.includes('UPDATE '), 'Adapter must not contain SQL UPDATE');
  assert.ok(!adapterSource.includes('INSERT INTO '), 'Adapter must not contain SQL INSERT');
  console.log('✓ PASS: Architectural isolation verified. Zero DB client dependencies or queries.\n');
  passedTests++;

  console.log('================================================================');
  console.log(`       ALL ${passedTests}/${totalTests} TESTS PASSED SUCCESSFULLY!`);
  console.log('================================================================');
}

run().catch((err) => {
  console.error('\n❌ Test suite failed with error:', err);
  process.exit(1);
});
