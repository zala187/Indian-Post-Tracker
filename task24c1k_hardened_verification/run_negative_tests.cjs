/**
 * TASK 24C-1K: Negative Test Suite for Hardened ZIP Verifier
 * 
 * Verifies that task24c1k_verify.cjs strictly fails and exits with non-zero status
 * across all security, integrity, corruption, and discrepancy failure modes.
 * 
 * All test fixtures are isolated in scratch/ directory.
 * The original ZIP and original source folder are never modified.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const zlib = require('zlib');
const crypto = require('crypto');

const rootDir = path.resolve(__dirname, '..');
const auditDir = __dirname;
const verifierScript = path.join(auditDir, 'task24c1k_verify.cjs');
const originalZip = path.join(rootDir, 'task24c1e_final_handover.zip');
const originalSource = path.join(rootDir, 'task24c1e_final_handover');

const scratchDir = 'C:/Users/zalam/.gemini/antigravity/brain/61d43424-50f4-4620-bf80-a1073532b2ad/scratch/task24c1k_test_fixtures';

// Helper to build custom test ZIPs in memory
function makeZip(entries) {
  const localChunks = [];
  const cdChunks = [];
  let offset = 0;

  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, 'utf8');
    const dataBuf = Buffer.isBuffer(e.content) ? e.content : Buffer.from(e.content, 'utf8');
    const crc = e.overrideCrc !== undefined ? e.overrideCrc : zlib.crc32(dataBuf);
    const compData = e.method === 8 ? zlib.deflateRawSync(dataBuf) : dataBuf;

    // Local Header
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(e.method || 0, 8);
    lh.writeUInt16LE(0, 10);
    lh.writeUInt16LE(0, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(compData.length, 18);
    lh.writeUInt32LE(dataBuf.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);

    const localRecord = Buffer.concat([lh, nameBuf, compData]);
    localChunks.push(localRecord);

    // Central Directory Header
    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0, 8);
    cdh.writeUInt16LE(e.method || 0, 10);
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(compData.length, 20);
    cdh.writeUInt32LE(dataBuf.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE(0, 38);
    cdh.writeUInt32LE(offset, 42);

    cdChunks.push(Buffer.concat([cdh, nameBuf]));
    offset += localRecord.length;
  }

  const cdBuf = Buffer.concat(cdChunks);
  const cdOffset = offset;
  const cdSize = cdBuf.length;

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(cdOffset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, cdBuf, eocd]);
}

// Ensure fixture directory
if (fs.existsSync(scratchDir)) {
  fs.rmSync(scratchDir, { recursive: true, force: true });
}
fs.mkdirSync(scratchDir, { recursive: true });

console.log('================================================================================');
console.log('TASK 24C-1K: NEGATIVE FAILURE-SAFETY TEST SUITE');
console.log('Fixture Directory:', scratchDir);
console.log('Target Verifier:  ', verifierScript);
console.log('================================================================================\n');

const testCases = [];

// -----------------------------------------------------------------------------
// TEST 1: Incorrect Expected SHA-256
// -----------------------------------------------------------------------------
testCases.push({
  id: 'NEG-01',
  name: 'Incorrect Expected ZIP SHA-256',
  description: 'Valid archive tested against a bogus expected SHA-256 digest',
  setup: () => ({
    args: [
      '--zip', originalZip,
      '--source', originalSource,
      '--expected-zip-sha', '0000000000000000000000000000000000000000000000000000000000000000'
    ]
  }),
  expectedPattern: /ZIP SHA-256 MISMATCH/
});

// -----------------------------------------------------------------------------
// TEST 2: Incorrect Expected CRC-32 (Tampered CRC in Header)
// -----------------------------------------------------------------------------
testCases.push({
  id: 'NEG-02',
  name: 'Incorrect Expected CRC-32 (Header Mismatch)',
  description: 'ZIP archive where Central Directory CRC-32 field does not match payload',
  setup: () => {
    const zipPath = path.join(scratchDir, 'tampered_crc.zip');
    const sourceDir = path.join(scratchDir, 'source_crc');
    fs.mkdirSync(sourceDir, { recursive: true });
    fs.writeFileSync(path.join(sourceDir, 'sample.txt'), 'Actual source content');

    // Create zip with intentional CRC mismatch (overrideCrc = 0xdeadbeef)
    const badZip = makeZip([
      { name: 'sample.txt', content: 'Actual source content', method: 0, overrideCrc: 0xdeadbeef }
    ]);
    fs.writeFileSync(zipPath, badZip);

    return {
      args: ['--zip', zipPath, '--source', sourceDir, '--expected-entries', '1', '--expected-zip-sha', '']
    };
  },
  expectedPattern: /CRC-32 MISMATCH/
});

// -----------------------------------------------------------------------------
// TEST 3: Missing Source File
// -----------------------------------------------------------------------------
testCases.push({
  id: 'NEG-03',
  name: 'Missing Source File on Disk',
  description: 'Valid archive tested against a source folder missing one of the 13 files',
  setup: () => {
    const sourceDir = path.join(scratchDir, 'missing_source');
    fs.mkdirSync(sourceDir, { recursive: true });
    const originalFiles = fs.readdirSync(originalSource);
    // Copy only 12 files (omit duplicate_positions_audit.json)
    for (const file of originalFiles) {
      if (file !== 'duplicate_positions_audit.json') {
        fs.copyFileSync(path.join(originalSource, file), path.join(sourceDir, file));
      }
    }
    return {
      args: ['--zip', originalZip, '--source', sourceDir, '--expected-entries', '13']
    };
  },
  expectedPattern: /MISSING SOURCE FILE|UNEXPECTED ZIP ENTRIES/
});

// -----------------------------------------------------------------------------
// TEST 4: Unexpected Source File
// -----------------------------------------------------------------------------
testCases.push({
  id: 'NEG-04',
  name: 'Unexpected Source File on Disk',
  description: 'Source directory contains an extra file not archived in the ZIP',
  setup: () => {
    const sourceDir = path.join(scratchDir, 'unexpected_source');
    fs.mkdirSync(sourceDir, { recursive: true });
    const originalFiles = fs.readdirSync(originalSource);
    for (const file of originalFiles) {
      fs.copyFileSync(path.join(originalSource, file), path.join(sourceDir, file));
    }
    fs.writeFileSync(path.join(sourceDir, 'unauthorized_extra_file.tmp'), 'Rogue extra data');
    return {
      args: ['--zip', originalZip, '--source', sourceDir, '--expected-entries', '13']
    };
  },
  expectedPattern: /UNARCHIVED SOURCE FILES/
});

// -----------------------------------------------------------------------------
// TEST 5: Duplicate ZIP Entry
// -----------------------------------------------------------------------------
testCases.push({
  id: 'NEG-05',
  name: 'Duplicate ZIP Entry Name',
  description: 'ZIP archive contains two Central Directory entries with the identical filename',
  setup: () => {
    const zipPath = path.join(scratchDir, 'duplicate_entry.zip');
    const sourceDir = path.join(scratchDir, 'source_dup');
    fs.mkdirSync(sourceDir, { recursive: true });
    fs.writeFileSync(path.join(sourceDir, 'data.txt'), 'Data content');

    const dupZip = makeZip([
      { name: 'data.txt', content: 'Data content', method: 0 },
      { name: 'data.txt', content: 'Data content duplicate', method: 0 }
    ]);
    fs.writeFileSync(zipPath, dupZip);

    return {
      args: ['--zip', zipPath, '--source', sourceDir, '--expected-entries', '2', '--expected-zip-sha', '']
    };
  },
  expectedPattern: /INTEGRITY VIOLATION: Duplicate filename/
});

// -----------------------------------------------------------------------------
// TEST 6: Unsafe ZIP Entry Path (Path Traversal)
// -----------------------------------------------------------------------------
testCases.push({
  id: 'NEG-06',
  name: 'Unsafe ZIP Entry Path (Traversal Attack)',
  description: 'ZIP archive entry attempts relative directory traversal ("../evil.txt")',
  setup: () => {
    const zipPath = path.join(scratchDir, 'traversal.zip');
    const sourceDir = path.join(scratchDir, 'source_traversal');
    fs.mkdirSync(sourceDir, { recursive: true });

    const traversalZip = makeZip([
      { name: '../evil_traversal.txt', content: 'Malicious payload', method: 0 }
    ]);
    fs.writeFileSync(zipPath, traversalZip);

    return {
      args: ['--zip', zipPath, '--source', sourceDir, '--expected-entries', '1', '--expected-zip-sha', '']
    };
  },
  expectedPattern: /SECURITY VIOLATION: Unsafe path \/ path traversal detected/
});

// -----------------------------------------------------------------------------
// TEST 7: Truncated ZIP Data
// -----------------------------------------------------------------------------
testCases.push({
  id: 'NEG-07',
  name: 'Truncated ZIP Archive Data',
  description: 'ZIP file cut short before the End of Central Directory record',
  setup: () => {
    const zipPath = path.join(scratchDir, 'truncated.zip');
    const origBuf = fs.readFileSync(originalZip);
    // Cut halfway through
    fs.writeFileSync(zipPath, origBuf.subarray(0, 50000));

    return {
      args: ['--zip', zipPath, '--source', originalSource, '--expected-entries', '13']
    };
  },
  expectedPattern: /FATAL: Valid End of Central Directory signature.*not found/
});

// -----------------------------------------------------------------------------
// TEST 8: Source Byte / Content Mismatch
// -----------------------------------------------------------------------------
testCases.push({
  id: 'NEG-08',
  name: 'Source Byte / SHA-256 Mismatch',
  description: 'Counterpart source file has corrupted bytes / differing SHA-256',
  setup: () => {
    const sourceDir = path.join(scratchDir, 'corrupted_source');
    fs.mkdirSync(sourceDir, { recursive: true });
    const originalFiles = fs.readdirSync(originalSource);
    for (const file of originalFiles) {
      fs.copyFileSync(path.join(originalSource, file), path.join(sourceDir, file));
    }
    // Corrupt one byte in run_task24c1d_audit_output.txt
    const targetFile = path.join(sourceDir, 'run_task24c1d_audit_output.txt');
    fs.appendFileSync(targetFile, '\nCORRUPTED_EXTRA_BYTE_TRIGGER');

    return {
      args: ['--zip', originalZip, '--source', sourceDir, '--expected-entries', '13']
    };
  },
  expectedPattern: /SOURCE BYTE MISMATCH/
});

// -----------------------------------------------------------------------------
// EXECUTE NEGATIVE TESTS
// -----------------------------------------------------------------------------
const results = [];
let allNegativeTestsPassed = true;

for (const tc of testCases) {
  console.log(`Executing ${tc.id}: ${tc.name}...`);
  const setupData = tc.setup();

  const spawnResult = spawnSync('node', [verifierScript, ...setupData.args], {
    encoding: 'utf8'
  });

  const exitCode = spawnResult.status;
  const stdout = spawnResult.stdout || '';
  const stderr = spawnResult.stderr || '';
  const combinedOutput = stdout + '\n' + stderr;

  const isNonZeroExit = (exitCode !== 0);
  const reportedFail = combinedOutput.includes('FINAL VERDICT: FAIL');
  const didNotReportPass = !combinedOutput.includes('FINAL VERDICT: PASS');
  const matchedExpectedError = tc.expectedPattern.test(combinedOutput);

  const testPassed = isNonZeroExit && reportedFail && didNotReportPass && matchedExpectedError;

  if (!testPassed) allNegativeTestsPassed = false;

  console.log(`  Exit Code:            ${exitCode} (Non-Zero: ${isNonZeroExit})`);
  console.log(`  Reported FAIL:        ${reportedFail}`);
  console.log(`  No False PASS:        ${didNotReportPass}`);
  console.log(`  Matched Error Pattern: ${matchedExpectedError}`);
  console.log(`  Result:               ${testPassed ? '[PASS - Correctly Failed]' : '[FAIL - Verifier Flaw Detected]'}\n`);

  results.push({
    testId: tc.id,
    name: tc.name,
    description: tc.description,
    exitCode,
    nonZeroExitConfirmed: isNonZeroExit,
    reportedFailConfirmed: reportedFail,
    noFalsePassConfirmed: didNotReportPass,
    matchedExpectedError,
    testOutcome: testPassed ? 'PASS (Correctly Failed)' : 'FAIL (Verifier Flaw)',
    capturedErrorSnippet: (combinedOutput.match(tc.expectedPattern) || [''])[0]
  });
}

// -----------------------------------------------------------------------------
// SAVE DELIVERABLE JSON
// -----------------------------------------------------------------------------
const deliverableJson = {
  metadata: {
    auditName: 'TASK 24C-1K: Hardened Verifier Negative Test Suite',
    timestamp: new Date().toISOString(),
    totalTests: testCases.length,
    testsPassed: results.filter(r => r.testOutcome.startsWith('PASS')).length,
    allNegativeTestsPassed,
    verdict: allNegativeTestsPassed ? 'PASS' : 'FAIL'
  },
  tests: results
};

const jsonDeliverablePath = path.join(auditDir, 'task24c1k_negative_tests.json');
fs.writeFileSync(jsonDeliverablePath, JSON.stringify(deliverableJson, null, 2), 'utf8');
console.log('Saved negative test results to:', jsonDeliverablePath);

console.log('\n================================================================================');
console.log(`OVERALL NEGATIVE TEST VERDICT: ${allNegativeTestsPassed ? 'PASS (All 8 negative failure modes strictly rejected)' : 'FAIL'}`);
console.log('================================================================================');

if (!allNegativeTestsPassed) {
  process.exit(1);
} else {
  process.exit(0);
}
