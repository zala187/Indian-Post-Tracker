/**
 * TASK 24C-1 FINAL: Complete Hardened ZIP Archive Verifier
 * 
 * Standalone forensic verification script using pure Node.js built-ins.
 * 
 * Capabilities:
 * - Direct byte-level physical ZIP reading.
 * - Strict EOCD, Central Directory, and Local Header boundary validation.
 * - Comprehensive security checks: path traversal, absolute paths, drive letters.
 * - Duplicate entry, missing file, and unexpected file detection.
 * - Strict compression method enforcement (Store & Deflate only).
 * - Decompressed size, dynamic CRC-32, and SHA-256 calculation from raw memory.
 * - Byte-for-byte source folder concordance validation.
 * - Detection of truncated, malformed, out-of-bounds, or corrupted payloads.
 * - Zero false-PASS guarantee: fails and exits non-zero (code 1) on ANY error.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

// Default paths
const repoRootDir = path.resolve(__dirname, '..');
const defaultZipPath = path.join(repoRootDir, 'task24c1e_final_handover.zip');
const defaultSourceDir = path.join(repoRootDir, 'task24c1e_final_handover');
const defaultExpectedEntries = 13;
const defaultExpectedZipSha = '1cae93940bb179a2a3a5f1d7a7cfcc8260810ce18a5a9d6cbfd12aa83bac5f6b';

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function parseCliArgs() {
  const args = process.argv.slice(2);
  const options = {
    zipPath: defaultZipPath,
    sourceDir: defaultSourceDir,
    expectedEntries: defaultExpectedEntries,
    expectedZipSha: defaultExpectedZipSha,
    outputHashesJson: null,
    outputComparisonJson: null,
    quiet: false
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--zip' && i + 1 < args.length) {
      options.zipPath = path.resolve(args[++i]);
    } else if (args[i] === '--source' && i + 1 < args.length) {
      options.sourceDir = path.resolve(args[++i]);
    } else if (args[i] === '--expected-entries' && i + 1 < args.length) {
      options.expectedEntries = parseInt(args[++i], 10);
    } else if (args[i] === '--expected-zip-sha' && i + 1 < args.length) {
      options.expectedZipSha = args[++i];
    } else if (args[i] === '--output-hashes-json' && i + 1 < args.length) {
      options.outputHashesJson = path.resolve(args[++i]);
    } else if (args[i] === '--output-comparison-json' && i + 1 < args.length) {
      options.outputComparisonJson = path.resolve(args[++i]);
    } else if (args[i] === '--quiet') {
      options.quiet = true;
    }
  }
  return options;
}

function verifyZipArchive(options) {
  const log = (...msg) => { if (!options.quiet) console.log(...msg); };
  const errLog = (...msg) => console.error(...msg);

  const errors = [];
  const entriesRecord = [];
  const comparisonRecord = [];
  let zipBuffer;
  let zipSize = -1;
  let zipHash = 'N/A';
  let totalRecalculatedUncompressed = 0;

  log('================================================================================');
  log('TASK 24C-1 FINAL: COMPLETE HARDENED FORENSIC VERIFIER');
  log('Timestamp:     ', new Date().toISOString());
  log('Target ZIP:    ', options.zipPath);
  log('Target Source: ', options.sourceDir);
  log('================================================================================\n');

  // 1. Read physical ZIP bytes from disk
  log('--- 1. PHYSICAL ARCHIVE BUFFER INSPECTION ---');
  if (!fs.existsSync(options.zipPath)) {
    const msg = `FATAL: Target ZIP file does not exist at: ${options.zipPath}`;
    errLog(msg);
    errors.push(msg);
    return finalize(errors, entriesRecord, comparisonRecord, zipSize, zipHash, options);
  }

  try {
    zipBuffer = fs.readFileSync(options.zipPath);
    zipSize = zipBuffer.length;
    zipHash = sha256(zipBuffer);
  } catch (e) {
    const msg = `FATAL: IO failure reading target ZIP: ${e.message}`;
    errLog(msg);
    errors.push(msg);
    return finalize(errors, entriesRecord, comparisonRecord, zipSize, zipHash, options);
  }

  log(`Archive Byte Size:    ${zipSize} bytes (${(zipSize / 1024).toFixed(2)} KB)`);
  log(`Archive SHA-256:      ${zipHash}`);

  if (options.expectedZipSha && options.expectedZipSha.trim() !== '') {
    if (zipHash !== options.expectedZipSha) {
      const msg = `ZIP SHA-256 MISMATCH: Expected ${options.expectedZipSha}, computed ${zipHash}`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
    } else {
      log(`[PASS] ZIP SHA-256 strictly matches expected digest`);
    }
  }

  // Minimum ZIP size check (EOCD is 22 bytes)
  if (zipSize < 22) {
    const msg = `TRUNCATED ZIP: Archive size (${zipSize} bytes) is smaller than minimum EOCD header (22 bytes)`;
    errLog(`[FAIL] ${msg}`);
    errors.push(msg);
    return finalize(errors, entriesRecord, comparisonRecord, zipSize, zipHash, options);
  }

  // 2. Validate EOCD and Central Directory Boundaries
  log('\n--- 2. EOCD & CENTRAL DIRECTORY BOUNDARIES VALIDATION ---');
  let eocdOffset = -1;
  for (let i = zipSize - 22; i >= Math.max(0, zipSize - 65557); i--) {
    if (zipBuffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    const msg = 'FATAL: Valid End of Central Directory signature (0x06054b50) not found (Truncated or corrupted archive)';
    errLog(`[FAIL] ${msg}`);
    errors.push(msg);
    return finalize(errors, entriesRecord, comparisonRecord, zipSize, zipHash, options);
  }

  const diskNumber = zipBuffer.readUInt16LE(eocdOffset + 4);
  const cdStartDisk = zipBuffer.readUInt16LE(eocdOffset + 6);
  const cdEntriesOnDisk = zipBuffer.readUInt16LE(eocdOffset + 8);
  const cdTotalEntries = zipBuffer.readUInt16LE(eocdOffset + 10);
  const cdSizeBytes = zipBuffer.readUInt32LE(eocdOffset + 12);
  const cdOffset = zipBuffer.readUInt32LE(eocdOffset + 16);
  const commentLength = zipBuffer.readUInt16LE(eocdOffset + 20);

  log(`EOCD Offset:             ${eocdOffset}`);
  log(`Total CD Entries:        ${cdTotalEntries}`);
  log(`CD Size (Bytes):         ${cdSizeBytes}`);
  log(`CD Relative Offset:      ${cdOffset}`);
  log(`EOCD Comment Length:     ${commentLength}`);

  if (diskNumber !== 0 || cdStartDisk !== 0 || cdEntriesOnDisk !== cdTotalEntries) {
    const msg = `UNSUPPORTED ZIP: Spanned / multi-disk archives are unsupported (Disk: ${diskNumber}, Start: ${cdStartDisk})`;
    errLog(`[FAIL] ${msg}`);
    errors.push(msg);
  }

  if (cdOffset + cdSizeBytes > eocdOffset) {
    const msg = `BOUNDARY VIOLATION: Central directory boundaries (${cdOffset} + ${cdSizeBytes} = ${cdOffset + cdSizeBytes}) exceed EOCD offset (${eocdOffset})`;
    errLog(`[FAIL] ${msg}`);
    errors.push(msg);
    return finalize(errors, entriesRecord, comparisonRecord, zipSize, zipHash, options);
  }

  if (options.expectedEntries !== undefined && cdTotalEntries !== options.expectedEntries) {
    const msg = `ENTRY COUNT MISMATCH: Expected ${options.expectedEntries} entries, but found ${cdTotalEntries} in Central Directory`;
    errLog(`[FAIL] ${msg}`);
    errors.push(msg);
  } else {
    log(`[PASS] Central Directory entry count matches expected (${cdTotalEntries} entries)`);
  }

  // 3. Central Directory Headers Parsing & Security Enforcement
  log('\n--- 3. CENTRAL DIRECTORY PARSING & SECURITY ENFORCEMENT ---');
  let ptr = cdOffset;
  const cdHeaders = [];
  const seenNames = new Set();

  for (let i = 0; i < cdTotalEntries; i++) {
    if (ptr + 46 > cdOffset + cdSizeBytes) {
      const msg = `MALFORMED ZIP: Central directory buffer truncated before entry ${i + 1}`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      break;
    }

    const sig = zipBuffer.readUInt32LE(ptr);
    if (sig !== 0x02014b50) {
      const msg = `MALFORMED ZIP: Invalid Central Directory header signature 0x${sig.toString(16)} at index ${i + 1}`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      break;
    }

    const method = zipBuffer.readUInt16LE(ptr + 10);
    const headerCrc32 = zipBuffer.readUInt32LE(ptr + 16);
    const compSize = zipBuffer.readUInt32LE(ptr + 20);
    const uncompSize = zipBuffer.readUInt32LE(ptr + 24);
    const nameLen = zipBuffer.readUInt16LE(ptr + 28);
    const extraLen = zipBuffer.readUInt16LE(ptr + 30);
    const commentLen = zipBuffer.readUInt16LE(ptr + 32);
    const localHeaderOffset = zipBuffer.readUInt32LE(ptr + 42);

    if (ptr + 46 + nameLen + extraLen + commentLen > cdOffset + cdSizeBytes) {
      const msg = `BOUNDARY VIOLATION: Central directory entry ${i + 1} overflows directory boundary`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      break;
    }

    const entryName = zipBuffer.toString('utf8', ptr + 46, ptr + 46 + nameLen);

    // Security Check: Path Traversal, Absolute Paths, Drive Letters
    if (entryName.includes('..') || path.isAbsolute(entryName) || /^[a-zA-Z]:/.test(entryName) || entryName.startsWith('/') || entryName.startsWith('\\')) {
      const msg = `SECURITY VIOLATION: Unsafe path / path traversal detected in entry: "${entryName}"`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
    }

    // Integrity Check: Duplicate filename
    if (seenNames.has(entryName)) {
      const msg = `INTEGRITY VIOLATION: Duplicate filename in ZIP Central Directory: "${entryName}"`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
    }
    seenNames.add(entryName);

    // Compression Method Check: Only 0 (Store) and 8 (Deflate) allowed
    if (method !== 0 && method !== 8) {
      const msg = `UNSUPPORTED COMPRESSION METHOD: Entry "${entryName}" uses compression method ${method} (Only 0=Store, 8=Deflate allowed)`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
    }

    cdHeaders.push({
      index: i + 1,
      name: entryName,
      method,
      headerCrc32,
      compSize,
      uncompSize,
      localHeaderOffset
    });

    ptr += 46 + nameLen + extraLen + commentLen;
  }

  // 4. Local File Headers, Decompression, CRC-32 & SHA-256 Engine
  log('\n--- 4. PAYLOAD EXTRACTION, DYNAMIC CRC-32, SHA-256 & SOURCE CONCORDANCE ---');

  for (const cdh of cdHeaders) {
    let entryFailed = false;
    let decompressed;
    let computedCrc32 = 0;
    let computedSha256 = 'N/A';

    // Local Header Bounds & Signature Check
    if (cdh.localHeaderOffset + 30 > zipSize) {
      const msg = `MALFORMED ZIP: Local header offset ${cdh.localHeaderOffset} for "${cdh.name}" exceeds archive size`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      continue;
    }

    const lSig = zipBuffer.readUInt32LE(cdh.localHeaderOffset);
    if (lSig !== 0x04034b50) {
      const msg = `MALFORMED ZIP: Invalid Local File Header signature 0x${lSig.toString(16)} for entry "${cdh.name}"`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      continue;
    }

    const lNameLen = zipBuffer.readUInt16LE(cdh.localHeaderOffset + 26);
    const lExtraLen = zipBuffer.readUInt16LE(cdh.localHeaderOffset + 28);
    const dataOffset = cdh.localHeaderOffset + 30 + lNameLen + lExtraLen;

    if (dataOffset + cdh.compSize > zipSize) {
      const msg = `TRUNCATED ZIP: Compressed payload for "${cdh.name}" extends beyond file end (${dataOffset} + ${cdh.compSize} > ${zipSize})`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      continue;
    }

    const rawPayload = zipBuffer.subarray(dataOffset, dataOffset + cdh.compSize);

    // Decompress payload
    try {
      if (cdh.method === 0) {
        decompressed = rawPayload;
      } else if (cdh.method === 8) {
        decompressed = zlib.inflateRawSync(rawPayload);
      } else {
        throw new Error(`Unsupported compression method ${cdh.method}`);
      }
    } catch (e) {
      const msg = `DECOMPRESSION FAILURE for "${cdh.name}": Corrupted compressed stream (${e.message})`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      continue;
    }

    // Decompressed Size Verification
    if (decompressed.length !== cdh.uncompSize) {
      const msg = `SIZE MISMATCH for "${cdh.name}": Expected ${cdh.uncompSize} B, inflated ${decompressed.length} B`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      entryFailed = true;
    }
    totalRecalculatedUncompressed += decompressed.length;

    // Dynamic CRC-32 Verification
    computedCrc32 = zlib.crc32(decompressed);
    if (computedCrc32 !== cdh.headerCrc32) {
      const msg = `CRC-32 MISMATCH for "${cdh.name}": Header declares 0x${cdh.headerCrc32.toString(16).padStart(8, '0')}, computed 0x${computedCrc32.toString(16).padStart(8, '0')}`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      entryFailed = true;
    }

    // Dynamic SHA-256 Calculation from decompressed memory
    computedSha256 = sha256(decompressed);

    // Source Folder Comparison
    const srcFilePath = path.join(options.sourceDir, cdh.name);
    let srcMatch = false;
    let srcHash = 'MISSING';
    let srcSize = -1;

    if (fs.existsSync(srcFilePath)) {
      try {
        const srcBuf = fs.readFileSync(srcFilePath);
        srcSize = srcBuf.length;
        srcHash = sha256(srcBuf);

        if (srcSize === decompressed.length && srcHash === computedSha256) {
          srcMatch = true;
        } else {
          const msg = `SOURCE BYTE MISMATCH for "${cdh.name}": Archive (${decompressed.length} B, ${computedSha256}) != Source (${srcSize} B, ${srcHash})`;
          errLog(`[FAIL] ${msg}`);
          errors.push(msg);
          entryFailed = true;
        }
      } catch (e) {
        const msg = `IO ERROR reading source file "${cdh.name}": ${e.message}`;
        errLog(`[FAIL] ${msg}`);
        errors.push(msg);
        entryFailed = true;
      }
    } else {
      const msg = `MISSING SOURCE FILE: Counterpart file "${cdh.name}" not found in source directory`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      entryFailed = true;
    }

    if (!entryFailed) {
      log(`  [PASS] ${cdh.name.padEnd(52)}: ${decompressed.length} B | CRC: 0x${computedCrc32.toString(16).padStart(8, '0')} | SHA: ${computedSha256.substring(0, 16)}...`);
    }

    entriesRecord.push({
      index: cdh.index,
      filename: cdh.name,
      method: cdh.method === 8 ? 'Deflate (8)' : 'Store (0)',
      compressedSizeBytes: cdh.compSize,
      uncompressedSizeBytes: decompressed ? decompressed.length : -1,
      headerCrc32Hex: '0x' + cdh.headerCrc32.toString(16).padStart(8, '0'),
      computedCrc32Hex: '0x' + computedCrc32.toString(16).padStart(8, '0'),
      crcMatch: computedCrc32 === cdh.headerCrc32,
      extractedSha256: computedSha256,
      sourceSizeBytes: srcSize,
      sourceSha256: srcHash,
      sourceConcordance: srcMatch ? 'EXACT MATCH' : 'MISMATCH'
    });

    comparisonRecord.push({
      filename: cdh.name,
      extractedSha256: computedSha256,
      sourceSha256: srcHash,
      extractedSize: decompressed ? decompressed.length : -1,
      sourceSize: srcSize,
      status: srcMatch ? 'IDENTICAL' : 'DISCREPANCY'
    });
  }

  // 5. Source Directory Completeness (Missing / Unexpected Files)
  log('\n--- 5. SOURCE DIRECTORY COMPLETENESS & UNEXPECTED FILE AUDIT ---');
  if (fs.existsSync(options.sourceDir)) {
    try {
      const diskFiles = fs.readdirSync(options.sourceDir).filter(f => !fs.statSync(path.join(options.sourceDir, f)).isDirectory());
      const zipNames = new Set(cdHeaders.map(c => c.name));

      const missingInZip = diskFiles.filter(f => !zipNames.has(f));
      const unexpectedInZip = cdHeaders.map(c => c.name).filter(n => !diskFiles.includes(n));

      if (missingInZip.length > 0) {
        const msg = `UNARCHIVED SOURCE FILES: Directory contains files not archived in ZIP: ${missingInZip.join(', ')}`;
        errLog(`[FAIL] ${msg}`);
        errors.push(msg);
      } else {
        log(`[PASS] All ${diskFiles.length} files in source directory are accounted for in ZIP.`);
      }

      if (unexpectedInZip.length > 0) {
        const msg = `UNEXPECTED ZIP ENTRIES: ZIP contains entries not present in source folder: ${unexpectedInZip.join(', ')}`;
        errLog(`[FAIL] ${msg}`);
        errors.push(msg);
      } else {
        log(`[PASS] All ${cdHeaders.length} archive entries correspond to physical files in source directory.`);
      }
    } catch (e) {
      const msg = `IO ERROR auditing source directory: ${e.message}`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
    }
  } else {
    const msg = `SOURCE DIRECTORY NOT FOUND: "${options.sourceDir}"`;
    errLog(`[FAIL] ${msg}`);
    errors.push(msg);
  }

  log(`\nActual Total Uncompressed Content Size: ${totalRecalculatedUncompressed} bytes`);

  return finalize(errors, entriesRecord, comparisonRecord, zipSize, zipHash, options, totalRecalculatedUncompressed);
}

function finalize(errors, entriesRecord, comparisonRecord, zipSize, zipHash, options, totalUncompressed = 0) {
  const isPass = (errors.length === 0);

  if (!options.quiet) {
    console.log('\n================================================================================');
    if (isPass) {
      console.log('FINAL VERDICT: PASS (All 13 physical ZIP entries & source files 100% verified)');
    } else {
      console.error(`FINAL VERDICT: FAIL (${errors.length} verification error(s) encountered)`);
      console.error('Failure Details:');
      errors.forEach((err, idx) => console.error(`  ${idx + 1}. ${err}`));
    }
    console.log('================================================================================');
  }

  // Save hashes JSON deliverable
  if (options.outputHashesJson) {
    const hashesData = {
      timestamp: new Date().toISOString(),
      zipPath: options.zipPath,
      zipSize,
      zipHash,
      totalEntries: entriesRecord.length,
      totalUncompressedSize: totalUncompressed,
      verdict: isPass ? "PASS" : "FAIL",
      errorCount: errors.length,
      errors: errors,
      entries: entriesRecord
    };
    try {
      fs.writeFileSync(options.outputHashesJson, JSON.stringify(hashesData, null, 2), 'utf8');
      if (!options.quiet) console.log(`Wrote hashes inventory to: ${options.outputHashesJson}`);
    } catch (e) {
      console.error(`Error writing output hashes JSON: ${e.message}`);
    }
  }

  // Save comparison JSON deliverable
  if (options.outputComparisonJson) {
    const compData = {
      timestamp: new Date().toISOString(),
      sourceDir: options.sourceDir,
      zipPath: options.zipPath,
      totalEntries: comparisonRecord.length,
      allIdentical: isPass && comparisonRecord.every(c => c.status === 'IDENTICAL'),
      comparison: comparisonRecord
    };
    try {
      fs.writeFileSync(options.outputComparisonJson, JSON.stringify(compData, null, 2), 'utf8');
      if (!options.quiet) console.log(`Wrote comparison JSON to: ${options.outputComparisonJson}`);
    } catch (e) {
      console.error(`Error writing comparison JSON: ${e.message}`);
    }
  }

  if (!isPass) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

if (require.main === module) {
  const options = parseCliArgs();
  verifyZipArchive(options);
}

module.exports = {
  verifyZipArchive,
  parseCliArgs,
  sha256
};
