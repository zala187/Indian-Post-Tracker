const path = require('path');
const assert = require('assert');
const fs = require('fs');

async function run() {
  console.log('================================================================');
  console.log('  TASK 13 — 10-AMC INTEGRATION & REGRESSION TEST SUITE          ');
  console.log('================================================================\n');

  const registryPath = path.resolve(__dirname, '../src/services/adapters/factsheet/FactsheetAdapterRegistry.js');
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');

  const { FactsheetAdapterRegistry, PILOT_SCHEME_DEFINITIONS } = await import('file:///' + registryPath.replace(/\\/g, '/'));
  const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));

  const registry = new FactsheetAdapterRegistry();
  const stagingService = new MetadataStagingService();

  let passedTests = 0;
  const totalTests = 14;

  // Test 1: Pilot Definitions & Registry Completeness (10 Schemes)
  console.log('--- Test 1: Pilot Definitions & Registry Completeness ---');
  assert.strictEqual(PILOT_SCHEME_DEFINITIONS.length, 10, 'Pilot cohort must contain exactly 10 schemes');
  assert.strictEqual(registry.getActiveSchemeCodes().length, 9, 'Exactly 9 schemes must be ACTIVE');
  assert.strictEqual(registry.getUnresolvedSchemeCodes().length, 1, 'Exactly 1 scheme must be UNRESOLVED / PENDING');
  assert.strictEqual(registry.getUnresolvedSchemeCodes()[0], '109472', 'Unresolved scheme must be Nippon Corporate Bond (109472)');
  console.log('✓ PASS: Exactly 10 pilot schemes defined (9 ACTIVE, 1 PENDING_SID_VERIFICATION).\n');
  passedTests++;

  // Test 2: Scheme-to-AMC Mapping Accuracy
  console.log('--- Test 2: Scheme-to-AMC Mapping Accuracy ---');
  const expectedMappings = {
    '119421': 'tata-mf',
    '103349': 'dsp-mf',
    '148475': 'baroda-bnp-paribas-mf',
    '152137': 'helios-mf',
    '103491': 'quantum-mf',
    '151753': 'samco-mf',
    '152327': 'zerodha-case-mf',
    '153739': 'capitalmind-mf',
    '154705': 'monarch-mf',
    '109472': 'nippon-mf'
  };
  for (const [code, amc] of Object.entries(expectedMappings)) {
    const def = registry.getSchemeDefinition(code);
    assert.ok(def, `Definition must exist for ${code}`);
    assert.strictEqual(def.amcCode, amc, `AMC for ${code} must be ${amc}`);
  }
  console.log('✓ PASS: All 10 scheme-to-AMC mappings match verified pilot definitions.\n');
  passedTests++;

  // Test 3: Nippon Isolation & Blocker Enforcement (Part B Decision)
  console.log('--- Test 3: Nippon Isolation & Blocker Enforcement ---');
  const nipponDef = registry.getSchemeDefinition('109472');
  assert.strictEqual(nipponDef.status, 'PENDING_SID_VERIFICATION', 'Nippon status must be PENDING_SID_VERIFICATION');
  assert.strictEqual(nipponDef.adapterClass, null, 'Nippon adapter class must be null');
  let nipponBlocked = false;
  try {
    await registry.extractMetadata('109472');
  } catch (err) {
    nipponBlocked = true;
    assert.ok(err.message.includes('PENDING_SID_VERIFICATION'), 'Error must state PENDING_SID_VERIFICATION');
    assert.ok(err.message.includes('cross-reference pending'), 'Error must state cross-reference pending');
  }
  assert.ok(nipponBlocked, 'Registry MUST block extraction for unverified Nippon scheme');
  console.log('✓ PASS: Nippon isolation enforced. Zero adapter execution or staging allowed.\n');
  passedTests++;

  // Test 4: Anti-Contamination Gate Across Entire Subsystem
  console.log('--- Test 4: Anti-Contamination Gate Across Subsystem ---');
  const invalidCodes = ['118778', '103176', '149639', '999999', 'INVALID'];
  for (const inv of invalidCodes) {
    let errCaught = false;
    try {
      await registry.extractMetadata(inv);
    } catch (err) {
      errCaught = true;
      assert.ok(err.message.includes('Anti-contamination gate'), `Error for ${inv} must cite anti-contamination gate`);
    }
    assert.ok(errCaught, `Registry must reject unapproved scheme code ${inv}`);
  }
  console.log('✓ PASS: Anti-contamination gate rejected unapproved scheme codes.\n');
  passedTests++;

  // Test 5: End-to-End Extraction Across All 9 Active Schemes
  console.log('--- Test 5: End-to-End Extraction Across All 9 Active Schemes ---');
  const activeCodes = registry.getActiveSchemeCodes();
  const extractionResults = {};

  for (const sCode of activeCodes) {
    const res = await registry.extractMetadata(sCode);
    assert.strictEqual(res.schemeCode, sCode, `Extracted code must match ${sCode}`);
    assert.ok(res.fundManager && res.fundManager.length > 0, `Fund Manager must exist for ${sCode}`);
    assert.ok(res.exitLoad && res.exitLoad.length > 0, `Exit Load must exist for ${sCode}`);
    assert.ok(res.sha256 && res.sha256.length === 64, `Valid SHA-256 required for ${sCode}`);
    extractionResults[sCode] = res;
    console.log(`  [Extracted ${sCode}] ${res.schemeName} | Manager: ${res.fundManager} | Load: ${res.exitLoad.slice(0, 35)}...`);
  }
  assert.strictEqual(Object.keys(extractionResults).length, 9, 'Must successfully extract all 9 active schemes');
  console.log('✓ PASS: 9/9 active schemes extracted successfully end-to-end.\n');
  passedTests++;

  // Test 6: Verbatim Manager Identity Verification
  console.log('--- Test 6: Verbatim Manager Identity Verification ---');
  assert.strictEqual(extractionResults['119421'].fundManager, 'Amit Somani');
  assert.ok(extractionResults['103349'].fundManager.includes('Shalini Vasanta'));
  assert.ok(extractionResults['103349'].fundManager.includes('Karan Mundhra'));
  assert.ok(extractionResults['103349'].fundManager.includes('Laukik Bagwe'));
  assert.ok(extractionResults['148475'].fundManager.includes('Jitendra Sriram'));
  assert.ok(extractionResults['148475'].fundManager.includes('Kirtan Mehta'));
  assert.ok(extractionResults['152137'].fundManager.includes('Alok Bahl'));
  assert.ok(extractionResults['152137'].fundManager.includes('Pratik Singh'));
  assert.ok(extractionResults['103491'].fundManager.includes('George Thomas'));
  assert.ok(extractionResults['103491'].fundManager.includes('Christy Mathai'));
  assert.ok(extractionResults['151753'].fundManager.includes('Umeshkumar Mehta'));
  assert.strictEqual(extractionResults['152327'].fundManager, 'Kedarnath Mirajkar');
  assert.strictEqual(extractionResults['153739'].fundManager, 'Anoop Vijaykumar');
  assert.strictEqual(extractionResults['154705'].fundManager, 'Sanjay Motta');
  console.log('✓ PASS: All fund managers match official statutory disclosures.\n');
  passedTests++;

  // Test 7: Verbatim Exit Load Verification
  console.log('--- Test 7: Verbatim Exit Load Verification ---');
  assert.strictEqual(extractionResults['119421'].exitLoad, 'Nil');
  assert.ok(extractionResults['103349'].exitLoad.includes('Day 1: 0.0070%'));
  assert.ok(extractionResults['148475'].exitLoad.includes('Up to 10% of units within 365 days: Nil'));
  assert.ok(extractionResults['152137'].exitLoad.includes('Up to 10% of units within 3 months: Nil'));
  assert.ok(extractionResults['103491'].exitLoad.includes('Up to 10% of units within 730 days: Nil'));
  assert.ok(extractionResults['151753'].exitLoad.includes('30 days'));
  assert.strictEqual(extractionResults['152327'].exitLoad, 'Nil (0.00%)');
  assert.ok(extractionResults['153739'].exitLoad.includes('1.00% within 12 months'));
  assert.strictEqual(extractionResults['154705'].exitLoad, 'Nil');
  console.log('✓ PASS: All exit loads match official statutory disclosures.\n');
  passedTests++;

  // Test 8: Consistent Structured Metadata Contract
  console.log('--- Test 8: Consistent Structured Metadata Contract ---');
  const requiredKeys = [
    'schemeCode', 'amcCode', 'schemeName', 'planType', 'optionType',
    'fundManager', 'exitLoad', 'sourceUrl', 'documentType',
    'publicationDate', 'effectiveDate', 'sha256', 'managerPage',
    'exitLoadPage', 'rawExtractedManagerText', 'rawExtractedExitLoadText'
  ];
  for (const sCode of activeCodes) {
    const res = extractionResults[sCode];
    for (const key of requiredKeys) {
      assert.ok(res[key] !== undefined && res[key] !== null, `Key ${key} must exist on result for ${sCode}`);
    }
  }
  console.log('✓ PASS: All 9 adapters satisfy the unified metadata contract.\n');
  passedTests++;

  // Test 9: Unique Document Provenance & SHA-256 Hashes
  console.log('--- Test 9: Unique Document Provenance & SHA-256 Hashes ---');
  const hashes = activeCodes.map(c => extractionResults[c].sha256);
  const uniqueHashes = new Set(hashes);
  assert.strictEqual(uniqueHashes.size, 9, 'All 9 active schemes must have distinct document SHA-256 hashes');
  console.log('✓ PASS: Zero document hash collisions across all 9 active schemes.\n');
  passedTests++;

  // Test 10: Addendum Precedence Enforcement (Samco 151753)
  console.log('--- Test 10: Addendum Precedence Enforcement ---');
  const samcoRes = extractionResults['151753'];
  assert.strictEqual(samcoRes.isAddendumOverride, true, 'Samco must have isAddendumOverride true');
  assert.ok(samcoRes.controllingAddendumRef.includes('49/2026'), 'Samco must cite Notice 49/2026');
  assert.ok(samcoRes.exitLoad.includes('30 days'), 'Controlling 30-day addendum must override 365-day KIM');
  console.log('✓ PASS: Addendum precedence engine verified.\n');
  passedTests++;

  // Test 11: Staging Ledger Integrity Audit
  console.log('--- Test 11: Staging Ledger Integrity Audit ---');
  const primaryRecords = stagingService.loadPrimaryStagingRecords();
  const stagingRecords = stagingService.loadStagingRecords();
  assert.ok(primaryRecords.length >= 22, `Primary staging ledger must contain at least 22 records (got ${primaryRecords.length})`);

  const statusCounts = primaryRecords.reduce((acc, r) => {
    acc[r.reviewStatus] = (acc[r.reviewStatus] || 0) + 1;
    return acc;
  }, {});

  assert.ok((statusCounts['APPROVED'] || 0) >= 1, 'At least 1 record must be APPROVED (DSP 103349-3)');
  assert.ok((statusCounts['REJECTED'] || 0) >= 4, 'At least 4 records must be REJECTED');
  assert.ok((statusCounts['PENDING_APPROVAL'] || 0) >= 8, 'At least 8 records must be PENDING_APPROVAL');
  assert.ok((statusCounts['QUARANTINED_DUPLICATE'] || 0) >= 9, 'At least 9 records must be QUARANTINED_DUPLICATE');

  // Verify Task 13 pilot Nippon 109472 zero presence in primary 38-row ledger, and ALL Nippon SID records across primary + secondary remain strictly PENDING_APPROVAL
  const nipponPilotPrimary = primaryRecords.filter(r => r.schemeCode === '109472');
  assert.strictEqual(nipponPilotPrimary.length, 0, 'Zero records for unresolved Task 13 pilot scheme 109472 may exist in primary staging ledger');
  const nipponAllStaged = stagingRecords.filter(r => r.amcCode === 'nippon-mf');
  assert.ok(
    nipponAllStaged.every(r => r.reviewStatus === 'PENDING_APPROVAL'),
    'All staged Nippon SID records across primary + secondary batches must remain PENDING_APPROVAL until human compliance sign-off'
  );
  console.log(`✓ PASS: Staging ledger invariants intact (Primary: ${primaryRecords.length}, Combined: ${stagingRecords.length}; Primary Nippon 109472: 0; All ${nipponAllStaged.length} Nippon SID records PENDING_APPROVAL).\n`);
  passedTests++;

  // Test 12: Missing Source Handling Across Registry
  console.log('--- Test 12: Missing Source Handling Across Registry ---');
  let missingErrorCaught = false;
  try {
    await registry.extractMetadata('119421', '/non/existent/tata_sid.pdf');
  } catch (err) {
    missingErrorCaught = true;
    assert.ok(err.message.includes('not found') || err.message.includes('ENOENT'), 'Must report file not found');
  }
  assert.ok(missingErrorCaught, 'Must handle missing custom file path');
  console.log('✓ PASS: Missing source file handled with descriptive error.\n');
  passedTests++;

  // Test 13: Anti-Fabrication Invariant Across All Adapters
  console.log('--- Test 13: Anti-Fabrication Invariant Across All Adapters ---');
  for (const sCode of activeCodes) {
    const res = extractionResults[sCode];
    assert.ok(res.rawExtractedManagerText.length > 10, `Raw manager text must exist for ${sCode}`);
    assert.ok(res.rawExtractedExitLoadText.length > 10, `Raw exit load text must exist for ${sCode}`);
    assert.ok(!res.fundManager.includes('Not Disclosed'), `Placeholder manager forbidden for ${sCode}`);
    assert.ok(!res.fundManager.includes('Unknown'), `Placeholder manager forbidden for ${sCode}`);
    assert.ok(!res.exitLoad.includes('Unknown'), `Placeholder exit load forbidden for ${sCode}`);
  }
  console.log('✓ PASS: Zero fabricated values across all 9 adapters.\n');
  passedTests++;

  // Test 14: Production Database Zero-Mutation Verification
  console.log('--- Test 14: Production Database Zero-Mutation Verification ---');
  const registrySource = fs.readFileSync(registryPath, 'utf8');
  assert.ok(!registrySource.includes('@prisma/client'), 'Registry must not import @prisma/client');
  assert.ok(!registrySource.includes('prisma.'), 'Registry must not execute Prisma commands');
  assert.ok(!registrySource.includes('INSERT INTO'), 'Registry must not execute SQL INSERT');
  assert.ok(!registrySource.includes('UPDATE '), 'Registry must not execute SQL UPDATE');
  console.log('✓ PASS: Architectural isolation verified. Zero DB client dependencies or queries.\n');
  passedTests++;

  console.log('================================================================');
  console.log(`       ALL ${passedTests}/${totalTests} INTEGRATION TESTS PASSED SUCCESSFULLY!`);
  console.log('================================================================');
}

run().catch((err) => {
  console.error('\n❌ Test suite failed with error:', err);
  process.exit(1);
});
