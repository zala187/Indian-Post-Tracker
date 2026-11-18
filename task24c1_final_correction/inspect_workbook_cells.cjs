const fs = require('fs');
const zlib = require('zlib');

// Read zip entries from xlsx using pure node
function readZip(buf) {
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error('EOCD not found');
  const cdCount = buf.readUInt16LE(eocdOffset + 10);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);

  const files = {};
  let cur = cdOffset;
  for (let i = 0; i < cdCount; i++) {
    const magic = buf.readUInt32LE(cur);
    if (magic !== 0x02014b50) throw new Error('Invalid CD magic');
    const compMethod = buf.readUInt16LE(cur + 10);
    const compSize = buf.readUInt32LE(cur + 20);
    const uncompSize = buf.readUInt32LE(cur + 24);
    const fnameLen = buf.readUInt16LE(cur + 28);
    const extraLen = buf.readUInt16LE(cur + 30);
    const commentLen = buf.readUInt16LE(cur + 32);
    const localHeaderOffset = buf.readUInt32LE(cur + 42);
    const fname = buf.toString('utf8', cur + 46, cur + 46 + fnameLen);

    // Read local header to get data offset
    const localFnameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataOffset = localHeaderOffset + 30 + localFnameLen + localExtraLen;
    const compressedData = buf.subarray(dataOffset, dataOffset + compSize);

    let uncompressedData;
    if (compMethod === 0) {
      uncompressedData = compressedData;
    } else if (compMethod === 8) {
      uncompressedData = zlib.inflateRawSync(compressedData);
    } else {
      throw new Error(`Unsupported method: ${compMethod}`);
    }

    files[fname] = uncompressedData;
    cur += 46 + fnameLen + extraLen + commentLen;
  }
  return files;
}

const xlsxBuf = fs.readFileSync('task24c1e_final_handover/ICICI Prudential Balanced Advantage Fund.xlsx');
const files = readZip(xlsxBuf);

console.log('Zip file entries:');
Object.keys(files).forEach(f => console.log(' - ' + f));

// Parse shared strings
let sharedStrings = [];
if (files['xl/sharedStrings.xml']) {
  const ssXml = files['xl/sharedStrings.xml'].toString('utf8');
  // Match <si> ... </si>
  const siMatches = ssXml.match(/<si>[\s\S]*?<\/si>/g) || [];
  sharedStrings = siMatches.map(si => {
    // extract all <t> text
    const tMatches = si.match(/<t[\s\S]*?>([\s\S]*?)<\/t>/g) || [];
    return tMatches.map(t => t.replace(/<t[\s\S]*?>/, '').replace(/<\/t>/, '')).join('');
  });
  console.log('Total shared strings:', sharedStrings.length);
}

// Find worksheet
const sheetKey = Object.keys(files).find(k => k.startsWith('xl/worksheets/sheet'));
console.log('Using worksheet:', sheetKey);
const sheetXml = files[sheetKey].toString('utf8');

// Parse rows between 240 and 270
const rowMatches = sheetXml.match(/<row r="(\d+)"[\s\S]*?<\/row>/g) || [];
console.log('Total row tags found:', rowMatches.length);

const rowsData = {};
rowMatches.forEach(rXml => {
  const rMatch = rXml.match(/<row r="(\d+)"/);
  const rowNum = parseInt(rMatch[1], 10);
  if (rowNum >= 240 && rowNum <= 270) {
    const cMatches = rXml.match(/<c r="([A-Z]+\d+)"([\s\S]*?)>(?:<f>([\s\S]*?)<\/f>)?(?:<v>([\s\S]*?)<\/v>)?<\/c>/g) || [];
    rowsData[rowNum] = {};
    cMatches.forEach(cXml => {
      const cellRefMatch = cXml.match(/r="([A-Z]+\d+)"/);
      const cellRef = cellRefMatch ? cellRefMatch[1] : '';
      const typeMatch = cXml.match(/t="([a-z])"/);
      const cellType = typeMatch ? typeMatch[1] : '';
      const fMatch = cXml.match(/<f>([\s\S]*?)<\/f>/);
      const formula = fMatch ? fMatch[1] : null;
      const vMatch = cXml.match(/<v>([\s\S]*?)<\/v>/);
      const val = vMatch ? vMatch[1] : '';

      let displayVal = val;
      if (cellType === 's' && val !== '') {
        const idx = parseInt(val, 10);
        displayVal = sharedStrings[idx] || val;
      }
      rowsData[rowNum][cellRef] = {
        cell: cellRef,
        type: cellType,
        formula: formula,
        rawVal: val,
        displayVal: displayVal
      };
    });
  }
});

console.log('Rows between 240 and 270:');
Object.keys(rowsData).sort((a,b)=>a-b).forEach(r => {
  const row = rowsData[r];
  const cells = Object.keys(row).map(c => `${c}: ${row[c].displayVal} ${row[c].formula ? `(formula: ${row[c].formula})` : ''}`).join(' | ');
  console.log(`Row ${r}: ${cells}`);
});

fs.writeFileSync('task24c1_final_correction/extracted_rows_240_270.json', JSON.stringify(rowsData, null, 2));
