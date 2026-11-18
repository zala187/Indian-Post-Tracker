const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function analyzePdf(f) {
  const buf = fs.readFileSync(path.resolve('backend/data/evidence-closure-task25g', f));
  const str = buf.toString('latin1');
  const pageMatches = str.match(/\/Type\s*\/Page[^s]/g) || [];
  console.log(`=== ${f} === Pages: ${pageMatches.length}`);
  
  // Find fonts and encoding
  const fontMatches = str.match(/\/BaseFont\s*\/[A-Za-z0-9+-]+/g) || [];
  console.log('Fonts:', fontMatches);
  
  // Look at streams
  const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let s = 0;
  while ((match = streamRegex.exec(str)) !== null) {
    s++;
    const dict = match[1];
    const raw = Buffer.from(match[2], 'latin1');
    if (dict.includes('/FlateDecode')) {
      try {
        const dec = zlib.inflateSync(raw);
        const decStr = dec.toString('latin1');
        if (decStr.includes('BT')) {
          console.log(`Stream ${s} has text content! Bytes: ${dec.length}`);
          // Look for TJ or Tj
          const tjMatches = decStr.match(/\[(.*?)\]\s*TJ/g) || decStr.match(/\((.*?)\)\s*Tj/g) || [];
          console.log(`Found ${tjMatches.length} text operators. Sample:`, tjMatches.slice(0, 5));
        }
      } catch(e) {}
    }
  }
}

analyzePdf('tata_quant_merger_notice.pdf');
analyzePdf('tata_ibx_gilt_2026_merger_notice.pdf');
analyzePdf('tata_pharma_benchmark_revision_addendum.pdf');
