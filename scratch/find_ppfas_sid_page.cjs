const fs = require('fs');
const zlib = require('zlib');

const buf = fs.readFileSync('backend/data/evidence-closure-task25g/ppfas_liquid_sid.pdf');
const str = buf.toString('latin1');

// Find pages by scanning page objects /Type /Page
const pageObjRegex = /(\d+)\s+0\s+obj\s*<<[\s\S]*?\/Type\s*\/Page\b[\s\S]*?>>/g;
let pageMatch;
let pages = [];
while ((pageMatch = pageObjRegex.exec(str)) !== null) {
  pages.push({ obj: pageMatch[1], content: pageMatch[0], index: pageMatch.index });
}
console.log('Total page objects found:', pages.length);

// Let's locate the page containing "CRISIL Liquid Debt A - I Index"
// In PDF streams, streams usually follow page objects or are referenced by /Contents
// Let's find each stream and map it to its page!
const streamRegex = /(\d+)\s+0\s+obj[\s\S]*?stream\r?\n([\s\S]*?)\r?\nendstream/g;
let sMatch;
let streamMap = {};
while ((sMatch = streamRegex.exec(str)) !== null) {
  const objNum = sMatch[1];
  try {
    const dec = zlib.inflateSync(Buffer.from(sMatch[2], 'latin1')).toString('latin1');
    streamMap[objNum] = dec;
  } catch(e) {}
}
console.log('Total decompressed streams:', Object.keys(streamMap).length);

// For each page, check its /Contents reference
pages.forEach((p, idx) => {
  const contentsMatch = p.content.match(/\/Contents\s+(\d+)\s+0\s+R/);
  const contentsArrayMatch = p.content.match(/\/Contents\s*\[([\s\S]*?)\]/);
  let pageText = '';
  if (contentsMatch) {
    pageText = streamMap[contentsMatch[1]] || '';
  } else if (contentsArrayMatch) {
    const refs = contentsArrayMatch[1].match(/(\d+)\s+0\s+R/g) || [];
    refs.forEach(r => {
      const num = r.split(/\s+/)[0];
      pageText += (streamMap[num] || '') + ' ';
    });
  }

  if (pageText.toLowerCase().includes('crisil liquid debt') || pageText.toLowerCase().includes('benchmark its performance')) {
    console.log(`Page ${idx + 1} contains benchmark match!`);
    // Extract snippet
    const i = pageText.indexOf('CRISIL Liquid Debt');
    if (i !== -1) {
      console.log('Snippet:', pageText.substring(Math.max(0, i - 100), i + 200).replace(/\s+/g, ' '));
    }
  }
});
