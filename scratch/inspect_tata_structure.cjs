const fs = require('fs');
const zlib = require('zlib');

function inspectPdf(filePath) {
  const buf = fs.readFileSync(filePath);
  const str = buf.toString('latin1');
  console.log(`File: ${filePath} (${buf.length} bytes)`);
  
  // Check for ObjStm
  const objStmMatches = str.match(/\/Type\s*\/ObjStm/g) || [];
  console.log(`ObjStm count: ${objStmMatches.length}`);
  
  // Check stream count
  const streamMatches = str.match(/stream/g) || [];
  console.log(`Total streams: ${streamMatches.length}`);
  
  // Find fonts
  const fontMatches = str.match(/\/BaseFont\s*\/[A-Za-z0-9+-]+/g) || [];
  console.log(`BaseFonts (${fontMatches.length}):`, fontMatches.slice(0, 10));
  
  // Check if there are CID fonts
  const cidMatches = str.match(/\/CIDToGIDMap|\/ToUnicode/g) || [];
  console.log(`CID/ToUnicode markers: ${cidMatches.length}`);
}

inspectPdf('backend/data/evidence-task6/tata_money_market_sid.pdf');
