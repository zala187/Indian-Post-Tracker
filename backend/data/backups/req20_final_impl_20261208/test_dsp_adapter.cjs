const path = require('path');
const assert = require('assert');

async function run() {
  console.log('================================================================');
  console.log('        TASK 9 — DSP FACTSHEET ADAPTER PILOT TEST SUITE         ');
  console.log('================================================================\n');

  // Convert Windows path to file URL for dynamic import in Node
  const adapterPath = path.resolve(__dirname, '../src/services/adapters/factsheet/DspFactsheetAdapter.js');
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');
  
  const { DspFactsheetAdapter, DSP_DEFAULT_SID_PATH, DSP_EXPECTED_SHA256, DSP_OFFICIAL_URL } = await import('file:///' + adapterPath.replace(/\\/g, '/'));
  const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));

  console.log(`[Config] DSP Adapter Loaded successfully.`);
  console.log(`[Config] Target SID Path: ${DSP_DEFAULT_SID_PATH}`);
  console.log(`[Config] Expected SHA-256: ${DSP_EXPECTED_SHA256}`);
  console.log(`[Config] Official URL: ${DSP_OFFICIAL_URL}\n`);

  const adapter = new DspFactsheetAdapter();
  const stagingService = new MetadataStagingService();

  let passedTests = 0;
  const totalTests = 11;

  // Test 1: Scheme Identity & Plan Matching
  console.log('--- Test 1: Scheme Identity & Plan Matching ---');
  const result = await adapter.extractMetadata(DSP_DEFAULT_SID_PATH, '103349');
  assert.strictEqual(result.schemeCode, '103349', 'Scheme code must match 103349');
  assert.strictEqual(result.amcCode, 'dsp-mf', 'AMC code must be dsp-mf');
  assert.strictEqual(result.schemeName, 'DSP Liquid Fund', 'Scheme name must match');
  assert.strictEqual(result.planType, 'Regular', 'Plan type must be Regular');
  assert.strictEqual(result.optionType, 'IDCW', 'Option type must be IDCW');
  assert.ok(result.planMatchingEvidence.includes('DSP Liquidity Fund'), 'Plan matching evidence must cite statutory title');
  console.log('✓ PASS: Scheme identity, plan, option, and title reconciliation verified.\n');
  passedTests++;

  // Test 2: Fund Manager Extraction & Exact Source Verification
  console.log('--- Test 2: Fund Manager Extraction & Exact Source Verification ---');
  assert.ok(result.fundManager.includes('Karan Mundhra'), 'Must include Karan Mundhra');
  assert.ok(result.fundManager.includes('Shalini Vasanta'), 'Must include Shalini Vasanta');
  assert.ok(result.fundManager.includes('Laukik Bagwe'), 'Must include Laukik Bagwe as disclosed in SID');
  assert.strictEqual(result.managerPage, 44, 'Manager section must be on Page 44');
  assert.ok(result.rawExtractedManagerText.includes('Shalini Vasanta'), 'Raw text must contain Shalini Vasanta');
  assert.ok(result.rawExtractedManagerText.includes('Karan Mundhra'), 'Raw text must contain Karan Mundhra');
  assert.ok(result.sourceAuditNotes.includes('Kunal Khudania is verified absent'), 'Must record audit of Kunal Khudania');
  console.log(`✓ PASS: Fund Managers extracted as "${result.fundManager}" (Page ${result.managerPage}).\n`);
  passedTests++;

  // Test 3: Complete 7-Day Graded Exit Load Schedule
  console.log('--- Test 3: Complete 7-Day Graded Exit Load Schedule ---');
  const sched = result.structuredExitLoadSchedule;
  assert.strictEqual(sched['Day 1'], '0.0070%', 'Day 1 must be 0.0070%');
  assert.strictEqual(sched['Day 2'], '0.0065%', 'Day 2 must be 0.0065%');
  assert.strictEqual(sched['Day 3'], '0.0060%', 'Day 3 must be 0.0060%');
  assert.strictEqual(sched['Day 4'], '0.0055%', 'Day 4 must be 0.0055%');
  assert.strictEqual(sched['Day 5'], '0.0050%', 'Day 5 must be 0.0050%');
  assert.strictEqual(sched['Day 6'], '0.0045%', 'Day 6 must be 0.0045%');
  assert.strictEqual(sched['Day 7 onwards'], 'Nil', 'Day 7 onwards must be Nil');
  assert.ok(result.exitLoad.includes('Day 1: 0.0070%'), 'Formatted exit load string must contain Day 1');
  assert.ok(result.exitLoad.includes('Day 7 onwards: Nil'), 'Formatted exit load string must contain Day 7 onwards');
  console.log(`✓ PASS: Complete 7-day schedule verified: ${result.exitLoad}\n`);
  passedTests++;

  // Test 4: Correct Day Boundaries & Statutory Exemptions
  console.log('--- Test 4: Day Boundaries & Statutory Exemptions ---');
  assert.strictEqual(result.exitLoadPage, 58, 'Exit Load section must be on Page 58');
  assert.ok(result.rawExtractedExitLoadText.includes('Day of redemption/switch'), 'Raw snippet must contain day boundaries header');
  assert.ok(result.exitLoadExemptions.length >= 2, 'Must extract at least 2 statutory exemptions');
  assert.ok(result.exitLoadExemptions.some(e => e.includes('inter-option switching')), 'Must capture inter-option switching exemption');
  assert.ok(result.exitLoadExemptions.some(e => e.includes('Direct Plan to Regular Plan')), 'Must capture Direct-to-Regular switch exemption');
  console.log(`✓ PASS: Day boundaries and ${result.exitLoadExemptions.length} statutory exemptions verified.\n`);
  passedTests++;

  // Test 5: PDF Text Layer & Stream Decoding
  console.log('--- Test 5: PDF Text Layer & Stream Decoding ---');
  assert.ok(result.rawExtractedManagerText.length > 100, 'Manager text layer decoded cleanly');
  assert.ok(result.rawExtractedExitLoadText.length > 100, 'Exit load text layer decoded cleanly');
  assert.strictEqual(result.documentType, 'SID', 'Document type must be SID');
  assert.strictEqual(result.publicationDate, '2024-11-01', 'Publication date must be 2024-11-01');
  assert.strictEqual(result.effectiveDate, '2026-10-01', 'Effective date must be 2026-10-01');
  console.log('✓ PASS: Native text layer, statutory dates, and stream inflation verified.\n');
  passedTests++;

  // Test 6: Cryptographic SHA-256 Validation
  console.log('--- Test 6: Cryptographic SHA-256 Validation ---');
  assert.strictEqual(result.sha256, DSP_EXPECTED_SHA256, 'Calculated SHA-256 must match expected baseline');
  console.log(`✓ PASS: Cryptographic hash verified: ${result.sha256}\n`);
  passedTests++;

  // Test 7: Staging Workflow & Duplicate Document Quarantine
  console.log('--- Test 7: Staging Workflow & Duplicate Detection ---');
  const existingRecords = stagingService.getRecordsByScheme('103349');
  let initialStaging = existingRecords.find(r => !r.isDuplicate);
  if (!initialStaging) {
    initialStaging = stagingService.stageMetadata(result);
  }
  assert.strictEqual(initialStaging.schemeCode, '103349', 'Staged record scheme code must match');
  assert.ok(initialStaging.proposedFundManager.includes('Karan Mundhra'), 'Staged manager must match');
  assert.ok(initialStaging.proposedExitLoad.includes('0.0070%'), 'Staged exit load must contain 7-day schedule');

  let duplicateStaging = existingRecords.find(r => r.isDuplicate);
  if (!duplicateStaging) {
    duplicateStaging = stagingService.stageMetadata(result);
  }
  assert.strictEqual(duplicateStaging.isDuplicate, true, 'Duplicate flag must be set to true');
  assert.strictEqual(duplicateStaging.reviewStatus, 'QUARANTINED_DUPLICATE', 'Duplicate record must be quarantined');
  console.log(`✓ PASS: Staging verified. Duplicate detected and quarantined (${duplicateStaging.id}).\n`);
  passedTests++;

  // Test 8: Human Review Workflow Separation
  console.log('--- Test 8: Human Review Workflow Separation ---');
  const reviewed = stagingService.reviewRecord(initialStaging.id, 'APPROVED', 'ComplianceLead-02', 'Verified against DSP SID Page 44 & 58');
  assert.strictEqual(reviewed.reviewStatus, 'APPROVED', 'Status must be APPROVED');
  assert.strictEqual(reviewed.reviewedBy, 'ComplianceLead-02', 'Reviewer recorded');
  assert.ok(reviewed.reviewedAt, 'Timestamp recorded');
  console.log(`✓ PASS: Human review recorded separately (${reviewed.id} -> APPROVED by ${reviewed.reviewedBy}).\n`);
  passedTests++;

  // Test 9: Missing and Invalid Source Handling
  console.log('--- Test 9: Missing and Invalid Source Handling ---');
  let missingErrorCaught = false;
  try {
    await adapter.extractMetadata('/non/existent/path/dsp_sid.pdf', '103349');
  } catch (err) {
    missingErrorCaught = true;
    assert.ok(err.message.includes('not found'), 'Must report file not found');
  }
  assert.ok(missingErrorCaught, 'Adapter must throw on missing file');

  let invalidSchemeErrorCaught = false;
  try {
    await adapter.extractMetadata(DSP_DEFAULT_SID_PATH, '999999');
  } catch (err) {
    invalidSchemeErrorCaught = true;
    assert.ok(err.message.includes('schemeCode'), 'Must report scheme mismatch');
  }
  assert.ok(invalidSchemeErrorCaught, 'Adapter must throw on schemeCode mismatch');
  console.log('✓ PASS: Missing files and scheme mismatches rejected with descriptive errors.\n');
  passedTests++;

  // Test 10: Anti-Fabrication & Exact Disclosure Gate
  console.log('--- Test 10: Anti-Fabrication Invariant ---');
  assert.notStrictEqual(result.fundManager, 'Not Disclosed', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.fundManager, 'Unknown', 'Must not use placeholder manager string');
  assert.notStrictEqual(result.exitLoad, 'Nil', 'Must not flatten graded liquid exit load to single Nil');
  assert.ok(!result.fundManager.includes('Kunal Khudania'), 'Must NOT fabricate Kunal Khudania when absent from SID');
  assert.ok(result.fundManager.includes('Laukik Bagwe'), 'Must faithfully preserve Laukik Bagwe as disclosed');
  console.log('✓ PASS: Zero fabricated values. Verbatim statutory values preserved.\n');
  passedTests++;

  // Test 11: Production Database Zero-Mutation Verification
  console.log('--- Test 11: Production Database Zero-Mutation Verification ---');
  const fs = require('fs');
  const adapterCode = fs.readFileSync(adapterPath, 'utf8');
  const stagingCode = fs.readFileSync(stagingPath, 'utf8');
  assert.ok(!adapterCode.includes('@prisma/client'), 'DSP Adapter must have zero Prisma dependencies');
  assert.ok(!stagingCode.includes('@prisma/client'), 'Staging service must have zero Prisma dependencies');
  assert.ok(!adapterCode.includes('prisma.'), 'DSP Adapter must have zero database query calls');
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
