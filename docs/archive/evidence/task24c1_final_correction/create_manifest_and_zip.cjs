const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const targetDir = 'task24c1_final_correction';

// Files to include in manifest
const filesToPackage = [
  'row267_source_cell_evidence.json',
  'corrected_financial_reconciliation.json',
  'position_level_reconciliation.json',
  'archive_verification_output.txt',
  'negative_test_execution_results.json',
  'original_file_integrity.json',
  'final_correction_report.md',
  'FINAL_VERDICT.txt'
];

// 1. Generate SHA256_MANIFEST.txt
const manifestLines = [
  '# TASK 24C-1 FINAL CORRECTION: SHA-256 MANIFEST',
  `# Generated: ${new Date().toISOString()}`,
  '# Target Scheme: 120377 - ICICI Prudential Balanced Advantage Fund (ISIN: INF109K012B0)',
  ''
];

const fileHashes = {};
filesToPackage.forEach(fname => {
  const fpath = path.join(targetDir, fname);
  const buf = fs.readFileSync(fpath);
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  fileHashes[fname] = { hash, size: buf.length };
  manifestLines.push(`${hash}  ${fname} (${buf.length} bytes)`);
});

const manifestContent = manifestLines.join('\n') + '\n';
fs.writeFileSync(path.join(targetDir, 'SHA256_MANIFEST.txt'), manifestContent);
console.log('Created SHA256_MANIFEST.txt');

// Add manifest to files to package
filesToPackage.push('SHA256_MANIFEST.txt');

// 2. Build ZIP archive using pure Node.js
function crc32(buf) {
  let crc = ~0;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (-(crc & 1) & 0xedb88320);
    }
  }
  return (~crc) >>> 0;
}

const localHeaders = [];
const centralDirs = [];
let localOffset = 0;

filesToPackage.forEach(fname => {
  const fpath = path.join(targetDir, fname);
  const uncompressed = fs.readFileSync(fpath);
  const compressed = zlib.deflateRawSync(uncompressed);
  const crc = crc32(uncompressed);
  const fnameBuf = Buffer.from(fname, 'utf8');

  // Local file header (30 bytes + fname)
  const lh = Buffer.alloc(30 + fnameBuf.length);
  lh.writeUInt32LE(0x04034b50, 0); // signature
  lh.writeUInt16LE(20, 4); // version needed (2.0)
  lh.writeUInt16LE(0, 6); // flags
  lh.writeUInt16LE(8, 8); // compression method (deflate)
  lh.writeUInt16LE(0, 10); // time
  lh.writeUInt16LE(0, 12); // date
  lh.writeUInt32LE(crc, 14); // crc-32
  lh.writeUInt32LE(compressed.length, 18); // comp size
  lh.writeUInt32LE(uncompressed.length, 22); // uncomp size
  lh.writeUInt16LE(fnameBuf.length, 26); // fname len
  lh.writeUInt16LE(0, 28); // extra field len
  fnameBuf.copy(lh, 30);

  localHeaders.push(lh);
  localHeaders.push(compressed);

  // Central directory entry (46 bytes + fname)
  const cd = Buffer.alloc(46 + fnameBuf.length);
  cd.writeUInt32LE(0x02014b50, 0); // signature
  cd.writeUInt16LE(20, 4); // version made by
  cd.writeUInt16LE(20, 6); // version needed
  cd.writeUInt16LE(0, 8); // flags
  cd.writeUInt16LE(8, 10); // compression method
  cd.writeUInt16LE(0, 12); // time
  cd.writeUInt16LE(0, 14); // date
  cd.writeUInt32LE(crc, 16); // crc-32
  cd.writeUInt32LE(compressed.length, 20); // comp size
  cd.writeUInt32LE(uncompressed.length, 24); // uncomp size
  cd.writeUInt16LE(fnameBuf.length, 28); // fname len
  cd.writeUInt16LE(0, 30); // extra len
  cd.writeUInt16LE(0, 32); // comment len
  cd.writeUInt16LE(0, 34); // disk num start
  cd.writeUInt16LE(0, 36); // internal attrs
  cd.writeUInt32LE(0, 38); // external attrs
  cd.writeUInt32LE(localOffset, 42); // relative offset of local header
  fnameBuf.copy(cd, 46);

  centralDirs.push(cd);
  localOffset += lh.length + compressed.length;
});

const cdBuf = Buffer.concat(centralDirs);
const cdOffset = localOffset;

// EOCD (22 bytes)
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0); // signature
eocd.writeUInt16LE(0, 4); // disk number
eocd.writeUInt16LE(0, 6); // start disk
eocd.writeUInt16LE(filesToPackage.length, 8); // entries on this disk
eocd.writeUInt16LE(filesToPackage.length, 10); // total entries
eocd.writeUInt32LE(cdBuf.length, 12); // cd size
eocd.writeUInt32LE(cdOffset, 16); // cd offset
eocd.writeUInt16LE(0, 20); // comment length

const zipBuf = Buffer.concat([...localHeaders, cdBuf, eocd]);
const zipPath = 'task24c1_final_correction.zip';
fs.writeFileSync(zipPath, zipBuf);

const zipHash = crypto.createHash('sha256').update(zipBuf).digest('hex');
console.log(`Created: ${zipPath}`);
console.log(`Size: ${zipBuf.length} bytes`);
console.log(`SHA-256: ${zipHash}`);
console.log(`Entries: ${filesToPackage.length}`);

// 3. Verify newly created ZIP
console.log('\n--- VERIFYING NEW ZIP ARCHIVE ---');
let eocdIdx = -1;
for (let i = zipBuf.length - 22; i >= 0; i--) {
  if (zipBuf.readUInt32LE(i) === 0x06054b50) {
    eocdIdx = i;
    break;
  }
}
if (eocdIdx === -1) throw new Error('EOCD missing in generated zip');
const count = zipBuf.readUInt16LE(eocdIdx + 10);
const offset = zipBuf.readUInt32LE(eocdIdx + 16);
console.log(`Verified EOCD. Found ${count} entries.`);

let p = offset;
for (let i = 0; i < count; i++) {
  const magic = zipBuf.readUInt32LE(p);
  if (magic !== 0x02014b50) throw new Error('Bad CD entry');
  const compSize = zipBuf.readUInt32LE(p + 20);
  const uncompSize = zipBuf.readUInt32LE(p + 24);
  const fnLen = zipBuf.readUInt16LE(p + 28);
  const extraLen = zipBuf.readUInt16LE(p + 30);
  const commLen = zipBuf.readUInt16LE(p + 32);
  const lhOffset = zipBuf.readUInt32LE(p + 42);
  const fn = zipBuf.toString('utf8', p + 46, p + 46 + fnLen);

  const locFnLen = zipBuf.readUInt16LE(lhOffset + 26);
  const locExtraLen = zipBuf.readUInt16LE(lhOffset + 28);
  const dataStart = lhOffset + 30 + locFnLen + locExtraLen;
  const compressed = zipBuf.subarray(dataStart, dataStart + compSize);
  const decompressed = zlib.inflateRawSync(compressed);
  const extractedHash = crypto.createHash('sha256').update(decompressed).digest('hex');

  const srcBuf = fs.readFileSync(path.join(targetDir, fn));
  const srcHash = crypto.createHash('sha256').update(srcBuf).digest('hex');

  if (extractedHash !== srcHash) {
    throw new Error(`Hash mismatch for ${fn}`);
  }
  console.log(`[PASS] ${fn} (${decompressed.length} B) -> Verified exact match`);

  p += 46 + fnLen + extraLen + commLen;
}

console.log('\nAll archive entries verified successfully!');
