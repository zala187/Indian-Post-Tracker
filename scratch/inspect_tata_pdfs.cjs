const fs = require('fs');
const path = require('path');
const pdf = require('../backend/node_modules/pdf-parse');

const pdfs = [
  'tata_ibx_gilt_2026_merger_notice.pdf',
  'tata_quant_merger_notice.pdf',
  'tata_pharma_benchmark_revision_addendum.pdf'
];

async function main() {
  for (const f of pdfs) {
    const fullPath = path.resolve('backend/data/evidence-closure-task25g', f);
    const dataBuffer = fs.readFileSync(fullPath);
    console.log(`\n=======================================================`);
    console.log(`FILE: ${f}`);
    console.log(`=======================================================`);
    try {
      const data = await pdf(dataBuffer);
      console.log(`Total Pages: ${data.numpages}`);
      console.log(`Text Length: ${data.text.length}`);
      console.log(`--- First 1000 characters ---`);
      console.log(data.text.substring(0, 1000));
    } catch (e) {
      console.error('Error parsing PDF:', e.message);
    }
  }
}

main();
