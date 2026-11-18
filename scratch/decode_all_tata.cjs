const fs = require('fs');
const zlib = require('zlib');

const buf = fs.readFileSync('backend/data/evidence-task6/tata_money_market_sid.pdf');
const str = buf.toString('latin1');

// Collect all CMaps across all objects
const allCmaps = {};
const tuRegex = /\b(\d+)\s+0\s+obj\b[\s\S]*?begincmap([\s\S]*?)endcmap/g;
let cmMatch;
while ((cmMatch = tuRegex.exec(str)) !== null) {
  const cmapText = cmMatch[2];
  const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
  let m;
  while ((m = bfcharRegex.exec(cmapText)) !== null) {
    allCmaps[m[1].toLowerCase()] = String.fromCharCode(parseInt(m[2], 16));
  }
}
console.log(`Total unique characters mapped in Tata CMaps: ${Object.keys(allCmaps).length}`);

// Function to decode any stream
function decodeStream(rawText) {
  let decoded = '';
  // Find all TJ and Tj
  const tjRegex = /(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj|<([0-9A-Fa-f]+)>\s*Tj)/gs;
  let m;
  while ((m = tjRegex.exec(rawText)) !== null) {
    if (m[1]) {
      // TJ array
      const inner = m[1];
      const hexParts = inner.match(/<([0-9A-Fa-f]+)>/g) || [];
      for (const hp of hexParts) {
        const hex = hp.slice(1, -1);
        for (let i = 0; i < hex.length; i += 4) {
          const code = hex.substr(i, 4).toLowerCase();
          decoded += allCmaps[code] || '';
        }
      }
    } else if (m[3]) {
      // <hex> Tj
      const hex = m[3];
      for (let i = 0; i < hex.length; i += 4) {
        const code = hex.substr(i, 4).toLowerCase();
        decoded += allCmaps[code] || '';
      }
    }
  }
  return decoded;
}

// Search all streams
const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
let match;
let s = 0;
while ((match = streamRegex.exec(str)) !== null) {
  s++;
  let streamText = '';
  if (match[1].includes('/FlateDecode')) {
    try {
      streamText = zlib.inflateSync(Buffer.from(match[2], 'latin1')).toString('latin1');
    } catch(e) {}
  } else {
    streamText = match[2];
  }

  const dec = decodeStream(streamText);
  if (dec.includes('Somani') || dec.includes('Harsh Dave') || (dec.includes('Exit Load') && dec.includes('Nil'))) {
    console.log(`\n================ Stream #${s} Decoded ================`);
    console.log(dec.slice(0, 500));
  }
}
