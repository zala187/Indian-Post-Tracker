const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const dspPdfPath = path.resolve('backend/data/evidence-task6/dsp_liquid_sid.pdf');
const buf = fs.readFileSync(dspPdfPath);
const str = buf.toString('latin1');

function decodeStream(rawText) {
  let decoded = '';
  const tjRegex = /(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj|<([0-9A-Fa-f]+)>\s*Tj)/gs;
  let match;
  while ((match = tjRegex.exec(rawText)) !== null) {
    if (match[1]) {
      const hexOrLitRegex = /\((.*?)\)/g;
      let p;
      while ((p = hexOrLitRegex.exec(match[1])) !== null) {
        if (p[1]) decoded += p[1];
      }
    } else if (match[2]) {
      decoded += match[2];
    }
  }
  return decoded;
}

const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
let m;
let sIdx = 0;
let managerSnippet = '';
let exitLoadSnippet = '';
const extractedManagers = [];
const exitLoadSchedule = {};
const exemptions = [];

while ((m = streamRegex.exec(str)) !== null) {
  sIdx++;
  let decomp = null;
  try {
    decomp = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');
  } catch(e) {
    decomp = m[1];
  }
  const decoded = decodeStream(decomp);
  
  // Manager Extraction: Stream #38
  if (decoded.includes('WHO MANAGES THE SCHEME?') || (decoded.includes('Fund  Manager') && decoded.includes('Shalini Vasanta'))) {
    managerSnippet = decoded.trim();
    if (decoded.includes('Shalini Vasanta')) extractedManagers.push('Shalini Vasanta');
    if (decoded.includes('Karan Mundhra')) extractedManagers.push('Karan Mundhra');
    if (decoded.includes('Laukik Bagwe')) extractedManagers.push('Laukik Bagwe');
  }

  // Exit Load Extraction: Stream #47 & #48
  if (decoded.includes('D. LOAD STRUCTURE') && decoded.includes('Day 1 0.0070%')) {
    exitLoadSnippet = decoded.trim();
    const dayRegex = /Day\s*(\d)\s*([\d\.]+%)/g;
    let dm;
    while ((dm = dayRegex.exec(decoded)) !== null) {
      exitLoadSchedule[`Day ${dm[1]}`] = dm[2];
    }
    const day7Match = decoded.match(/Day 7 onwards\s*([\d\.]+%)?/i);
    if (day7Match) {
      exitLoadSchedule['Day 7 onwards'] = (day7Match[1] === '0.0000%' || !day7Match[1]) ? 'Nil' : day7Match[1];
    }
    if (decoded.includes('inter-option switching')) {
      exemptions.push('There will be no Exit Load on inter-option switching.');
    }
  }

  if (decoded.includes('switch of investments from Direct Plan to Regular Plan')) {
    exemptions.push('No exit load shall be levied in case of switch of investments from Direct Plan to Regular Plan and vice versa.');
  }
}

console.log('Extracted Managers:', extractedManagers);
console.log('Exit Load Schedule:', exitLoadSchedule);
console.log('Exemptions:', exemptions);
