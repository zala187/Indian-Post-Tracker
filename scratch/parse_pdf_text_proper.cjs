const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

function inspectPdf(filename) {
  const filePath = path.resolve('backend/data/evidence-closure-task25g', filename);
  const buf = fs.readFileSync(filePath);
  const str = buf.toString('latin1');
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let sIndex = 0;
  console.log(`\n================== ${filename} ==================`);
  while ((match = streamRegex.exec(str)) !== null) {
    sIndex++;
    const raw = Buffer.from(match[1], 'latin1');
    try {
      const dec = zlib.inflateSync(raw).toString('latin1');
      // Look for lines containing letters
      const lines = dec.split(/[\r\n]+/);
      for (const line of lines) {
        if (/merger|quant|pharma|benchmark|healthcare|effective|crisil/i.test(line)) {
          console.log(`[Stream ${sIndex}]: ${line.trim().substring(0, 150)}`);
        }
      }
    } catch(e) {}
  }
}

inspectPdf('tata_ibx_gilt_2026_merger_notice.pdf');
inspectPdf('tata_quant_merger_notice.pdf');
inspectPdf('tata_pharma_benchmark_revision_addendum.pdf');
