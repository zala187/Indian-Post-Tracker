const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const barodaPdf = path.resolve('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');
const buf = fs.readFileSync(barodaPdf);
const str = buf.toString('latin1');

const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
let m;
let sIdx = 0;
while ((m = streamRegex.exec(str)) !== null) {
  sIdx++;
  let decomp = null;
  try {
    decomp = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');
  } catch(e) {
    decomp = m[1];
  }
  
  // Extract all text inside parentheses
  const parenMatches = decomp.match(/\(([^)]+)\)/g);
  if (parenMatches) {
    const rawJoined = parenMatches.map(p => p.slice(1, -1).replace(/\.en-US$/, '').replace(/en-US$/, '')).join(' ');
    if (rawJoined.includes('365 days') || rawJoined.includes('Sanjay Chawla') || rawJoined.includes('Kirtan Mehta')) {
      console.log(`\n=== Stream #${sIdx} Text (Length: ${rawJoined.length}) ===`);
      if (rawJoined.includes('365 days')) {
        const idx = rawJoined.indexOf('365 days');
        console.log('LOAD SNIPPET:\n', rawJoined.substring(Math.max(0, idx - 150), Math.min(rawJoined.length, idx + 350)));
      }
      if (rawJoined.includes('Sanjay Chawla') || rawJoined.includes('Kirtan Mehta')) {
        const idx = rawJoined.indexOf('Sanjay Chawla') !== -1 ? rawJoined.indexOf('Sanjay Chawla') : rawJoined.indexOf('Kirtan Mehta');
        console.log('MGR SNIPPET:\n', rawJoined.substring(Math.max(0, idx - 150), Math.min(rawJoined.length, idx + 350)));
      }
    }
  }
}
