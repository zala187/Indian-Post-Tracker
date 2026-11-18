/**
 * TASK 24C-1 FINAL: Comprehensive 12-Point Negative Test Suite
 * 
 * Tests final_hardened_verifier.cjs against all 12 failure modes:
 *  1. Incorrect ZIP SHA-256
 *  2. Incorrect CRC-32
 *  3. Missing source file
 *  4. Unexpected source file
 *  5. Duplicate ZIP entry
 *  6. Path traversal entry
 *  7. Truncated ZIP
 *  8. Source content mismatch
 *  9. Incorrect uncompressed size
 * 10. Corrupted compressed data
 * 11. Unsupported compression method
 * 12. Invalid central directory or local header boundary
 * 
 * Strict Failure-Safety Enforcement:
 * - Every test must exit with a non-zero exit code (1).
 * - Every test must report FINAL VERDICT: FAIL.
 * - Every test must prevent emission of FINAL VERDICT: PASS.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const zlib = require('zlib');
const crypto = require('crypto');

const repoRootDir = path.resolve(__dirname, '..');
const auditDir = __dirname;
const verifierScript = path.join(auditDir, 'final_hardened_verifier.cjs');
const originalZip = path.join(repoRootDir, 'task24c1e_final_handover.zip');
const originalSource = path.join(repoRootDir, 'task24c1e_final_handover');

const scratchDir = 'C:/Users/zalam/.gemini/antigravity/brain/61d43424-50f4-4620-bf80-a1073532b2ad/scratch/task24c1_final_negative_fixtures';

// Helper to construct custom test ZIPs in memory
function buildZip(entries) {
  const localChunks = [];
  const cdChunks = [];
  let offset = 0;

  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, 'utf8');
    const dataBuf = Buffer.isBuffer(e.content) ? e.content : Buffer.from(e.content, 'utf8');
    const crc = e.overrideCrc !== undefined ? e.overrideCrc : zlib.crc32(dataBuf);
    
    let compData;
    if (e.overrideCompData) {
      compData = e.overrideCompData;
    } else if (e.method === 8) {
      compData = zlib.deflateRawSync(dataBuf);
    } else {
      compData = dataBuf;
    }

    const uncompLen = e.overrideUncompSize !== undefined ? e.overrideUncompSize : dataBuf.length;
    const localSig = e.overrideLocalSig !== undefined ? e.overrideLocalSig : 0x04034b50;
    const method = e.overrideMethod !== undefined ? e.overrideMethod : (e.method || 0);

    // Local Header
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(localSig, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(method, 8);
    lh.writeUInt16LE(0, 10);
    lh.writeUInt16LE(0, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(compData.length, 18);
    lh.writeUInt32LE(uncompLen, 22);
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
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(compData.length, 20);
    cdh.writeUInt32LE(uncompLen, 24);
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
console.log('TASK 24C-1 FINAL: COMPREHENSIVE 12-POINT NEGATIVE TEST SUITE');
console.log('Timestamp:         ', new Date().toISOString());
console.log('Verifier Script:   ', verifierScript);
console.log('Fixture Directory: ', scratchDir);
console.log('================================================================================\n');

const testDefinitions = [
  // 1. Incorrect ZIP SHA-256
  {
    id: 'NEG-01',
    name: 'Incorrect ZIP SHA-256',
    category: 'Integrity Check',
    description: 'Valid production archive evaluated against an all-zeros expected SHA-256 digest',
    injectedFailure: 'Passed bogus --expected-zip-sha: 0000000000000000000000000000000000000000000000000000000000000000',
    setup: () => ({
      args: [
        '--zip', originalZip,
        '--source', originalSource,
        '--expected-zip-sha', '0000000000000000000000000000000000000000000000000000000000000000'
      ]
    }),
    expectedPattern: /ZIP SHA-256 MISMATCH/
  },

  // 2. Incorrect CRC-32
  {
    id: 'NEG-02',
    name: 'Incorrect CRC-32',
    category: 'Integrity Check',
    description: 'Archive entry header declares CRC 0xdeadbeef differing from actual payload CRC',
    injectedFailure: 'Header CRC-32 tampered to 0xdeadbeef',
    setup: () => {
      const zipPath = path.join(scratchDir, 'neg02_bad_crc.zip');
      const sourceDir = path.join(scratchDir, 'neg02_src');
      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(path.join(sourceDir, 'file.txt'), 'Genuine content string');
      const zipBuf = buildZip([
        { name: 'file.txt', content: 'Genuine content string', method: 0, overrideCrc: 0xdeadbeef }
      ]);
      fs.writeFileSync(zipPath, zipBuf);
      return {
        args: ['--zip', zipPath, '--source', sourceDir, '--expected-entries', '1', '--expected-zip-sha', '']
      };
    },
    expectedPattern: /CRC-32 MISMATCH/
  },

  // 3. Missing Source File
  {
    id: 'NEG-03',
    name: 'Missing Source File',
    category: 'Concordance Check',
    description: 'Valid archive tested against source folder with 1 of 13 files deleted',
    injectedFailure: 'Deleted duplicate_positions_audit.json from temporary source directory',
    setup: () => {
      const sourceDir = path.join(scratchDir, 'neg03_missing_src');
      fs.mkdirSync(sourceDir, { recursive: true });
      for (const f of fs.readdirSync(originalSource)) {
        if (f !== 'duplicate_positions_audit.json') {
          fs.copyFileSync(path.join(originalSource, f), path.join(sourceDir, f));
        }
      }
      return {
        args: ['--zip', originalZip, '--source', sourceDir, '--expected-entries', '13']
      };
    },
    expectedPattern: /MISSING SOURCE FILE|UNEXPECTED ZIP ENTRIES/
  },

  // 4. Unexpected Source File
  {
    id: 'NEG-04',
    name: 'Unexpected Source File',
    category: 'Concordance Check',
    description: 'Source directory contains an unauthorized extra file not archived in the ZIP',
    injectedFailure: 'Created unauthorized_extra_file.tmp inside source directory',
    setup: () => {
      const sourceDir = path.join(scratchDir, 'neg04_unexpected_src');
      fs.mkdirSync(sourceDir, { recursive: true });
      for (const f of fs.readdirSync(originalSource)) {
        fs.copyFileSync(path.join(originalSource, f), path.join(sourceDir, f));
      }
      fs.writeFileSync(path.join(sourceDir, 'unauthorized_extra_file.tmp'), 'Rogue extra bytes');
      return {
        args: ['--zip', originalZip, '--source', sourceDir, '--expected-entries', '13']
      };
    },
    expectedPattern: /UNARCHIVED SOURCE FILES/
  },

  // 5. Duplicate ZIP Entry
  {
    id: 'NEG-05',
    name: 'Duplicate ZIP Entry',
    category: 'Structure Check',
    description: 'Archive contains two Central Directory entries with identical filename',
    injectedFailure: 'Constructed ZIP with two entries sharing the same name "data.txt"',
    setup: () => {
      const zipPath = path.join(scratchDir, 'neg05_duplicate.zip');
      const sourceDir = path.join(scratchDir, 'neg05_src');
      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(path.join(sourceDir, 'data.txt'), 'Data content');
      const zipBuf = buildZip([
        { name: 'data.txt', content: 'Data content', method: 0 },
        { name: 'data.txt', content: 'Duplicate content', method: 0 }
      ]);
      fs.writeFileSync(zipPath, zipBuf);
      return {
        args: ['--zip', zipPath, '--source', sourceDir, '--expected-entries', '2', '--expected-zip-sha', '']
      };
    },
    expectedPattern: /INTEGRITY VIOLATION: Duplicate filename/
  },

  // 6. Path Traversal Entry
  {
    id: 'NEG-06',
    name: 'Path Traversal Entry',
    category: 'Security Check',
    description: 'Archive contains relative directory traversal sequence ("../evil_traversal.txt")',
    injectedFailure: 'Archive entry name set to "../evil_traversal.txt"',
    setup: () => {
      const zipPath = path.join(scratchDir, 'neg06_traversal.zip');
      const sourceDir = path.join(scratchDir, 'neg06_src');
      fs.mkdirSync(sourceDir, { recursive: true });
      const zipBuf = buildZip([
        { name: '../evil_traversal.txt', content: 'Payload', method: 0 }
      ]);
      fs.writeFileSync(zipPath, zipBuf);
      return {
        args: ['--zip', zipPath, '--source', sourceDir, '--expected-entries', '1', '--expected-zip-sha', '']
      };
    },
    expectedPattern: /SECURITY VIOLATION: Unsafe path \/ path traversal detected/
  },

  // 7. Truncated ZIP
  {
    id: 'NEG-07',
    name: 'Truncated ZIP',
    category: 'Structure Check',
    description: 'Archive binary cut off before reaching the End of Central Directory record',
    injectedFailure: 'Truncated production ZIP buffer to first 50,000 bytes',
    setup: () => {
      const zipPath = path.join(scratchDir, 'neg07_truncated.zip');
      const origBuf = fs.readFileSync(originalZip);
      fs.writeFileSync(zipPath, origBuf.subarray(0, 50000));
      return {
        args: ['--zip', zipPath, '--source', originalSource, '--expected-entries', '13']
      };
    },
    expectedPattern: /FATAL: Valid End of Central Directory signature.*not found/
  },

  // 8. Source Content Mismatch
  {
    id: 'NEG-08',
    name: 'Source Content Mismatch',
    category: 'Concordance Check',
    description: 'Source file modified by appending corrupted bytes (SHA-256 mismatch)',
    injectedFailure: 'Appended "\\nCORRUPTED_BYTES" to source run_task24c1d_audit_output.txt',
    setup: () => {
      const sourceDir = path.join(scratchDir, 'neg08_corrupt_src');
      fs.mkdirSync(sourceDir, { recursive: true });
      for (const f of fs.readdirSync(originalSource)) {
        fs.copyFileSync(path.join(originalSource, f), path.join(sourceDir, f));
      }
      fs.appendFileSync(path.join(sourceDir, 'run_task24c1d_audit_output.txt'), '\nCORRUPTED_BYTES');
      return {
        args: ['--zip', originalZip, '--source', sourceDir, '--expected-entries', '13']
      };
    },
    expectedPattern: /SOURCE BYTE MISMATCH/
  },

  // 9. Incorrect Uncompressed Size
  {
    id: 'NEG-09',
    name: 'Incorrect Uncompressed Size',
    category: 'Integrity Check',
    description: 'Archive header declares uncompressed size 99999 B when actual inflated size is 15 B',
    injectedFailure: 'Central directory uncompSize field overridden to 99999',
    setup: () => {
      const zipPath = path.join(scratchDir, 'neg09_bad_size.zip');
      const sourceDir = path.join(scratchDir, 'neg09_src');
      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(path.join(sourceDir, 'size_test.txt'), 'Short content!');
      const zipBuf = buildZip([
        { name: 'size_test.txt', content: 'Short content!', method: 0, overrideUncompSize: 99999 }
      ]);
      fs.writeFileSync(zipPath, zipBuf);
      return {
        args: ['--zip', zipPath, '--source', sourceDir, '--expected-entries', '1', '--expected-zip-sha', '']
      };
    },
    expectedPattern: /SIZE MISMATCH/
  },

  // 10. Corrupted Compressed Data
  {
    id: 'NEG-10',
    name: 'Corrupted Compressed Data',
    category: 'Decompression Check',
    description: 'Deflate compressed payload contains corrupted bytes causing zlib inflate exception',
    injectedFailure: 'Deflate payload replaced with invalid compressed byte sequence',
    setup: () => {
      const zipPath = path.join(scratchDir, 'neg10_corrupt_deflate.zip');
      const sourceDir = path.join(scratchDir, 'neg10_src');
      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(path.join(sourceDir, 'corrupt.txt'), 'Decompression should fail');
      const zipBuf = buildZip([
        {
          name: 'corrupt.txt',
          content: 'Decompression should fail',
          method: 8,
          overrideCompData: Buffer.from([0x78, 0x9c, 0xff, 0xff, 0xff, 0xff, 0x00, 0x00]) // Malformed deflate
        }
      ]);
      fs.writeFileSync(zipPath, zipBuf);
      return {
        args: ['--zip', zipPath, '--source', sourceDir, '--expected-entries', '1', '--expected-zip-sha', '']
      };
    },
    expectedPattern: /DECOMPRESSION FAILURE/
  },

  // 11. Unsupported Compression Method
  {
    id: 'NEG-11',
    name: 'Unsupported Compression Method',
    category: 'Compression Check',
    description: 'Archive entry specifies unsupported compression method 14 (LZMA)',
    injectedFailure: 'Compression method field in headers set to 14 (LZMA)',
    setup: () => {
      const zipPath = path.join(scratchDir, 'neg11_bad_method.zip');
      const sourceDir = path.join(scratchDir, 'neg11_src');
      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(path.join(sourceDir, 'lzma_entry.txt'), 'LZMA payload');
      const zipBuf = buildZip([
        { name: 'lzma_entry.txt', content: 'LZMA payload', method: 0, overrideMethod: 14 }
      ]);
      fs.writeFileSync(zipPath, zipBuf);
      return {
        args: ['--zip', zipPath, '--source', sourceDir, '--expected-entries', '1', '--expected-zip-sha', '']
      };
    },
    expectedPattern: /UNSUPPORTED COMPRESSION METHOD/
  },

  // 12. Invalid Local Header Boundary
  {
    id: 'NEG-12',
    name: 'Invalid Local Header Boundary',
    category: 'Structure Check',
    description: 'Local file header signature corrupted to 0xdeadbeef',
    injectedFailure: 'Local Header signature altered from 0x04034b50 to 0xdeadbeef',
    setup: () => {
      const zipPath = path.join(scratchDir, 'neg12_bad_lheader.zip');
      const sourceDir = path.join(scratchDir, 'neg12_src');
      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(path.join(sourceDir, 'header_test.txt'), 'Header test data');
      const zipBuf = buildZip([
        { name: 'header_test.txt', content: 'Header test data', method: 0, overrideLocalSig: 0xdeadbeef }
      ]);
      fs.writeFileSync(zipPath, zipBuf);
      return {
        args: ['--zip', zipPath, '--source', sourceDir, '--expected-entries', '1', '--expected-zip-sha', '']
      };
    },
    expectedPattern: /MALFORMED ZIP: Invalid Local File Header signature/
  }
];

const executedResults = [];
let allPassed = true;

for (const tc of testDefinitions) {
  console.log(`[Executing ${tc.id}] ${tc.name}...`);
  const setupData = tc.setup();

  const cmdLine = `node ${path.basename(verifierScript)} ${setupData.args.map(a => a.includes(' ') ? `"${a}"` : a).join(' ')}`;
  const spawnRes = spawnSync('node', [verifierScript, ...setupData.args], {
    encoding: 'utf8'
  });

  const exitCode = spawnRes.status;
  const stdout = spawnRes.stdout || '';
  const stderr = spawnRes.stderr || '';
  const combined = stdout + '\n' + stderr;

  const isNonZero = (exitCode !== 0);
  const reportsFail = combined.includes('FINAL VERDICT: FAIL');
  const noFalsePass = !combined.includes('FINAL VERDICT: PASS');
  const matchedPattern = tc.expectedPattern.test(combined);

  const testSuccess = isNonZero && reportsFail && noFalsePass && matchedPattern;
  if (!testSuccess) allPassed = false;

  const errorSnippet = (combined.match(tc.expectedPattern) || [''])[0];

  console.log(`  Exit Code:               ${exitCode} (Non-Zero: ${isNonZero})`);
  console.log(`  Reported FAIL:           ${reportsFail}`);
  console.log(`  Prevented False PASS:    ${noFalsePass}`);
  console.log(`  Matched Pattern:         ${matchedPattern}`);
  console.log(`  Captured Error:          "${errorSnippet}"`);
  console.log(`  Verdict:                 ${testSuccess ? '[PASS - Properly Rejected]' : '[FAIL - Verifier Flaw]'}\n`);

  executedResults.push({
    testId: tc.id,
    name: tc.name,
    category: tc.category,
    description: tc.description,
    injectedFailure: tc.injectedFailure,
    command: cmdLine,
    actualExitCode: exitCode,
    nonZeroExit: isNonZero,
    reportedFail: reportsFail,
    preventedFalsePass: noFalsePass,
    matchedErrorPattern: matchedPattern,
    capturedDiagnosticSnippet: errorSnippet,
    testStatus: testSuccess ? 'PASS' : 'FAIL'
  });
}

// Write deliverable JSON: negative_test_results.json
const jsonOutput = {
  metadata: {
    auditName: 'TASK 24C-1 FINAL: 12-Point Comprehensive Negative Test Suite',
    timestamp: new Date().toISOString(),
    totalTestsExecuted: testDefinitions.length,
    testsSucceeded: executedResults.filter(r => r.testStatus === 'PASS').length,
    testsFailed: executedResults.filter(r => r.testStatus === 'FAIL').length,
    overallSuiteVerdict: allPassed ? 'PASS' : 'FAIL'
  },
  tests: executedResults
};

const jsonDeliverablePath = path.join(auditDir, 'negative_test_results.json');
fs.writeFileSync(jsonDeliverablePath, JSON.stringify(jsonOutput, null, 2), 'utf8');
console.log('Saved negative test results to:', jsonDeliverablePath);

console.log('\n================================================================================');
console.log(`12-POINT NEGATIVE TEST SUITE VERDICT: ${allPassed ? 'PASS (All 12 failure modes strictly rejected)' : 'FAIL'}`);
console.log('================================================================================');

if (!allPassed) {
  process.exit(1);
} else {
  process.exit(0);
}
