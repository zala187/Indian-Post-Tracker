/**
 * TASK 24C-1K: Hardened ZIP Verification Script
 * 
 * Independently validates ZIP archive structure, integrity, central directory,
 * decompressed payloads, dynamic CRC-32, SHA-256, and byte-for-byte source concordance.
 * 
 * Strict Failure Handling:
 * - Emits FINAL VERDICT: FAIL and exits with code 1 if ANY error occurs.
 * - Emits FINAL VERDICT: PASS and exits with code 0 ONLY if ALL checks pass.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

// Default target paths relative to repo root
const defaultRootDir = path.resolve(__dirname, '..');
const defaultZipPath = path.join(defaultRootDir, 'task24c1e_final_handover.zip');
const defaultSourceDir = path.join(defaultRootDir, 'task24c1e_final_handover');
const defaultExpectedEntries = 13;
const defaultExpectedZipSha = '1cae93940bb179a2a3a5f1d7a7cfcc8260810ce18a5a9d6cbfd12aa83bac5f6b';

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    zipPath: defaultZipPath,
    sourceDir: defaultSourceDir,
    expectedEntries: defaultExpectedEntries,
    expectedZipSha: defaultExpectedZipSha,
    outputJson: null,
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
    } else if (args[i] === '--output-json' && i + 1 < args.length) {
      options.outputJson = path.resolve(args[++i]);
    } else if (args[i] === '--quiet') {
      options.quiet = true;
    }
  }
  return options;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function verifyArchive(options) {
  const log = (...msg) => { if (!options.quiet) console.log(...msg); };
  const errLog = (...msg) => console.error(...msg);

  const errors = [];
  const entriesResult = [];
  let zipBuffer;
  let zipSize = -1;
  let zipHash = 'N/A';

  log('================================================================================');
  log('TASK 24C-1K: HARDENED INDEPENDENT ZIP ARCHIVE VERIFIER');
  log('Timestamp:', new Date().toISOString());
  log('Target ZIP:   ', options.zipPath);
  log('Target Source:', options.sourceDir);
  log('================================================================================\n');

  // 1. Read physical ZIP file
  log('--- 1. PHYSICAL ZIP FILE INSPECTION ---');
  if (!fs.existsSync(options.zipPath)) {
    const msg = `FATAL: ZIP file not found at: ${options.zipPath}`;
    errLog(msg);
    errors.push(msg);
    return finalizeVerification(errors, entriesResult, zipSize, zipHash, options);
  }

  try {
    zipBuffer = fs.readFileSync(options.zipPath);
    zipSize = zipBuffer.length;
    zipHash = sha256(zipBuffer);
  } catch (e) {
    const msg = `FATAL: Error reading ZIP file: ${e.message}`;
    errLog(msg);
    errors.push(msg);
    return finalizeVerification(errors, entriesResult, zipSize, zipHash, options);
  }

  log(`Physical ZIP Size:    ${zipSize} bytes (${(zipSize / 1024).toFixed(2)} KB)`);
  log(`Physical ZIP SHA-256: ${zipHash}`);

  if (options.expectedZipSha && zipHash !== options.expectedZipSha) {
    const msg = `ZIP SHA-256 MISMATCH: Expected ${options.expectedZipSha}, got ${zipHash}`;
    errLog(`[FAIL] ${msg}`);
    errors.push(msg);
  } else if (options.expectedZipSha) {
    log(`[PASS] ZIP SHA-256 matches expected digest`);
  }

  // Minimum ZIP size check (EOCD is 22 bytes)
  if (zipSize < 22) {
    const msg = `FATAL: Truncated ZIP archive (size ${zipSize} < 22 bytes required for EOCD)`;
    errLog(msg);
    errors.push(msg);
    return finalizeVerification(errors, entriesResult, zipSize, zipHash, options);
  }

  // 2. Locate and parse End of Central Directory (EOCD)
  log('\n--- 2. EOCD & CENTRAL DIRECTORY BOUNDARIES VALIDATION ---');
  let eocdOffset = -1;
  for (let i = zipSize - 22; i >= Math.max(0, zipSize - 65557); i--) {
    if (zipBuffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    const msg = 'FATAL: Valid End of Central Directory signature (0x06054b50) not found';
    errLog(msg);
    errors.push(msg);
    return finalizeVerification(errors, entriesResult, zipSize, zipHash, options);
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
    const msg = `FATAL: Multi-disk spanned ZIP archives are not supported (Disk: ${diskNumber}, Start: ${cdStartDisk})`;
    errLog(msg);
    errors.push(msg);
  }

  if (cdOffset + cdSizeBytes > eocdOffset) {
    const msg = `FATAL: Central directory boundaries exceed EOCD offset (${cdOffset} + ${cdSizeBytes} > ${eocdOffset})`;
    errLog(msg);
    errors.push(msg);
    return finalizeVerification(errors, entriesResult, zipSize, zipHash, options);
  }

  if (cdTotalEntries !== options.expectedEntries) {
    const msg = `ENTRY COUNT MISMATCH: Expected ${options.expectedEntries} entries, found ${cdTotalEntries} in Central Directory`;
    errLog(`[FAIL] ${msg}`);
    errors.push(msg);
  } else {
    log(`[PASS] Central Directory entry count matches expected (${cdTotalEntries} entries)`);
  }

  // 3. Central Directory header inspection
  log('\n--- 3. CENTRAL DIRECTORY HEADERS & SECURITY CHECKS ---');
  let ptr = cdOffset;
  const cdHeaders = [];
  const seenNames = new Set();
  let totalRecalculatedUncompressed = 0;

  for (let i = 0; i < cdTotalEntries; i++) {
    if (ptr + 46 > cdOffset + cdSizeBytes) {
      const msg = `FATAL: Central Directory truncated before entry header ${i + 1}`;
      errLog(msg);
      errors.push(msg);
      break;
    }

    const sig = zipBuffer.readUInt32LE(ptr);
    if (sig !== 0x02014b50) {
      const msg = `FATAL: Invalid Central Directory signature 0x${sig.toString(16)} at index ${i + 1}`;
      errLog(msg);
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
      const msg = `FATAL: Central Directory entry ${i + 1} overflowed directory boundary`;
      errLog(msg);
      errors.push(msg);
      break;
    }

    const entryName = zipBuffer.toString('utf8', ptr + 46, ptr + 46 + nameLen);

    // Security check: Path Traversal
    if (entryName.includes('..') || path.isAbsolute(entryName) || /^[a-zA-Z]:/.test(entryName) || entryName.startsWith('/') || entryName.startsWith('\\')) {
      const msg = `SECURITY VIOLATION: Unsafe path / path traversal detected in entry: "${entryName}"`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
    }

    // Integrity check: Duplicate filename
    if (seenNames.has(entryName)) {
      const msg = `INTEGRITY VIOLATION: Duplicate filename in ZIP Central Directory: "${entryName}"`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
    }
    seenNames.add(entryName);

    // Compression method check
    if (method !== 0 && method !== 8) {
      const msg = `UNSUPPORTED COMPRESSION METHOD: Entry "${entryName}" uses method ${method} (Only 0=Store, 8=Deflate allowed)`;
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

  // 4. Local Header Parsing, Decompression, CRC-32 & SHA-256 Validation
  log('\n--- 4. ENTRY EXTRACTION, CRC-32, SHA-256 & SIZE VERIFICATION ---');

  for (const cdh of cdHeaders) {
    let decompressed;
    let computedCrc32 = 0;
    let computedSha256 = 'N/A';
    let entryFailed = false;

    // Validate local header offset
    if (cdh.localHeaderOffset + 30 > zipSize) {
      const msg = `MALFORMED ZIP: Local header offset ${cdh.localHeaderOffset} for "${cdh.name}" exceeds ZIP boundary`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      continue;
    }

    const lSig = zipBuffer.readUInt32LE(cdh.localHeaderOffset);
    if (lSig !== 0x04034b50) {
      const msg = `MALFORMED ZIP: Invalid Local File Header signature 0x${lSig.toString(16)} for "${cdh.name}"`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      continue;
    }

    const lNameLen = zipBuffer.readUInt16LE(cdh.localHeaderOffset + 26);
    const lExtraLen = zipBuffer.readUInt16LE(cdh.localHeaderOffset + 28);
    const dataOffset = cdh.localHeaderOffset + 30 + lNameLen + lExtraLen;

    if (dataOffset + cdh.compSize > zipSize) {
      const msg = `TRUNCATED ZIP: Payload for "${cdh.name}" extends beyond file end (${dataOffset} + ${cdh.compSize} > ${zipSize})`;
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
        throw new Error(`Unsupported method ${cdh.method}`);
      }
    } catch (e) {
      const msg = `DECOMPRESSION FAILURE for "${cdh.name}": ${e.message}`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      continue;
    }

    // Verify uncompressed size
    if (decompressed.length !== cdh.uncompSize) {
      const msg = `SIZE MISMATCH for "${cdh.name}": Expected uncompressed ${cdh.uncompSize} B, got ${decompressed.length} B`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      entryFailed = true;
    }
    totalRecalculatedUncompressed += decompressed.length;

    // Verify dynamic CRC-32 directly from decompressed bytes
    computedCrc32 = zlib.crc32(decompressed);
    if (computedCrc32 !== cdh.headerCrc32) {
      const msg = `CRC-32 MISMATCH for "${cdh.name}": Header says 0x${cdh.headerCrc32.toString(16).padStart(8, '0')}, computed 0x${computedCrc32.toString(16).padStart(8, '0')}`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      entryFailed = true;
    }

    // Verify SHA-256 directly from decompressed bytes
    computedSha256 = sha256(decompressed);

    // Compare against source folder counterpart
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
          const msg = `SOURCE BYTE MISMATCH for "${cdh.name}": Extracted (${decompressed.length} B, ${computedSha256}) != Source (${srcSize} B, ${srcHash})`;
          errLog(`[FAIL] ${msg}`);
          errors.push(msg);
          entryFailed = true;
        }
      } catch (e) {
        const msg = `ERROR READING SOURCE FILE "${cdh.name}": ${e.message}`;
        errLog(`[FAIL] ${msg}`);
        errors.push(msg);
        entryFailed = true;
      }
    } else {
      const msg = `MISSING SOURCE FILE on disk for archived entry: "${cdh.name}"`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
      entryFailed = true;
    }

    if (!entryFailed) {
      log(`  [PASS] ${cdh.name.padEnd(52)}: ${decompressed.length} B | CRC-32: ${computedCrc32.toString(16).padStart(8, '0')} | SHA: ${computedSha256.substring(0, 16)}...`);
    }

    entriesResult.push({
      index: cdh.index,
      name: cdh.name,
      method: cdh.method === 8 ? 'Deflate' : 'Store',
      compressedSize: cdh.compSize,
      uncompressedSize: decompressed ? decompressed.length : -1,
      headerCrc32: cdh.headerCrc32.toString(16).padStart(8, '0'),
      computedCrc32: computedCrc32.toString(16).padStart(8, '0'),
      crcMatch: computedCrc32 === cdh.headerCrc32,
      sha256: computedSha256,
      sourceSize: srcSize,
      sourceSha256: srcHash,
      sourceMatch: srcMatch
    });
  }

  // 5. Source folder completeness check (missing / unexpected files)
  log('\n--- 5. SOURCE FOLDER COMPLETENESS & UNEXPECTED FILE DETECTION ---');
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
        log(`[PASS] All ${diskFiles.length} files in source folder are present in ZIP archive.`);
      }

      if (unexpectedInZip.length > 0) {
        const msg = `UNEXPECTED ZIP ENTRIES: ZIP contains entries missing from source folder: ${unexpectedInZip.join(', ')}`;
        errLog(`[FAIL] ${msg}`);
        errors.push(msg);
      } else {
        log(`[PASS] All ${cdHeaders.length} entries in ZIP are accounted for in source directory.`);
      }
    } catch (e) {
      const msg = `ERROR SCANNING SOURCE DIRECTORY: ${e.message}`;
      errLog(`[FAIL] ${msg}`);
      errors.push(msg);
    }
  } else {
    const msg = `SOURCE DIRECTORY NOT FOUND: "${options.sourceDir}"`;
    errLog(`[FAIL] ${msg}`);
    errors.push(msg);
  }

  log(`\nActual Total Uncompressed Size: ${totalRecalculatedUncompressed} bytes`);

  return finalizeVerification(errors, entriesResult, zipSize, zipHash, options, totalRecalculatedUncompressed);
}

function finalizeVerification(errors, entriesResult, zipSize, zipHash, options, totalUncompressed = 0) {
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

  if (options.outputJson) {
    const outData = {
      timestamp: new Date().toISOString(),
      zipPath: options.zipPath,
      zipSize,
      zipHash,
      totalEntries: entriesResult.length,
      totalUncompressedSize: totalUncompressed,
      verdict: isPass ? "PASS" : "FAIL",
      errorCount: errors.length,
      errors: errors,
      entries: entriesResult
    };
    try {
      fs.writeFileSync(options.outputJson, JSON.stringify(outData, null, 2), 'utf8');
      if (!options.quiet) console.log(`Wrote hash inventory to: ${options.outputJson}`);
    } catch (e) {
      console.error(`Error writing output JSON: ${e.message}`);
    }
  }

  if (!isPass) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

// Execute if run directly from CLI
if (require.main === module) {
  const options = parseArgs();
  verifyArchive(options);
}

module.exports = {
  verifyArchive,
  parseArgs,
  sha256
};
